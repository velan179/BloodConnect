import mongoose from 'mongoose';
import {
  BLOOD_COMPONENTS,
  BLOOD_GROUPS,
  REQUEST_STATUS,
  URGENCY_LEVELS,
} from '../config/constants.js';

const donorResponseSchema = new mongoose.Schema(
  {
    donorProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DonorProfile',
      required: true,
    },
    donorUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['accepted', 'rejected', 'completed'],
      required: true,
    },
    approximateDistanceKm: {
      type: Number,
      default: null,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
    },
    respondedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const bloodRequestSchema = new mongoose.Schema(
  {
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    patientReference: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'Emergency Patient',
    },
    bloodGroup: {
      type: String,
      enum: BLOOD_GROUPS,
      required: [true, 'Required blood group is required'],
      index: true,
    },
    bloodComponent: {
      type: String,
      enum: BLOOD_COMPONENTS,
      default: 'WHOLE_BLOOD',
    },
    unitsRequired: {
      type: Number,
      required: [true, 'Required units must be specified'],
      min: [1, 'At least 1 unit is required'],
      max: [20, 'Maximum 20 units per emergency request'],
    },
    unitsFulfilled: {
      type: Number,
      default: 0,
      min: 0,
    },
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      default: null,
    },
    hospitalName: {
      type: String,
      required: [true, 'Hospital name is required'],
      trim: true,
      maxlength: 150,
    },
    hospitalAddress: {
      type: String,
      required: [true, 'Hospital address is required'],
      trim: true,
      maxlength: 300,
    },
    hospitalLocation: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: [true, 'Hospital coordinates are required'],
        validate: {
          validator(coords) {
            if (!Array.isArray(coords) || coords.length !== 2) return false;
            const [lng, lat] = coords;
            return lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90;
          },
          message: 'Hospital coordinates must be valid [longitude, latitude]',
        },
      },
    },
    urgency: {
      type: String,
      enum: URGENCY_LEVELS,
      default: 'critical',
    },
    searchRadius: {
      type: Number,
      default: 5,
      min: 1,
      max: 50,
    },
    effectiveRadius: {
      type: Number,
      default: 5,
    },
    radiusAutoExpanded: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: Object.values(REQUEST_STATUS),
      default: REQUEST_STATUS.OPEN,
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    notifiedDonorIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    donorResponses: [donorResponseSchema],
  },
  {
    timestamps: true,
  }
);

bloodRequestSchema.index({ hospitalLocation: '2dsphere' });
bloodRequestSchema.index({ status: 1, createdAt: -1 });

const BloodRequest = mongoose.model('BloodRequest', bloodRequestSchema);
export default BloodRequest;
