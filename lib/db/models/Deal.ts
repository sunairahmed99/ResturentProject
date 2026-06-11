import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IDealOption {
  item: Types.ObjectId; // References MenuItem
  additionalPrice?: number;
}

export interface IDealOptionGroup {
  title: string;
  required: boolean;
  maxSelection: number; // 1 = Radio (single), >1 = Checkbox (multi)
  options: IDealOption[];
}

export interface IDeal extends Document {
  dealId: string; // E.g., DEAL-01
  name: string;
  description: string;
  originalPrice: number;
  discountedPrice: number;
  image: string;
  isActive: boolean;
  optionGroups: IDealOptionGroup[];
  createdAt: Date;
  updatedAt: Date;
}

const DealOptionSchema: Schema = new Schema({
  item: { type: Schema.Types.ObjectId, ref: "MenuItem", required: true },
  additionalPrice: { type: Number, default: 0 }
});

const DealOptionGroupSchema: Schema = new Schema({
  title: { type: String, required: true },
  required: { type: Boolean, default: true },
  maxSelection: { type: Number, default: 1 },
  options: [DealOptionSchema]
});

const DealSchema: Schema = new Schema(
  {
    dealId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    originalPrice: { type: Number, required: true },
    discountedPrice: { type: Number, required: true },
    image: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    optionGroups: [DealOptionGroupSchema]
  },
  {
    timestamps: true,
  }
);

// Prevent recompilation in development hot-reloads
if (process.env.NODE_ENV === "development") {
  delete (mongoose.models as any).Deal;
}
const Deal: Model<IDeal> =
  mongoose.models.Deal || mongoose.model<IDeal>("Deal", DealSchema);

export default Deal;
