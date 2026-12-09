import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import DonorProfile from '../models/DonorProfile.js';
import { ACCOUNT_STATUS, USER_ROLES } from '../config/constants.js';
import { signAuthToken } from '../middleware/auth.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

export async function register(req, res, next) {
  try {
    const {
      name,
      email,
      phone,
      password,
      role,
      city,
      bloodGroup,
      coordinates,
      locationLabel,
      locationConsentGiven,
    } = req.body;

    // Prevent public registration of administrator accounts
    const assignedRole = role === USER_ROLES.RECEIVER ? USER_ROLES.RECEIVER : USER_ROLES.DONOR;

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return next(new AppError('An account with this email already exists', 409));
    }

    if (assignedRole === USER_ROLES.DONOR && !bloodGroup) {
      return next(new AppError('Blood group is required when registering as a donor', 400));
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      passwordHash,
      role: assignedRole,
      city: city?.trim() || '',
    });

    let donorProfile = null;
    if (assignedRole === USER_ROLES.DONOR) {
      const hasValidCoords =
        Array.isArray(coordinates) &&
        coordinates.length === 2 &&
        typeof coordinates[0] === 'number' &&
        typeof coordinates[1] === 'number';

      donorProfile = await DonorProfile.create({
        userId: user._id,
        bloodGroup,
        availability: 'available',
        location: {
          type: 'Point',
          coordinates: hasValidCoords ? coordinates : [0, 0],
        },
        locationLabel: locationLabel?.trim() || city?.trim() || '',
        locationConsentGiven: Boolean(locationConsentGiven && hasValidCoords),
        lastAvailabilityUpdate: new Date(),
      });
    }

    const token = signAuthToken(user);

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Account registered successfully',
      data: {
        token,
        user: user.toSafeObject(),
        donorProfile,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user) {
      return next(new AppError('Invalid email or password', 401));
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return next(new AppError('Invalid email or password', 401));
    }

    if (user.accountStatus === ACCOUNT_STATUS.SUSPENDED) {
      return next(new AppError('Your account has been suspended. Please contact support.', 403));
    }

    let donorProfile = null;
    if (user.role === USER_ROLES.DONOR) {
      donorProfile = await DonorProfile.findOne({ userId: user._id });
    }

    const token = signAuthToken(user);

    return sendSuccess(res, {
      message: 'Login successful',
      data: {
        token,
        user: user.toSafeObject(),
        donorProfile,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    let donorProfile = null;
    if (req.user.role === USER_ROLES.DONOR) {
      donorProfile = await DonorProfile.findOne({ userId: req.user._id });
    }

    return sendSuccess(res, {
      message: 'Authenticated profile retrieved',
      data: {
        user: req.user.toSafeObject(),
        donorProfile,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateFcmToken(req, res, next) {
  try {
    const { fcmToken } = req.body;
    await User.findByIdAndUpdate(req.user._id, { fcmToken: fcmToken || null });

    return sendSuccess(res, {
      message: 'Mobile notification token updated',
      data: { updated: true },
    });
  } catch (error) {
    return next(error);
  }
}
