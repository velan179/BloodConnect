import DonorProfile from '../models/DonorProfile.js';
import BloodRequest from '../models/BloodRequest.js';
import Donation from '../models/Donation.js';
import User from '../models/User.js';
import {
  BLOOD_COMPONENT_LABELS,
  MEDICAL_DISCLAIMER,
  REQUEST_STATUS,
  getCompatibleDonorGroups,
} from '../config/constants.js';
import { calculateDistanceKm, toApproximateDistanceKm } from '../utils/geo.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { createAndDispatchNotification } from '../services/notificationService.js';
import { emitToUser } from '../socket/socketManager.js';

export async function getDonorProfile(req, res, next) {
  try {
    const profile = await DonorProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return next(new AppError('Donor profile not found', 404));
    }

    return sendSuccess(res, {
      message: 'Donor profile retrieved',
      data: {
        user: req.user.toSafeObject(),
        profile,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateDonorProfile(req, res, next) {
  try {
    const {
      name,
      phone,
      city,
      bloodGroup,
      coordinates,
      locationLabel,
      locationConsentGiven,
      medicalNotes,
      privacySettings,
    } = req.body;

    const userUpdates = {};
    if (name !== undefined) userUpdates.name = name.trim();
    if (phone !== undefined) userUpdates.phone = phone.trim();
    if (city !== undefined) userUpdates.city = city.trim();

    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(req.user._id, userUpdates, { runValidators: true });
    }

    const profile = await DonorProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return next(new AppError('Donor profile not found', 404));
    }

    if (bloodGroup !== undefined) profile.bloodGroup = bloodGroup;
    if (locationLabel !== undefined) profile.locationLabel = locationLabel.trim();
    if (medicalNotes !== undefined) profile.medicalNotes = medicalNotes.trim();

    if (locationConsentGiven !== undefined) {
      profile.locationConsentGiven = Boolean(locationConsentGiven);
      if (!profile.locationConsentGiven) {
        profile.location = { type: 'Point', coordinates: [0, 0] };
      }
    }

    if (
      Array.isArray(coordinates) &&
      coordinates.length === 2 &&
      typeof coordinates[0] === 'number' &&
      typeof coordinates[1] === 'number'
    ) {
      profile.location = { type: 'Point', coordinates };
      if (locationConsentGiven !== false) {
        profile.locationConsentGiven = true;
      }
    }

    if (privacySettings && typeof privacySettings === 'object') {
      profile.privacySettings = {
        ...profile.privacySettings.toObject(),
        ...privacySettings,
      };
    }

    await profile.save();
    const updatedUser = await User.findById(req.user._id);

    return sendSuccess(res, {
      message: 'Donor profile updated successfully',
      data: {
        user: updatedUser.toSafeObject(),
        profile,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateDonorAvailability(req, res, next) {
  try {
    const { availability } = req.body;
    const profile = await DonorProfile.findOneAndUpdate(
      { userId: req.user._id },
      {
        availability,
        lastAvailabilityUpdate: new Date(),
      },
      { new: true, runValidators: true }
    );

    if (!profile) {
      return next(new AppError('Donor profile not found', 404));
    }

    return sendSuccess(res, {
      message: `Availability updated to "${availability}"`,
      data: profile,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getNearbyRequests(req, res, next) {
  try {
    const profile = await DonorProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return next(new AppError('Donor profile not found', 404));
    }

    const coords = profile.location?.coordinates;
    const hasLocation =
      profile.locationConsentGiven &&
      Array.isArray(coords) &&
      coords.length === 2 &&
      (coords[0] !== 0 || coords[1] !== 0);

    if (!hasLocation) {
      return sendSuccess(res, {
        message: 'Enable location sharing in your donor profile to view nearby requests',
        data: {
          requiresLocation: true,
          requests: [],
          medicalAdvisory: MEDICAL_DISCLAIMER,
        },
      });
    }

    const searchRadiusKm = Math.min(Math.max(Number(req.query.radiusKm) || 25, 1), 50);

    const activeStatuses = [
      REQUEST_STATUS.OPEN,
      REQUEST_STATUS.MATCHING,
      REQUEST_STATUS.PARTIALLY_FULFILLED,
    ];

    const nearbyRequests = await BloodRequest.aggregate([
      {
        $geoNear: {
          near: {
            type: 'Point',
            coordinates: coords,
          },
          distanceField: 'distanceMeters',
          maxDistance: searchRadiusKm * 1000,
          spherical: true,
          query: {
            status: { $in: activeStatuses },
            receiverId: { $ne: req.user._id },
          },
        },
      },
      { $sort: { urgency: 1, distanceMeters: 1, createdAt: -1 } },
      { $limit: 50 },
    ]);

    // Filter to requests where THIS donor's blood group is medically compatible
    const compatibleRequests = nearbyRequests
      .filter((reqDoc) => {
        const compatibleGroups = getCompatibleDonorGroups(
          reqDoc.bloodGroup,
          reqDoc.bloodComponent
        );
        return compatibleGroups.includes(profile.bloodGroup);
      })
      .map((reqDoc) => {
        const exactKm = Number(((reqDoc.distanceMeters || 0) / 1000).toFixed(2));
        const myResponse = (reqDoc.donorResponses || []).find(
          (r) => r.donorUserId.toString() === req.user._id.toString()
        );
        return {
          id: reqDoc._id,
          bloodGroup: reqDoc.bloodGroup,
          bloodComponent: reqDoc.bloodComponent,
          bloodComponentLabel:
            BLOOD_COMPONENT_LABELS[reqDoc.bloodComponent] || reqDoc.bloodComponent,
          unitsRequired: reqDoc.unitsRequired,
          unitsFulfilled: reqDoc.unitsFulfilled || 0,
          hospitalName: reqDoc.hospitalName,
          hospitalAddress: reqDoc.hospitalAddress,
          hospitalCoordinates: reqDoc.hospitalLocation?.coordinates || null,
          urgency: reqDoc.urgency,
          status: reqDoc.status,
          notes: reqDoc.notes,
          approximateDistanceKm: toApproximateDistanceKm(exactKm),
          myResponse: myResponse ? myResponse.status : null,
          createdAt: reqDoc.createdAt,
        };
      });

    return sendSuccess(res, {
      message: 'Nearby compatible blood requests retrieved',
      data: {
        requiresLocation: false,
        searchRadiusKm,
        donorBloodGroup: profile.bloodGroup,
        requests: compatibleRequests,
        medicalAdvisory: MEDICAL_DISCLAIMER,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function respondToBloodRequest(req, res, next) {
  try {
    const { requestId } = req.params;
    const { decision, note = '' } = req.body; // 'accepted' | 'rejected'

    const profile = await DonorProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return next(new AppError('Donor profile not found', 404));
    }

    const existingRequest = await BloodRequest.findById(requestId);
    if (!existingRequest) {
      return next(new AppError('Emergency blood request not found', 404));
    }

    if (existingRequest.receiverId.toString() === req.user._id.toString()) {
      return next(new AppError('You cannot respond to your own blood request', 400));
    }

    const activeStatuses = [
      REQUEST_STATUS.OPEN,
      REQUEST_STATUS.MATCHING,
      REQUEST_STATUS.PARTIALLY_FULFILLED,
    ];
    if (!activeStatuses.includes(existingRequest.status)) {
      return next(
        new AppError(
          `This emergency request is already "${existingRequest.status}" and is no longer accepting responses`,
          409
        )
      );
    }

    // Verify blood component compatibility
    const compatibleGroups = getCompatibleDonorGroups(
      existingRequest.bloodGroup,
      existingRequest.bloodComponent
    );
    if (!compatibleGroups.includes(profile.bloodGroup)) {
      return next(
        new AppError(
          `Blood group ${profile.bloodGroup} is not compatible for ${existingRequest.bloodGroup} (${existingRequest.bloodComponent})`,
          400
        )
      );
    }

    const alreadyResponded = existingRequest.donorResponses.find(
      (r) => r.donorUserId.toString() === req.user._id.toString()
    );
    if (alreadyResponded) {
      return next(
        new AppError(
          `You have already ${alreadyResponded.status} this blood request`,
          409
        )
      );
    }

    const exactDist = calculateDistanceKm(
      profile.location?.coordinates,
      existingRequest.hospitalLocation?.coordinates
    );
    const approximateDistanceKm = toApproximateDistanceKm(exactDist);

    const responseEntry = {
      donorProfileId: profile._id,
      donorUserId: req.user._id,
      status: decision,
      approximateDistanceKm,
      note: note.trim(),
      respondedAt: new Date(),
    };

    const atomicFilter = {
      _id: requestId,
      status: { $in: activeStatuses },
      'donorResponses.donorUserId': { $ne: req.user._id },
    };

    if (decision === 'accepted') {
      // Prevent over-fulfilling if another donor accepted concurrently
      atomicFilter.$expr = { $lt: ['$unitsFulfilled', '$unitsRequired'] };
    }

    const updateOps = {
      $push: { donorResponses: responseEntry },
    };
    if (decision === 'accepted') {
      updateOps.$inc = { unitsFulfilled: 1 };
    }

    const updatedRequest = await BloodRequest.findOneAndUpdate(atomicFilter, updateOps, {
      new: true,
    });

    if (!updatedRequest) {
      return next(
        new AppError(
          'Unable to submit response. This request may already be fulfilled or you already responded.',
          409
        )
      );
    }

    // Update status based on units fulfilled
    if (decision === 'accepted') {
      const nextStatus =
        updatedRequest.unitsFulfilled >= updatedRequest.unitsRequired
          ? REQUEST_STATUS.FULFILLED
          : REQUEST_STATUS.PARTIALLY_FULFILLED;
      updatedRequest.status = nextStatus;
      await updatedRequest.save();

      await Donation.create({
        donorUserId: req.user._id,
        donorProfileId: profile._id,
        requestId: updatedRequest._id,
        receiverId: updatedRequest.receiverId,
        hospitalId: updatedRequest.hospitalId,
        hospitalName: updatedRequest.hospitalName,
        bloodGroup: updatedRequest.bloodGroup,
        bloodComponent: updatedRequest.bloodComponent,
        unitsCommitted: 1,
        status: 'accepted',
      });
    }

    // Notify receiver in real time
    const notificationTitle =
      decision === 'accepted' ? 'Donor Accepted Request' : 'Donor Response Update';
    const notificationMessage =
      decision === 'accepted'
        ? `Your blood request has received a donor response. ${req.user.name} (${profile.bloodGroup}) is ready to donate at ${updatedRequest.hospitalName}.`
        : `A nearby donor could not fulfill the request for ${updatedRequest.bloodGroup} at ${updatedRequest.hospitalName}.`;

    await createAndDispatchNotification({
      recipientId: updatedRequest.receiverId,
      relatedRequestId: updatedRequest._id,
      type: decision === 'accepted' ? 'donor_accepted' : 'donor_rejected',
      title: notificationTitle,
      message: notificationMessage,
      metadata: {
        requestId: updatedRequest._id,
        decision,
        donorName: decision === 'accepted' ? req.user.name : undefined,
        donorBloodGroup: profile.bloodGroup,
        approximateDistanceKm,
        requestStatus: updatedRequest.status,
      },
      sendEmail: decision === 'accepted',
    });

    emitToUser(updatedRequest.receiverId, 'request:updated', {
      requestId: updatedRequest._id,
      status: updatedRequest.status,
      unitsFulfilled: updatedRequest.unitsFulfilled,
      unitsRequired: updatedRequest.unitsRequired,
    });

    return sendSuccess(res, {
      message:
        decision === 'accepted'
          ? 'Thank you! Your acceptance has been sent to the receiver.'
          : 'Response recorded.',
      data: {
        requestId: updatedRequest._id,
        decision,
        requestStatus: updatedRequest.status,
        unitsFulfilled: updatedRequest.unitsFulfilled,
        unitsRequired: updatedRequest.unitsRequired,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getDonationHistory(req, res, next) {
  try {
    const donations = await Donation.find({ donorUserId: req.user._id })
      .populate('requestId', 'hospitalName hospitalAddress urgency status createdAt')
      .sort({ createdAt: -1 });

    const respondedRequests = await BloodRequest.find({
      'donorResponses.donorUserId': req.user._id,
    })
      .select('bloodGroup bloodComponent hospitalName urgency status donorResponses createdAt')
      .sort({ createdAt: -1 })
      .limit(30);

    return sendSuccess(res, {
      message: 'Donation and response history retrieved',
      data: {
        donations,
        respondedRequests: respondedRequests.map((r) => {
          const mine = r.donorResponses.find(
            (resp) => resp.donorUserId.toString() === req.user._id.toString()
          );
          return {
            id: r._id,
            bloodGroup: r.bloodGroup,
            bloodComponent: r.bloodComponent,
            hospitalName: r.hospitalName,
            urgency: r.urgency,
            requestStatus: r.status,
            myDecision: mine?.status,
            respondedAt: mine?.respondedAt,
          };
        }),
      },
    });
  } catch (error) {
    return next(error);
  }
}
