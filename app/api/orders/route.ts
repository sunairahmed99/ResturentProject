import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db/dbconfig";
import Order from "@/lib/db/models/Order";

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const orderData = await req.json();
    
    // Save to database
    const order = await Order.create({
      ...orderData,
      status: "pending", // default status
    });

    return NextResponse.json({ success: true, data: order }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating order in DB:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save order: " + error.message },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const phone = searchParams.get("phone")?.trim();
    const email = searchParams.get("email")?.trim();

    // Build filter — for user-facing order tracking
    const filter: any = {};
    if (phone) filter.phone = { $regex: phone.replace(/\s/g, ""), $options: "i" };
    if (email) filter.email = { $regex: email.trim(), $options: "i" };

    const orders = await Order.find(filter).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: orders });
  } catch (error: any) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch orders: " + error.message },
      { status: 500 }
    );
  }
}
