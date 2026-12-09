import User from '../models/User.js';
import DonorProfile from '../models/DonorProfile.js';
import BloodRequest from '../models/BloodRequest.js';
import Hospital from '../models/Hospital.js';
import Donation from '../models/Donation.js';
import AccountReport from '../models/AccountReport.js';
import { ACCOUNT_STATUS, REQUEST_STATUS, USER_ROLES } from '../config/constants.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

export async function getAdminDashboard(req, res, next) {
  try {
    const [
      totalUsers,
      totalDonors,
      totalReceivers,
      activeDonors,
      totalRequests,
      openRequests,
      fulfilledRequests,
      totalHospitals,
      totalDonations,
      openReports,
      bloodGroupStats,
      requestStatusStats,
      recentRequests,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: USER_ROLES.DONOR }),
      User.countDocuments({ role: USER_ROLES.RECEIVER }),
      DonorProfile.countDocuments({ availability: 'available' }),
      BloodRequest.countDocuments(),
      BloodRequest.countDocuments({
        status: {
          $in: [REQUEST_STATUS.OPEN, REQUEST_STATUS.MATCHING, REQUEST_STATUS.PARTIALLY_FULFILLED],
        },
      }),
      BloodRequest.countDocuments({ status: REQUEST_STATUS.FULFILLED }),
      Hospital.countDocuments(),
      Donation.countDocuments(),
      AccountReport.countDocuments({ status: { $in: ['open', 'under_review'] } }),
      DonorProfile.aggregate([
        { $group: { _id: '$bloodGroup', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      BloodRequest.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      BloodRequest.find()
        .populate('receiverId', 'name email')
        .sort({ createdAt: -1 })
        .limit(8),
    ]);

    return sendSuccess(res, {
      message: 'Admin analytics retrieved',
      data: {
        summary: {
          totalUsers,
          totalDonors,
          totalReceivers,
          activeDonors,
          totalRequests,
          openRequests,
          fulfilledRequests,
          totalHospitals,
          totalDonations,
          openReports,
        },
        bloodGroupDistribution: bloodGroupStats.map((b) => ({
          bloodGroup: b._id,
          count: b.count,
        })),
        requestStatusDistribution: requestStatusStats.map((s) => ({
          status: s._id,
          count: s.count,
        })),
        recentRequests,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAllUsers(req, res, next) {
  try {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.accountStatus) filter.accountStatus = req.query.accountStatus;
    if (req.query.search) {
      const regex = new RegExp(req.query.search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { city: regex }];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });
    return sendSuccess(res, {
      message: 'Users retrieved',
      data: users.map((u) => u.toSafeObject()),
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateUserAccountStatus(req, res, next) {
  try {
    const { accountStatus } = req.body;
    if (!Object.values(ACCOUNT_STATUS).includes(accountStatus)) {
      return next(new AppError('Invalid account status', 400));
    }

    if (req.params.id === req.user._id.toString() && accountStatus === ACCOUNT_STATUS.SUSPENDED) {
      return next(new AppError('Administrators cannot suspend their own active account', 400));
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { accountStatus },
      { new: true, runValidators: true }
    );

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    return sendSuccess(res, {
      message: `User account status updated to "${accountStatus}"`,
      data: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAllDonors(req, res, next) {
  try {
    const filter = {};
    if (req.query.bloodGroup) filter.bloodGroup = req.query.bloodGroup;
    if (req.query.availability) filter.availability = req.query.availability;
    if (req.query.verificationStatus) filter.verificationStatus = req.query.verificationStatus;

    const donors = await DonorProfile.find(filter)
      .populate('userId', 'name email phone city accountStatus isDemoAccount createdAt')
      .sort({ updatedAt: -1 });

    return sendSuccess(res, {
      message: 'Donor profiles retrieved',
      data: donors,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateDonorVerification(req, res, next) {
  try {
    const { verificationStatus } = req.body;
    const donor = await DonorProfile.findByIdAndUpdate(
      req.params.id,
      { verificationStatus },
      { new: true, runValidators: true }
    ).populate('userId', 'name email phone city accountStatus');

    if (!donor) {
      return next(new AppError('Donor profile not found', 404));
    }

    return sendSuccess(res, {
      message: `Donor verification status updated to "${verificationStatus}"`,
      data: donor,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAdminRequests(req, res, next) {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.urgency) filter.urgency = req.query.urgency;

    const requests = await BloodRequest.find(filter)
      .populate('receiverId', 'name email phone city')
      .sort({ createdAt: -1 });

    return sendSuccess(res, {
      message: 'All emergency requests retrieved',
      data: requests,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getHospitals(req, res, next) {
  try {
    const hospitals = await Hospital.find().sort({ name: 1 });
    return sendSuccess(res, {
      message: 'Hospitals retrieved',
      data: hospitals,
    });
  } catch (error) {
    return next(error);
  }
}

export async function createHospital(req, res, next) {
  try {
    const { name, address, city, phone, hasBloodBank = true, verified = true, coordinates } =
      req.body;

    const hospital = await Hospital.create({
      name: name.trim(),
      address: address.trim(),
      city: city.trim(),
      phone: phone.trim(),
      hasBloodBank: Boolean(hasBloodBank),
      verified: Boolean(verified),
      location: {
        type: 'Point',
        coordinates,
      },
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Hospital record created',
      data: hospital,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateHospital(req, res, next) {
  try {
    const updates = { ...req.body };
    if (Array.isArray(req.body.coordinates) && req.body.coordinates.length === 2) {
      updates.location = { type: 'Point', coordinates: req.body.coordinates };
      delete updates.coordinates;
    }

    const hospital = await Hospital.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!hospital) {
      return next(new AppError('Hospital not found', 404));
    }

    return sendSuccess(res, {
      message: 'Hospital record updated',
      data: hospital,
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteHospital(req, res, next) {
  try {
    const hospital = await Hospital.findByIdAndDelete(req.params.id);
    if (!hospital) {
      return next(new AppError('Hospital not found', 404));
    }

    return sendSuccess(res, {
      message: 'Hospital record deleted',
      data: { id: req.params.id },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAccountReports(req, res, next) {
  try {
    const reports = await AccountReport.find()
      .populate('reportedUserId', 'name email role accountStatus')
      .populate('reporterUserId', 'name email role')
      .sort({ createdAt: -1 });

    return sendSuccess(res, {
      message: 'Account reports retrieved',
      data: reports,
    });
  } catch (error) {
    return next(error);
  }
}

export async function resolveAccountReport(req, res, next) {
  try {
    const { status, adminResolutionNote = '', suspendReportedUser = false } = req.body;

    const report = await AccountReport.findByIdAndUpdate(
      req.params.id,
      {
        status,
        adminResolutionNote: adminResolutionNote.trim(),
      },
      { new: true, runValidators: true }
    )
      .populate('reportedUserId', 'name email role accountStatus')
      .populate('reporterUserId', 'name email role');

    if (!report) {
      return next(new AppError('Account report not found', 404));
    }

    if (suspendReportedUser && report.reportedUserId?._id) {
      await User.findByIdAndUpdate(report.reportedUserId._id, {
        accountStatus: ACCOUNT_STATUS.SUSPENDED,
      });
    }

    return sendSuccess(res, {
      message: 'Report updated successfully',
      data: report,
    });
  } catch (error) {
    return next(error);
  }
}
