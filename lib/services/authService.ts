import nodemailer from "nodemailer";
import dbConnect from "../db/dbconfig";
import AdminOTP from "../db/models/AdminOTP";

export async function generateAndSendOTP(email: string): Promise<boolean> {
  await dbConnect();

  // 1. Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  
  // 2. Set expiry (5 minutes from now)
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  // 3. Save to database
  await AdminOTP.create({
    email,
    otp,
    expiresAt,
    verified: false,
  });

  // 4. Send email using Nodemailer
  const gmailUser = process.env.Gmailuser;
  const gmailPassword = process.env.Gmailpassword;

  if (!gmailUser || !gmailPassword) {
    throw new Error("Gmail configuration is missing in environment variables.");
  }

  // Configure Nodemailer transporter with Gmail SMTP
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: gmailUser,
      pass: gmailPassword,
    },
  });

  const mailOptions = {
    from: `"Savora Bistro Admin" <${gmailUser}>`,
    to: email,
    subject: "Admin Portal Login Verification Code",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px; background-color: #ffffff;">
        <h2 style="color: #4b5e4a; text-align: center; text-transform: uppercase;">Savora Bistro</h2>
        <p>Dear Admin,</p>
        <p>You have requested to log in to the Savora Bistro Admin Portal. Please use the following 6-digit verification code to complete your login request:</p>
        <div style="background-color: #f4f6f4; border: 1px dashed #4b5e4a; border-radius: 5px; padding: 15px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 5px; color: #2c3e2b; margin: 20px 0;">
          ${otp}
        </div>
        <p style="color: #ff0000; font-size: 13px;"><strong>Note:</strong> This verification code is confidential and valid for 5 minutes only. Do not share this code with anyone.</p>
        <hr style="border: 0; border-top: 1px solid #eeeeee; margin: 20px 0;" />
        <p style="font-size: 11px; color: #999999; text-align: center;">This is an automated email. Please do not reply to this message.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
  return true;
}

export async function verifyOTP(email: string, otp: string): Promise<boolean> {
  await dbConnect();

  // Find the latest valid OTP for this email
  const record = await AdminOTP.findOne({
    email,
    otp,
    verified: false,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  if (!record) {
    return false;
  }

  // Mark as verified
  record.verified = true;
  await record.save();

  return true;
}
