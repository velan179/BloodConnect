import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['donor', 'receiver', 'admin'],
      default: 'donor',
    },
    bloodGroup: {
      type: String,
      default: 'O+',
    },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
export default User;
