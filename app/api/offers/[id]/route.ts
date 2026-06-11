import { NextRequest, NextResponse } from "next/server";
import { getOfferById, updateOffer, deleteOffer } from "../../../../lib/services/offerService";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const offer = await getOfferById(id);
    if (!offer) {
      return NextResponse.json({ success: false, error: "Offer not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: offer }, { status: 200 });
  } catch (error: any) {
    console.error("GET Offer by ID API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { title, discount, suffix, subtitle, isActive, bgColor, badgeColor } = body;

    const updateData: any = {};
    if (title) updateData.title = title;
    if (discount !== undefined) updateData.discount = discount;
    if (suffix) updateData.suffix = suffix;
    if (subtitle) updateData.subtitle = subtitle;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (bgColor) updateData.bgColor = bgColor;
    if (badgeColor) updateData.badgeColor = badgeColor;

    const updated = await updateOffer(id, updateData);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Offer not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated }, { status: 200 });
  } catch (error: any) {
    console.error("PUT Offer API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const deleted = await deleteOffer(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Offer not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Offer deleted successfully" }, { status: 200 });
  } catch (error: any) {
    console.error("DELETE Offer API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
