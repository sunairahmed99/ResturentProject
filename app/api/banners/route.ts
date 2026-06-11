import { NextRequest, NextResponse } from "next/server";
import { getAllBanners, createBanner } from "../../../lib/services/bannerService";
import { uploadImage } from "../../../lib/utils/uploadImage";

export async function GET(req: NextRequest) {
  try {
    const activeOnly = req.nextUrl.searchParams.get("active") === "true";
    const banners = await getAllBanners(activeOnly);
    return NextResponse.json({ success: true, count: banners.length, data: banners }, { status: 200 });
  } catch (error: any) {
    console.error("GET Banners API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, description, image, isActive } = body;

    if (!title || !description || !image) {
      return NextResponse.json(
        { success: false, error: "Missing required fields (title, description, image)" },
        { status: 400 }
      );
    }

    let imageUrl = image;
    // Check if the image is a base64 string
    if (image.startsWith("data:image/")) {
      console.log("Base64 image detected for Banner. Uploading to Cloudinary...");
      const uploadResult = await uploadImage(image, "banners");
      imageUrl = uploadResult.secure_url;
      console.log("Cloudinary upload successful:", imageUrl);
    }

    const newBanner = await createBanner({
      title,
      description,
      image: imageUrl,
      isActive: isActive !== undefined ? isActive : true,
    });
    return NextResponse.json({ success: true, data: newBanner }, { status: 201 });
  } catch (error: any) {
    console.error("POST Banner API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
