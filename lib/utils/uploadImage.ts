import { v2 as cloudinary, UploadApiResponse } from "cloudinary";

// Configure Cloudinary with trimmed values to handle any leading/trailing spaces from .env
cloudinary.config({
  cloud_name: process.env.Cloudinary_Name?.trim(),
  api_key: process.env.Cloudinary_key?.trim(),
  api_secret: process.env.Cloudinary_Secret?.trim(),
});

/**
 * Uploads an image (either as a Buffer or base64 string) to Cloudinary.
 * @param fileBufferOrBase64 - Buffer or base64 string of the image file
 * @param folder - Folder in Cloudinary where the image should be stored
 * @returns Promise resolving to the Cloudinary upload API response
 */
export async function uploadImage(
  fileBufferOrBase64: Buffer | string,
  folder: string = "restaurant"
): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    if (typeof fileBufferOrBase64 === "string") {
      // If it is a base64 string or image URL
      cloudinary.uploader.upload(
        fileBufferOrBase64,
        { folder },
        (error, result) => {
          if (error || !result) reject(error || new Error("Upload failed"));
          else resolve(result);
        }
      );
    } else {
      // If it is a Buffer
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder },
        (error, result) => {
          if (error || !result) reject(error || new Error("Upload failed"));
          else resolve(result);
        }
      );
      uploadStream.end(fileBufferOrBase64);
    }
  });
}
export default uploadImage;
