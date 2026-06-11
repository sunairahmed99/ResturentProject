import { NextRequest, NextResponse } from "next/server";
import { getAllMenuItems, createMenuItem } from "../../../lib/services/menuService";
import { uploadImage } from "../../../lib/utils/uploadImage";

export async function GET() {
  try {
    const items = await getAllMenuItems();
    return NextResponse.json({ success: true, count: items.length, data: items }, { status: 200 });
  } catch (error: any) {
    console.error("GET Menu API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, description, originalPrice, discountedPrice, image, category, badge, isPopular, isChefSignature } = body;

    if (!name || !image || !category || originalPrice === undefined || discountedPrice === undefined) {
      return NextResponse.json(
        { success: false, error: "Missing required fields (name, image, category, originalPrice, discountedPrice)" },
        { status: 400 }
      );
    }

    let imageUrl = image;
    // Check if the image is a base64 string
    if (image.startsWith("data:image/")) {
      console.log("Base64 image detected for Menu Item. Uploading to Cloudinary...");
      const uploadResult = await uploadImage(image, "menu-items");
      imageUrl = uploadResult.secure_url;
      console.log("Cloudinary upload successful:", imageUrl);
    }

    const newItem = await createMenuItem({
      name,
      description,
      originalPrice,
      discountedPrice,
      image: imageUrl,
      category,
      badge,
      isPopular: isPopular || false,
      isChefSignature: isChefSignature || false,
    });
    return NextResponse.json({ success: true, data: newItem }, { status: 201 });
  } catch (error: any) {
    console.error("POST Menu API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
