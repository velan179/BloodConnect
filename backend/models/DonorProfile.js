import mongoose from 'mongoose';
import { BLOOD_GROUPS } from '../config/constants.js';

const donorProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    bloodGroup: {
      type: String,
      enum: BLOOD_GROUPS,
      required: [true, 'Blood group is required'],
    },
    availability: {
      type: String,
      enum: ['available', 'unavailable', 'cooldown'],
      default: 'available',
      index: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0],
        validate: {
          validator(coords) {
            if (!Array.isArray(coords) || coords.length !== 2) return false;
            const [lng, lat] = coords;
            return lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90;
          },
          message: 'Coordinates must be valid [longitude, latitude]',
        },
      },
    },
    locationLabel: {
      type: String,
      trim: true,
      default: '',
    },
    locationConsentGiven: {
      type: Boolean,
      default: false,
    },
    lastAvailabilityUpdate: {
      type: Date,
      default: Date.now,
    },
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'verified'],
      default: 'pending',
    },
    lastDonationDate: {
      type: Date,
      default: null,
    },
    totalDonations: {
      type: Number,
      default: 0,
      min: 0,
    },
    medicalNotes: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    privacySettings: {
      showApproximateDistanceOnly: {
        type: Boolean,
        default: true,
      },
      allowEmergencyNotifications: {
        type: Boolean,
        default: true,
      },
      hidePhoneUntilAccepted: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Geospatial index for fast $geoNear and radius queries
donorProfileSchema.index({ location: '2dsphere' });
donorProfileSchema.index({ bloodGroup: 1, availability: 1 });

const DonorProfile = mongoose.model('DonorProfile', donorProfileSchema);
export default DonorProfile;
