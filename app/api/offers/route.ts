import { NextRequest, NextResponse } from "next/server";
import { getAllOffers, createOffer } from "../../../lib/services/offerService";

export async function GET(req: NextRequest) {
  try {
    const activeOnly = req.nextUrl.searchParams.get("active") === "true";
    const offers = await getAllOffers(activeOnly);
    return NextResponse.json({ success: true, count: offers.length, data: offers }, { status: 200 });
  } catch (error: any) {
    console.error("GET Offers API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, discount, suffix, subtitle, isActive, bgColor, badgeColor } = body;

    if (!title || discount === undefined || !subtitle) {
      return NextResponse.json(
        { success: false, error: "Missing required fields (title, discount, subtitle)" },
        { status: 400 }
      );
    }

    const newOffer = await createOffer({
      title,
      discount,
      suffix: suffix || "% Off",
      subtitle,
      isActive: isActive !== undefined ? isActive : true,
      bgColor: bgColor || "#EDECE9",
      badgeColor: badgeColor || "#F5C842",
    });
    return NextResponse.json({ success: true, data: newOffer }, { status: 201 });
  } catch (error: any) {
    console.error("POST Offer API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
