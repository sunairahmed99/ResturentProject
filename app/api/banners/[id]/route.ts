import { NextRequest, NextResponse } from "next/server";
import { updateBanner, deleteBanner } from "../../../../lib/services/bannerService";
import { uploadImage } from "../../../../lib/utils/uploadImage";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { title, description, image, isActive } = body;

    const updateData: any = {};
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (isActive !== undefined) updateData.isActive = isActive;

    if (image) {
      if (image.startsWith("data:image/")) {
        console.log("Base64 image detected for Banner Update. Uploading to Cloudinary...");
        const uploadResult = await uploadImage(image, "banners");
        updateData.image = uploadResult.secure_url;
        console.log("Cloudinary update upload successful:", updateData.image);
      } else {
        updateData.image = image;
      }
    }

    const updated = await updateBanner(id, updateData);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Banner not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated }, { status: 200 });
  } catch (error: any) {
    console.error("PUT Banner API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const deleted = await deleteBanner(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Banner not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Banner deleted successfully" }, { status: 200 });
  } catch (error: any) {
    console.error("DELETE Banner API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
