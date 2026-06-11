import { NextRequest, NextResponse } from "next/server";
import { getAllCoupons, createCoupon } from "../../../lib/services/couponService";

export async function GET() {
  try {
    const coupons = await getAllCoupons();
    return NextResponse.json({ success: true, count: coupons.length, data: coupons }, { status: 200 });
  } catch (error: any) {
    console.error("GET Coupons API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { code, discountType, discountValue, minOrderAmount, maxDiscount, usageLimit, expiryDate, isActive, description } = body;

    if (!code || !discountType || discountValue === undefined) {
      return NextResponse.json(
        { success: false, error: "Missing required fields (code, discountType, discountValue)" },
        { status: 400 }
      );
    }

    const newCoupon = await createCoupon({
      code: code.toUpperCase().trim(),
      discountType,
      discountValue: Number(discountValue),
      minOrderAmount: Number(minOrderAmount) || 0,
      maxDiscount: maxDiscount ? Number(maxDiscount) : undefined,
      usageLimit: Number(usageLimit) || 0,
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      isActive: isActive !== undefined ? isActive : true,
      description: description || "",
    });

    return NextResponse.json({ success: true, data: newCoupon }, { status: 201 });
  } catch (error: any) {
    console.error("POST Coupon API error:", error);
    if (error.code === 11000) {
      return NextResponse.json({ success: false, error: "Coupon code already exists" }, { status: 409 });
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
