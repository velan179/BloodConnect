import mongoose from 'mongoose';

const donorRecordSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    bloodGroup: {
      type: String,
      required: true,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    },
    city: { type: String, required: true, trim: true },
    donationsCount: { type: Number, default: 0, min: 0 },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const DonorRecord = mongoose.model('DonorRecord', donorRecordSchema);
export default DonorRecord;
