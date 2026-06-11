import { NextRequest, NextResponse } from "next/server";
import { verifyOTP } from "@/lib/services/authService";
import { signJWT } from "@/lib/utils/jwt";

export async function POST(req: NextRequest) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json(
        { success: false, error: "Email and verification code are required" },
        { status: 400 }
      );
    }

    const isValid = await verifyOTP(email, otp);
    if (!isValid) {
      return NextResponse.json(
        { success: false, error: "Invalid or expired verification code" },
        { status: 400 }
      );
    }

    // Generate session JWT token
    const token = await signJWT({ email, role: "admin" });

    const response = NextResponse.json({
      success: true,
      message: "Authentication successful",
    });

    // Set secure HTTP-only cookie
    response.cookies.set({
      name: "admin_token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      sameSite: "strict",
      maxAge: 86400, // 1 day
    });

    return response;
  } catch (error: any) {
    console.error("Verification Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Verification failed" },
      { status: 500 }
    );
  }
}
