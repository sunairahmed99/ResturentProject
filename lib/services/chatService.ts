import dbConnect from "../db/dbconfig";
import ChatMessage, { IChatMessage } from "../db/models/ChatMessage";

export async function getMessagesByUserId(userId: string) {
  await dbConnect();
  return await ChatMessage.find({ userId }).sort({ createdAt: 1 });
}

export async function getAllChatThreads() {
  await dbConnect();
  return await ChatMessage.aggregate([
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: "$userId",
        latestMessage: { $first: "$text" },
        latestSender: { $first: "$sender" },
        userName: { $first: "$userName" },
        updatedAt: { $first: "$createdAt" }
      }
    },
    { $sort: { updatedAt: -1 } }
  ]);
}

export async function createChatMessage(data: Partial<IChatMessage>) {
  await dbConnect();
  const msg = new ChatMessage(data);
  return await msg.save();
}
