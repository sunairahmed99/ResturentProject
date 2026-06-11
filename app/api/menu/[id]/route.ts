import { NextRequest, NextResponse } from "next/server";
import { getMenuItemById, updateMenuItem, deleteMenuItem } from "../../../../lib/services/menuService";
import { uploadImage } from "../../../../lib/utils/uploadImage";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const item = await getMenuItemById(id);
    if (!item) {
      return NextResponse.json({ success: false, error: "Menu item not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: item }, { status: 200 });
  } catch (error: any) {
    console.error("GET Menu Item by ID API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, description, originalPrice, discountedPrice, image, category, badge, isPopular, isChefSignature } = body;

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (originalPrice !== undefined) updateData.originalPrice = originalPrice;
    if (discountedPrice !== undefined) updateData.discountedPrice = discountedPrice;
    if (category !== undefined) updateData.category = category;
    if (badge !== undefined) updateData.badge = badge;
    if (isPopular !== undefined) updateData.isPopular = isPopular;
    if (isChefSignature !== undefined) updateData.isChefSignature = isChefSignature;

    if (image) {
      if (image.startsWith("data:image/")) {
        console.log("Base64 image detected for Menu Item Update. Uploading to Cloudinary...");
        const uploadResult = await uploadImage(image, "menu-items");
        updateData.image = uploadResult.secure_url;
        console.log("Cloudinary upload successful:", updateData.image);
      } else {
        updateData.image = image;
      }
    }

    const updated = await updateMenuItem(id, updateData);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Menu item not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated }, { status: 200 });
  } catch (error: any) {
    console.error("PUT Menu Item API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const deleted = await deleteMenuItem(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Menu item not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Menu item deleted successfully" }, { status: 200 });
  } catch (error: any) {
    console.error("DELETE Menu Item API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
