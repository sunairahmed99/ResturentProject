import { NextRequest, NextResponse } from "next/server";
import {
  getMessagesByUserId,
  getAllChatThreads,
  createChatMessage
} from "../../../lib/services/chatService";

export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("userId");

    if (userId) {
      // Fetch messages for a specific user thread
      const messages = await getMessagesByUserId(userId);
      return NextResponse.json({ success: true, data: messages });
    } else {
      // Fetch all unique chat threads for admin
      const threads = await getAllChatThreads();
      return NextResponse.json({ success: true, data: threads });
    }
  } catch (error: any) {
    console.error("GET Chats API error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, sender, text, userName } = body;

    if (!userId || !sender || !text) {
      return NextResponse.json(
        { success: false, error: "Missing required fields (userId, sender, text)" },
        { status: 400 }
      );
    }

    const newMessage = await createChatMessage({
      userId,
      sender,
      text,
      userName: userName || "Guest Customer"
    });

    return NextResponse.json({ success: true, data: newMessage }, { status: 201 });
  } catch (error: any) {
    console.error("POST Chats API error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
