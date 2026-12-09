import mongoose from 'mongoose';
import { BLOOD_COMPONENTS, BLOOD_GROUPS } from '../config/constants.js';

const donationSchema = new mongoose.Schema(
  {
    donorUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    donorProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DonorProfile',
      required: true,
    },
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BloodRequest',
      required: true,
      index: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      default: null,
    },
    hospitalName: {
      type: String,
      required: true,
      trim: true,
    },
    bloodGroup: {
      type: String,
      enum: BLOOD_GROUPS,
      required: true,
    },
    bloodComponent: {
      type: String,
      enum: BLOOD_COMPONENTS,
      default: 'WHOLE_BLOOD',
    },
    unitsCommitted: {
      type: Number,
      default: 1,
      min: 1,
    },
    status: {
      type: String,
      enum: ['accepted', 'in_progress', 'completed', 'cancelled'],
      default: 'accepted',
    },
    donatedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate active donation acceptance by the same donor for the same request
donationSchema.index({ donorUserId: 1, requestId: 1 }, { unique: true });

const Donation = mongoose.model('Donation', donationSchema);
export default Donation;
