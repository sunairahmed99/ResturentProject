import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBanner extends Document {
  image: string;
  title: string;
  description: string;
  isActive: boolean;
}

const BannerSchema: Schema = new Schema(
  {
    image: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

const Banner: Model<IBanner> =
  mongoose.models.Banner || mongoose.model<IBanner>("Banner", BannerSchema);

export default Banner;
