import { NextRequest, NextResponse } from "next/server";
import { getCategoryById, updateCategory, deleteCategory } from "../../../../lib/services/categoryService";
import { uploadImage } from "../../../../lib/utils/uploadImage";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const category = await getCategoryById(id);
    if (!category) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: category }, { status: 200 });
  } catch (error: any) {
    console.error("GET Category by ID API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, image, isActive, order } = body;

    const updateData: any = {};
    if (name) updateData.name = name;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (order !== undefined) updateData.order = Number(order);

    if (image) {
      if (image.startsWith("data:image/")) {
        console.log("Base64 image detected for Category Update. Uploading to Cloudinary...");
        const uploadResult = await uploadImage(image, "categories");
        updateData.image = uploadResult.secure_url;
        console.log("Cloudinary update upload successful:", updateData.image);
      } else {
        updateData.image = image;
      }
    }

    const updated = await updateCategory(id, updateData);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated }, { status: 200 });
  } catch (error: any) {
    console.error("PUT Category API error:", error);
    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, error: "A category with this name already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const deleted = await deleteCategory(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Category deleted successfully" }, { status: 200 });
  } catch (error: any) {
    console.error("DELETE Category API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
