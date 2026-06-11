import { NextRequest, NextResponse } from "next/server";
import { getDealById, updateDeal, deleteDeal } from "../../../../lib/services/dealService";
import { uploadImage } from "../../../../lib/utils/uploadImage";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const deal = await getDealById(id);
    if (!deal) {
      return NextResponse.json({ success: false, error: "Deal not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: deal }, { status: 200 });
  } catch (error: any) {
    console.error("GET Deal by ID API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, description, originalPrice, discountedPrice, image, isActive, optionGroups } = body;

    const updateData: any = {};
    if (name) updateData.name = name;
    if (description) updateData.description = description;
    if (originalPrice !== undefined) updateData.originalPrice = originalPrice;
    if (discountedPrice !== undefined) updateData.discountedPrice = discountedPrice;
    if (isActive !== undefined) updateData.isActive = isActive;

    if (image) {
      if (image.startsWith("data:image/")) {
        const uploadResult = await uploadImage(image, "deals");
        updateData.image = uploadResult.secure_url;
      } else {
        updateData.image = image;
      }
    }

    // optionGroups now contain { item: menuItemObjectId, additionalPrice }
    // No image processing needed for options - images come from MenuItem reference
    if (optionGroups && Array.isArray(optionGroups)) {
      updateData.optionGroups = optionGroups.map((group: any) => ({
        title: group.title,
        required: group.required !== undefined ? group.required : true,
        maxSelection: group.maxSelection !== undefined ? group.maxSelection : 1,
        options: (group.options || []).map((opt: any) => ({
          item: opt.item?._id || opt.item, // Accept populated or raw ObjectId
          additionalPrice: opt.additionalPrice || 0,
        })),
      }));
    }

    const updated = await updateDeal(id, updateData);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Deal not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated }, { status: 200 });
  } catch (error: any) {
    console.error("PUT Deal API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const deleted = await deleteDeal(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Deal not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Deal deleted successfully" }, { status: 200 });
  } catch (error: any) {
    console.error("DELETE Deal API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
