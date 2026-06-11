import { NextRequest, NextResponse } from "next/server";
import { generateAndSendOTP } from "@/lib/services/authService";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    // Validate email and password (hardcoded credentials as requested)
    if (email !== "sunairahmed9908@gmail.com" || password !== "sunair123") {
      return NextResponse.json(
        { success: false, error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Generate and send OTP via email
    await generateAndSendOTP(email);

    return NextResponse.json({
      success: true,
      message: "Verification code sent to your email.",
    });
  } catch (error: any) {
    console.error("Login Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process login request" },
      { status: 500 }
    );
  }
}
