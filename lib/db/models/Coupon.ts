import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICoupon extends Document {
  code: string;           // e.g. SAVE20
  discountType: "percentage" | "fixed"; // % off or flat Rs off
  discountValue: number;  // e.g. 20 (for 20% or Rs.20)
  minOrderAmount: number; // minimum cart value to apply
  maxDiscount?: number;   // max cap for percentage coupons
  usageLimit: number;     // how many times total it can be used (0 = unlimited)
  usedCount: number;      // how many times it has been used
  expiryDate?: Date;      // optional expiry
  isActive: boolean;
  description?: string;   // internal note for admin
  createdAt: Date;
  updatedAt: Date;
}

const CouponSchema: Schema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    discountType: { type: String, enum: ["percentage", "fixed"], required: true, default: "percentage" },
    discountValue: { type: Number, required: true },
    minOrderAmount: { type: Number, default: 0 },
    maxDiscount: { type: Number },
    usageLimit: { type: Number, default: 0 }, // 0 = unlimited
    usedCount: { type: Number, default: 0 },
    expiryDate: { type: Date },
    isActive: { type: Boolean, default: true },
    description: { type: String },
  },
  {
    timestamps: true,
  }
);

// Prevent recompilation in development hot-reloads
if (process.env.NODE_ENV === "development") {
  delete (mongoose.models as any).Coupon;
}

const Coupon: Model<ICoupon> =
  mongoose.models.Coupon || mongoose.model<ICoupon>("Coupon", CouponSchema);

export default Coupon;
