import { NextRequest, NextResponse } from "next/server";
import { getAllDeals, createDeal } from "../../../lib/services/dealService";
import { uploadImage } from "../../../lib/utils/uploadImage";

export async function GET(req: NextRequest) {
  try {
    const activeOnly = req.nextUrl.searchParams.get("active") === "true";
    const deals = await getAllDeals(activeOnly);
    return NextResponse.json({ success: true, count: deals.length, data: deals }, { status: 200 });
  } catch (error: any) {
    console.error("GET Deals API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, description, originalPrice, discountedPrice, image, isActive, optionGroups } = body;

    if (!name || !description || originalPrice === undefined || discountedPrice === undefined || !image) {
      return NextResponse.json(
        { success: false, error: "Missing required fields (name, description, originalPrice, discountedPrice, image)" },
        { status: 400 }
      );
    }

    // Upload deal banner if base64
    let imageUrl = image;
    if (image.startsWith("data:image/")) {
      const uploadResult = await uploadImage(image, "deals");
      imageUrl = uploadResult.secure_url;
    }

    // optionGroups.options now contain { item: menuItemId, additionalPrice }
    // No image processing needed - images come from the referenced MenuItem
    const newDeal = await createDeal({
      name,
      description,
      originalPrice,
      discountedPrice,
      image: imageUrl,
      isActive: isActive !== undefined ? isActive : true,
      optionGroups: optionGroups || [],
    });

    return NextResponse.json({ success: true, data: newDeal }, { status: 201 });
  } catch (error: any) {
    console.error("POST Deal API error:", error);
    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, error: "A deal with this ID already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
