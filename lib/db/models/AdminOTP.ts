import mongoose from "mongoose";

const AdminOTPSchema = new mongoose.Schema(
  {
    email: { type: String, required: true },
    otp: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// TTL index to automatically delete expired verification codes
AdminOTPSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.AdminOTP || mongoose.model("AdminOTP", AdminOTPSchema);
