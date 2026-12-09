import User from '../models/User.js';
import DonorProfile from '../models/DonorProfile.js';
import BloodRequest from '../models/BloodRequest.js';
import Hospital from '../models/Hospital.js';
import { ACCOUNT_STATUS, MEDICAL_DISCLAIMER, REQUEST_STATUS, USER_ROLES } from '../config/constants.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function getPlatformStats(req, res, next) {
  try {
    const [
      totalUsers,
      totalDonors,
      availableDonors,
      activeRequests,
      fulfilledRequests,
      totalHospitals,
      demoUsersCount,
    ] = await Promise.all([
      User.countDocuments({ accountStatus: ACCOUNT_STATUS.ACTIVE }),
      User.countDocuments({ role: USER_ROLES.DONOR, accountStatus: ACCOUNT_STATUS.ACTIVE }),
      DonorProfile.countDocuments({ availability: 'available', locationConsentGiven: true }),
      BloodRequest.countDocuments({
        status: { $in: [REQUEST_STATUS.OPEN, REQUEST_STATUS.MATCHING, REQUEST_STATUS.PARTIALLY_FULFILLED] },
      }),
      BloodRequest.countDocuments({ status: REQUEST_STATUS.FULFILLED }),
      Hospital.countDocuments({ verified: true }),
      User.countDocuments({ isDemoAccount: true }),
    ]);

    return sendSuccess(res, {
      message: 'Platform statistics retrieved',
      data: {
        totalUsers,
        totalDonors,
        availableDonors,
        activeRequests,
        fulfilledRequests,
        totalHospitals,
        containsDemoData: demoUsersCount > 0,
        medicalDisclaimer: MEDICAL_DISCLAIMER,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getVerifiedHospitals(req, res, next) {
  try {
    const hospitals = await Hospital.find({ verified: true }).sort({ name: 1 });
    return sendSuccess(res, {
      message: 'Verified hospitals retrieved',
      data: hospitals,
    });
  } catch (error) {
    return next(error);
  }
}

export async function submitContactInquiry(req, res, next) {
  try {
    const { name, email, subject, message } = req.body;
    // In production, forward to support inbox or ticketing queue.
    console.log(`[Contact Form] From ${name} <${email}> | Subject: ${subject} | Message: ${message}`);

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Thank you for contacting BloodConnect. Our support team has received your inquiry.',
      data: {
        submittedAt: new Date().toISOString(),
        subject,
      },
    });
  } catch (error) {
    return next(error);
  }
}
