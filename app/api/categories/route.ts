import { NextRequest, NextResponse } from "next/server";
import { getAllCategories, createCategory } from "../../../lib/services/categoryService";
import { uploadImage } from "../../../lib/utils/uploadImage";

export async function GET(req: NextRequest) {
  try {
    const activeOnly = req.nextUrl.searchParams.get("active") === "true";
    const categories = await getAllCategories(activeOnly);
    return NextResponse.json({ success: true, count: categories.length, data: categories }, { status: 200 });
  } catch (error: any) {
    console.error("GET Categories API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, image, isActive, order } = body;

    if (!name || !image) {
      return NextResponse.json(
        { success: false, error: "Missing required fields (name, image)" },
        { status: 400 }
      );
    }

    let imageUrl = image;
    // Check if the image is a base64 string
    if (image.startsWith("data:image/")) {
      console.log("Base64 image detected for Category. Uploading to Cloudinary...");
      const uploadResult = await uploadImage(image, "categories");
      imageUrl = uploadResult.secure_url;
      console.log("Cloudinary upload successful:", imageUrl);
    }

    const newCategory = await createCategory({
      name,
      image: imageUrl,
      isActive: isActive !== undefined ? isActive : true,
      order: order !== undefined ? Number(order) : 0,
    });
    return NextResponse.json({ success: true, data: newCategory }, { status: 201 });
  } catch (error: any) {
    console.error("POST Category API error:", error);
    // Handle duplicate name error
    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, error: "A category with this name already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
