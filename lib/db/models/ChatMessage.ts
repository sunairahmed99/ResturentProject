import mongoose, { Schema, Document, Model } from "mongoose";

export interface IChatMessage extends Document {
  userId: string;
  sender: "user" | "admin";
  text: string;
  userName: string;
  createdAt: Date;
  updatedAt: Date;
}

const ChatMessageSchema: Schema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    sender: { type: String, enum: ["user", "admin"], required: true },
    text: { type: String, required: true },
    userName: { type: String, default: "Guest Customer" },
  },
  {
    timestamps: true,
  }
);

const ChatMessage: Model<IChatMessage> =
  mongoose.models.ChatMessage || mongoose.model<IChatMessage>("ChatMessage", ChatMessageSchema);

export default ChatMessage;
