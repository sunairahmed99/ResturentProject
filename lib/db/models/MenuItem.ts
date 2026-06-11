import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMenuItem extends Document {
  itemId: number;
  name: string;
  description?: string;
  originalPrice: number;
  discountedPrice: number;
  fromText?: boolean;
  image: string;
  category: string;
  badge?: string;
  isPopular: boolean;
  isChefSignature: boolean;
}

const MenuItemSchema: Schema = new Schema(
  {
    itemId: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String },
    originalPrice: { type: Number, required: true },
    discountedPrice: { type: Number, required: true },
    fromText: { type: Boolean, default: false },
    image: { type: String, required: true },
    category: { type: String, required: true },
    badge: { type: String },
    isPopular: { type: Boolean, default: false },
    isChefSignature: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

// Prevent model recompilation error in Next.js development mode
const MenuItem: Model<IMenuItem> =
  mongoose.models.MenuItem || mongoose.model<IMenuItem>("MenuItem", MenuItemSchema);

export default MenuItem;
