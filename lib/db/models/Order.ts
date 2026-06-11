import mongoose, { Schema, Document, Model } from "mongoose";

export interface IOrder extends Document {
  orderId: string;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  items: Array<{
    id?: string;
    name: string;
    quantity: number;
    basePrice: number;
    totalPrice: number;
    customizations?: Array<{
      groupTitle: string;
      itemName: string;
      additionalPrice?: number;
    }>;
  }>;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  deliveryTime: string;
  paymentMethod: string;
  notes?: string;
  status: "pending" | "approved" | "delivered";
}

const OrderSchema: Schema = new Schema(
  {
    orderId: { type: String, required: true, unique: true },
    customerName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String },
    address: { type: String, required: true },
    items: [
      {
        id: { type: String },
        name: { type: String, required: true },
        quantity: { type: Number, required: true },
        basePrice: { type: Number, required: true },
        totalPrice: { type: Number, required: true },
        customizations: [
          {
            groupTitle: { type: String },
            itemName: { type: String },
            additionalPrice: { type: Number },
          },
        ],
      },
    ],
    subtotal: { type: Number, required: true },
    discount: { type: Number, required: true, default: 0 },
    deliveryFee: { type: Number, required: true, default: 0 },
    total: { type: Number, required: true },
    deliveryTime: { type: String, required: true },
    paymentMethod: { type: String, required: true },
    notes: { type: String },
    status: {
      type: String,
      enum: ["pending", "approved", "delivered"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);

export default Order;
