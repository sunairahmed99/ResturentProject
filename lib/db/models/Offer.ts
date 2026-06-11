import mongoose, { Schema, Document, Model } from "mongoose";

export interface IOffer extends Document {
  title: string;
  discount: number;
  suffix: string;
  subtitle: string;
  isActive: boolean;
  bgColor: string;
  badgeColor: string;
}

const OfferSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    discount: { type: Number, required: true },
    suffix: { type: String, required: true, default: "% Off" },
    subtitle: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    bgColor: { type: String, default: "#EDECE9" },
    badgeColor: { type: String, default: "#F5C842" },
  },
  {
    timestamps: true,
  }
);

const Offer: Model<IOffer> =
  mongoose.models.Offer || mongoose.model<IOffer>("Offer", OfferSchema);

export default Offer;
