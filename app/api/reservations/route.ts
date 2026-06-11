import { NextRequest, NextResponse } from "next/server";
import { createReservation, getAllReservations } from "../../../lib/services/reservationService";

export async function GET() {
  try {
    const reservations = await getAllReservations();
    return NextResponse.json({ success: true, count: reservations.length, data: reservations }, { status: 200 });
  } catch (error: any) {
    console.error("GET Reservations API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, phone, guests, date, time } = body;
    
    if (!name || !phone || !guests || !date || !time) {
      return NextResponse.json(
        { success: false, error: "Missing required fields (name, phone, guests, date, time)" },
        { status: 400 }
      );
    }
    
    const reservation = await createReservation({ name, phone, guests, date, time });
    return NextResponse.json({ success: true, data: reservation }, { status: 201 });
  } catch (error: any) {
    console.error("POST Reservation API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
