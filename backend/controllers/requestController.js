import BloodRequest from '../models/BloodRequest.js';
import DonorProfile from '../models/DonorProfile.js';
import Donation from '../models/Donation.js';
import Hospital from '../models/Hospital.js';
import {
  BLOOD_COMPONENT_LABELS,
  MEDICAL_DISCLAIMER,
  REQUEST_STATUS,
  USER_ROLES,
} from '../config/constants.js';
import { findMatchingDonors } from '../services/matchingService.js';
import { createAndDispatchNotification } from '../services/notificationService.js';
import { emitToAdmins, emitToUser } from '../socket/socketManager.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

export async function searchNearbyDonorsPreview(req, res, next) {
  try {
    const {
      bloodGroup,
      bloodComponent = 'WHOLE_BLOOD',
      lng,
      lat,
      radiusKm = 5,
      autoExpand = 'true',
    } = req.query;

    const longitude = Number(lng);
    const latitude = Number(lat);

    if (
      Number.isNaN(longitude) ||
      Number.isNaN(latitude) ||
      longitude < -180 ||
      longitude > 180 ||
      latitude < -90 ||
      latitude > 90
    ) {
      return next(new AppError('Valid lng and lat coordinates are required to search donors', 400));
    }

    const matchResult = await findMatchingDonors({
      bloodGroup,
      bloodComponent,
      hospitalCoordinates: [longitude, latitude],
      requestedRadiusKm: Number(radiusKm) || 5,
      allowAutoExpand: autoExpand !== 'false',
      excludeUserId: req.user._id,
    });

    return sendSuccess(res, {
      message: 'Nearby compatible donors retrieved',
      data: matchResult,
    });
  } catch (error) {
    return next(error);
  }
}

export async function createBloodRequest(req, res, next) {
  try {
    const {
      patientReference,
      bloodGroup,
      bloodComponent = 'WHOLE_BLOOD',
      unitsRequired,
      hospitalId = null,
      hospitalName,
      hospitalAddress,
      hospitalCoordinates,
      urgency = 'critical',
      searchRadius = 5,
      allowAutoExpand = true,
      notes = '',
    } = req.body;

    let resolvedHospitalName = hospitalName?.trim();
    let resolvedHospitalAddress = hospitalAddress?.trim();
    let resolvedCoordinates = hospitalCoordinates;

    if (hospitalId) {
      const hospital = await Hospital.findById(hospitalId);
      if (hospital) {
        resolvedHospitalName = resolvedHospitalName || hospital.name;
        resolvedHospitalAddress = resolvedHospitalAddress || `${hospital.address}, ${hospital.city}`;
        resolvedCoordinates = resolvedCoordinates || hospital.location.coordinates;
      }
    }

    const bloodRequest = await BloodRequest.create({
      receiverId: req.user._id,
      patientReference: patientReference?.trim() || 'Emergency Patient',
      bloodGroup,
      bloodComponent,
      unitsRequired: Number(unitsRequired),
      hospitalId: hospitalId || null,
      hospitalName: resolvedHospitalName,
      hospitalAddress: resolvedHospitalAddress,
      hospitalLocation: {
        type: 'Point',
        coordinates: resolvedCoordinates,
      },
      urgency,
      searchRadius: Number(searchRadius) || 5,
      effectiveRadius: Number(searchRadius) || 5,
      notes: notes.trim(),
      status: REQUEST_STATUS.OPEN,
    });

    // Run geospatial + compatibility donor matching
    const matchResult = await findMatchingDonors({
      bloodGroup,
      bloodComponent,
      hospitalCoordinates: resolvedCoordinates,
      requestedRadiusKm: Number(searchRadius) || 5,
      allowAutoExpand: Boolean(allowAutoExpand),
      excludeUserId: req.user._id,
      requireNotificationOptIn: true,
    });

    const notifiedDonorIds = matchResult.donors.map((d) => d.donorUserId);
    bloodRequest.effectiveRadius = matchResult.effectiveRadius;
    bloodRequest.radiusAutoExpanded = matchResult.radiusAutoExpanded;
    bloodRequest.notifiedDonorIds = notifiedDonorIds;
    bloodRequest.status =
      notifiedDonorIds.length > 0 ? REQUEST_STATUS.MATCHING : REQUEST_STATUS.OPEN;
    await bloodRequest.save();

    // Dispatch real-time notifications to each matched donor's private Socket.IO room
    const componentLabel = BLOOD_COMPONENT_LABELS[bloodComponent] || bloodComponent;
    await Promise.all(
      matchResult.donors.map((donor) =>
        createAndDispatchNotification({
          recipientId: donor.donorUserId,
          relatedRequestId: bloodRequest._id,
          type: 'emergency_request',
          title: `Emergency ${bloodGroup} Blood Request`,
          message: `Emergency Request: A patient near your location requires ${bloodGroup} (${componentLabel}) blood at ${bloodRequest.hospitalName} (~${donor.approximateDistanceKm} km away).`,
          metadata: {
            requestId: bloodRequest._id,
            bloodGroup,
            bloodComponent,
            hospitalName: bloodRequest.hospitalName,
            urgency: bloodRequest.urgency,
            approximateDistanceKm: donor.approximateDistanceKm,
          },
          sendEmail: urgency === 'critical',
        })
      )
    );

    emitToAdmins('admin:request_created', {
      requestId: bloodRequest._id,
      bloodGroup: bloodRequest.bloodGroup,
      hospitalName: bloodRequest.hospitalName,
      urgency: bloodRequest.urgency,
      matchedDonorsCount: matchResult.totalMatched,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message:
        matchResult.totalMatched > 0
          ? `Emergency request created and ${matchResult.totalMatched} compatible donor(s) notified within ${matchResult.effectiveRadius} km.`
          : 'Emergency request created. No matching donors are currently available within the selected radius.',
      data: {
        request: bloodRequest,
        matching: matchResult,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getRequests(req, res, next) {
  try {
    const filter = {};
    if (req.user.role !== USER_ROLES.ADMIN) {
      filter.receiverId = req.user._id;
    }
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const requests = await BloodRequest.find(filter)
      .populate('receiverId', 'name email phone city')
      .populate('donorResponses.donorUserId', 'name phone city')
      .sort({ createdAt: -1 });

    // Sanitize donor responses so phone numbers are only visible for accepted donors who allow sharing
    const formatted = requests.map((reqDoc) => {
      const obj = reqDoc.toObject();
      obj.donorResponses = (obj.donorResponses || []).map((resp) => ({
        donorProfileId: resp.donorProfileId,
        donorUserId: resp.donorUserId?._id || resp.donorUserId,
        donorName: resp.status === 'accepted' ? resp.donorUserId?.name || 'Donor' : 'Anonymous Donor',
        donorPhone: resp.status === 'accepted' ? resp.donorUserId?.phone || null : null,
        status: resp.status,
        approximateDistanceKm: resp.approximateDistanceKm,
        note: resp.note,
        respondedAt: resp.respondedAt,
      }));
      return obj;
    });

    return sendSuccess(res, {
      message: 'Blood requests retrieved',
      data: formatted,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getRequestById(req, res, next) {
  try {
    const bloodRequest = await BloodRequest.findById(req.params.id)
      .populate('receiverId', 'name email phone city')
      .populate('donorResponses.donorUserId', 'name phone city')
      .populate('donorResponses.donorProfileId', 'bloodGroup verificationStatus privacySettings');

    if (!bloodRequest) {
      return next(new AppError('Blood request not found', 404));
    }

    const isOwner = bloodRequest.receiverId._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === USER_ROLES.ADMIN;
    if (!isOwner && !isAdmin) {
      return next(new AppError('You are not authorized to view this blood request', 403));
    }

    const obj = bloodRequest.toObject();
    obj.donorResponses = (obj.donorResponses || []).map((resp) => {
      const hidePhone = resp.donorProfileId?.privacySettings?.hidePhoneUntilAccepted !== false;
      const canSeeContact = resp.status === 'accepted' || !hidePhone || isAdmin;
      return {
        donorProfileId: resp.donorProfileId?._id || resp.donorProfileId,
        donorUserId: resp.donorUserId?._id || resp.donorUserId,
        donorName: resp.status === 'accepted' || isAdmin ? resp.donorUserId?.name : 'Nearby Donor',
        donorPhone: canSeeContact ? resp.donorUserId?.phone : null,
        bloodGroup: resp.donorProfileId?.bloodGroup,
        verificationStatus: resp.donorProfileId?.verificationStatus,
        status: resp.status,
        approximateDistanceKm: resp.approximateDistanceKm,
        note: resp.note,
        respondedAt: resp.respondedAt,
      };
    });

    return sendSuccess(res, {
      message: 'Blood request details retrieved',
      data: {
        request: obj,
        medicalAdvisory: MEDICAL_DISCLAIMER,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateRequestStatus(req, res, next) {
  try {
    const { status } = req.body;
    const bloodRequest = await BloodRequest.findById(req.params.id);

    if (!bloodRequest) {
      return next(new AppError('Blood request not found', 404));
    }

    const isOwner = bloodRequest.receiverId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === USER_ROLES.ADMIN;
    if (!isOwner && !isAdmin) {
      return next(new AppError('You are not authorized to update this blood request', 403));
    }

    bloodRequest.status = status;
    await bloodRequest.save();

    if (status === REQUEST_STATUS.FULFILLED) {
      const acceptedDonations = await Donation.find({
        requestId: bloodRequest._id,
        status: 'accepted',
      });
      for (const donation of acceptedDonations) {
        donation.status = 'completed';
        donation.donatedAt = new Date();
        await donation.save();

        await DonorProfile.findByIdAndUpdate(donation.donorProfileId, {
          $inc: { totalDonations: 1 },
          lastDonationDate: new Date(),
        });
      }
    }

    // Notify receiver and any accepted donors of status update
    await createAndDispatchNotification({
      recipientId: bloodRequest.receiverId,
      relatedRequestId: bloodRequest._id,
      type: 'status_updated',
      title: 'Emergency Request Status Updated',
      message: `Your emergency request status has been updated to "${status}".`,
      metadata: { requestId: bloodRequest._id, status },
    });

    emitToUser(bloodRequest.receiverId, 'request:updated', {
      requestId: bloodRequest._id,
      status: bloodRequest.status,
    });

    const acceptedResponses = bloodRequest.donorResponses.filter((r) => r.status === 'accepted');
    await Promise.all(
      acceptedResponses.map((r) =>
        createAndDispatchNotification({
          recipientId: r.donorUserId,
          relatedRequestId: bloodRequest._id,
          type: 'status_updated',
          title: 'Request Status Updated',
          message: `The emergency request at ${bloodRequest.hospitalName} is now marked as "${status}".`,
          metadata: { requestId: bloodRequest._id, status },
        })
      )
    );

    return sendSuccess(res, {
      message: `Blood request status updated to "${status}"`,
      data: bloodRequest,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getRequestMatchedDonors(req, res, next) {
  try {
    const bloodRequest = await BloodRequest.findById(req.params.id);
    if (!bloodRequest) {
      return next(new AppError('Blood request not found', 404));
    }

    const isOwner = bloodRequest.receiverId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === USER_ROLES.ADMIN;
    if (!isOwner && !isAdmin) {
      return next(new AppError('You are not authorized to view donor matches for this request', 403));
    }

    const requestedRadiusKm = Number(req.query.radiusKm) || bloodRequest.effectiveRadius || 5;
    const allowAutoExpand = req.query.autoExpand === 'true';

    const acceptedDonorUserIds = new Set(
      bloodRequest.donorResponses
        .filter((r) => r.status === 'accepted')
        .map((r) => r.donorUserId.toString())
    );

    const matchResult = await findMatchingDonors({
      bloodGroup: bloodRequest.bloodGroup,
      bloodComponent: bloodRequest.bloodComponent,
      hospitalCoordinates: bloodRequest.hospitalLocation.coordinates,
      requestedRadiusKm,
      allowAutoExpand,
      excludeUserId: bloodRequest.receiverId,
      acceptedDonorUserIds,
    });

    // Persist manually updated search radius if provided
    if (req.query.radiusKm) {
      bloodRequest.searchRadius = requestedRadiusKm;
      bloodRequest.effectiveRadius = matchResult.effectiveRadius;
      bloodRequest.radiusAutoExpanded = matchResult.radiusAutoExpanded;
      await bloodRequest.save();
    }

    return sendSuccess(res, {
      message: 'Matched donors retrieved',
      data: {
        requestId: bloodRequest._id,
        hospitalName: bloodRequest.hospitalName,
        hospitalCoordinates: bloodRequest.hospitalLocation.coordinates,
        ...matchResult,
      },
    });
  } catch (error) {
    return next(error);
  }
}
