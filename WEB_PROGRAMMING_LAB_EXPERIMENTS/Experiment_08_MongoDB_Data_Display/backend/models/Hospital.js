import mongoose from 'mongoose';

const hospitalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    bloodBankAvailable: { type: Boolean, default: true },
    availableUnitsOPlus: { type: Number, default: 0 },
    availableUnitsONeg: { type: Number, default: 0 },
    verified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Hospital = mongoose.model('Hospital', hospitalSchema);
export default Hospital;
