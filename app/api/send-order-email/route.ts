import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: NextRequest) {
  try {
    const orderDetails = await req.json();
    const {
      orderId,
      customerName,
      phone,
      email,
      address,
      items,
      subtotal,
      discount,
      deliveryFee,
      total,
      deliveryTime,
      paymentMethod,
      notes,
    } = orderDetails;

    // Validate email address
    const recipientEmail = email?.trim() || "";
    if (!recipientEmail) {
      console.warn("No customer email provided, skipping email notification.");
      return NextResponse.json({ success: true, message: "No email provided, skipped sending." });
    }

    const gmailUser = process.env.Gmailuser;
    const gmailPassword = process.env.Gmailpassword;

    if (!gmailUser || !gmailPassword) {
      console.error("Gmail configuration is missing in environment variables.");
      return NextResponse.json(
        { success: false, error: "Email service is not configured on the server." },
        { status: 500 }
      );
    }

    // Configure Nodemailer transporter with Gmail SMTP
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: gmailUser,
        pass: gmailPassword, // Gmail App Password
      },
    });

    // Construct premium HTML email template
    const itemsHtml = items
      .map(
        (item: any) => `
        <tr style="border-bottom: 1px solid #eeeeee;">
          <td style="padding: 12px; font-size: 14px; color: #2c3e2b;">
            <strong style="color: #2c3e2b; text-transform: uppercase;">${item.name}</strong>
            ${
              item.customizations && item.customizations.length > 0
                ? `<div style="font-size: 11px; color: #7f8c8d; margin-top: 4px;">
                    ${item.customizations
                      .map((c: any) => `${c.groupTitle}: <strong>${c.itemName}</strong>`)
                      .join(", ")}
                   </div>`
                : ""
            }
          </td>
          <td style="padding: 12px; font-size: 14px; text-align: center; color: #7f8c8d;">${item.quantity}</td>
          <td style="padding: 12px; font-size: 14px; text-align: right; font-weight: bold; color: #4b5e4a;">Rs. ${item.totalPrice.toLocaleString()}</td>
        </tr>
      `
      )
      .join("");

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Savora Bistro - Order Confirmation</title>
        <style>
          body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            background-color: #f5f6f5;
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
          }
          .container {
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 4px 12px rgba(0,0,0,0.08);
            border: 1px solid #e2e8f0;
          }
          .header {
            background-color: #4b5e4a;
            padding: 32px;
            text-align: center;
            color: #ffffff;
          }
          .header h1 {
            margin: 0;
            font-size: 26px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1.5px;
          }
          .header p {
            margin: 8px 0 0 0;
            font-size: 14px;
            color: #e2e8f0;
          }
          .content {
            padding: 32px;
          }
          .welcome-text {
            font-size: 16px;
            line-height: 1.6;
            color: #2c3e2b;
            margin-bottom: 24px;
          }
          .section-title {
            font-size: 14px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            color: #2c3e2b;
            border-bottom: 2px solid #4b5e4a;
            padding-bottom: 6px;
            margin-top: 32px;
            margin-bottom: 16px;
          }
          .details-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            margin-bottom: 24px;
          }
          .detail-item {
            font-size: 13px;
          }
          .detail-item label {
            display: block;
            color: #94a3b8;
            text-transform: uppercase;
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 0.5px;
            margin-bottom: 4px;
          }
          .detail-item value {
            font-weight: 600;
            color: #2c3e2b;
          }
          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 24px;
          }
          .items-table th {
            background-color: #f8fafc;
            padding: 10px 12px;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            color: #64748b;
            text-align: left;
            border-bottom: 1px solid #e2e8f0;
          }
          .bill-card {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 18px;
            margin-bottom: 24px;
          }
          .bill-row {
            display: flex;
            justify-content: space-between;
            font-size: 13px;
            color: #475569;
            margin-bottom: 8px;
          }
          .bill-row.total {
            border-top: 1px solid #cbd5e1;
            padding-top: 10px;
            margin-top: 10px;
            font-size: 16px;
            font-weight: 700;
            color: #2c3e2b;
          }
          .notes-box {
            background-color: #fef8f0;
            border: 1px dashed #fdba74;
            border-radius: 10px;
            padding: 14px;
            font-size: 13px;
            color: #c2410c;
            font-style: italic;
          }
          .footer {
            background-color: #f8fafc;
            padding: 24px;
            text-align: center;
            font-size: 12px;
            color: #94a3b8;
            border-top: 1px solid #e2e8f0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Savora Bistro</h1>
            <p>Your premium culinary experience awaits</p>
          </div>
          <div class="content">
            <div class="welcome-text">
              Hi <strong>${customerName}</strong>,<br>
              Thank you for ordering from Savora Bistro! We are preparing your delicious meal. Here is a summary of your order details:
            </div>
            
            <div class="section-title">Order Status</div>
            <table style="width: 100%; font-size: 13px; color: #2c3e2b; margin-bottom: 24px;">
              <tr>
                <td style="padding: 6px 0; color: #94a3b8; text-transform: uppercase; font-size: 10px; font-weight: 700; width: 120px;">Order ID</td>
                <td style="padding: 6px 0; font-weight: 700;">${orderId}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #94a3b8; text-transform: uppercase; font-size: 10px; font-weight: 700;">Payment Method</td>
                <td style="padding: 6px 0; font-weight: 600; color: #4b5e4a;">${paymentMethod}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #94a3b8; text-transform: uppercase; font-size: 10px; font-weight: 700;">Delivery Time</td>
                <td style="padding: 6px 0; font-weight: 600; color: #4b5e4a;">${deliveryTime}</td>
              </tr>
            </table>

            <div class="section-title">Delivery Details</div>
            <table style="width: 100%; font-size: 13px; color: #2c3e2b; margin-bottom: 24px;">
              <tr>
                <td style="padding: 6px 0; color: #94a3b8; text-transform: uppercase; font-size: 10px; font-weight: 700; width: 120px;">Phone Number</td>
                <td style="padding: 6px 0; font-weight: 600;">${phone}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #94a3b8; text-transform: uppercase; font-size: 10px; font-weight: 700;">Address</td>
                <td style="padding: 6px 0; font-weight: 600;">${address}</td>
              </tr>
            </table>

            <div class="section-title">Items Ordered</div>
            <table class="items-table">
              <thead>
                <tr>
                  <th>Item Description</th>
                  <th style="text-align: center; width: 60px;">Qty</th>
                  <th style="text-align: right; width: 100px;">Price</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>

            <div class="section-title">Bill Breakdown</div>
            <div class="bill-card">
              <div class="bill-row">
                <span>Subtotal</span>
                <span>Rs. ${subtotal.toLocaleString()}</span>
              </div>
              ${
                discount > 0
                  ? `<div class="bill-row" style="color: #16a34a; font-weight: 600;">
                      <span>Discount</span>
                      <span>- Rs. ${discount.toLocaleString()}</span>
                     </div>`
                  : ""
              }
              <div class="bill-row">
                <span>Delivery Fee</span>
                <span>${deliveryFee === 0 ? "FREE" : `Rs. ${deliveryFee}`}</span>
              </div>
              <div class="bill-row total">
                <span>Total Amount</span>
                <span>Rs. ${total.toLocaleString()}</span>
              </div>
            </div>

            ${
              notes
                ? `
              <div class="section-title">Special Instructions</div>
              <div class="notes-box">${notes}</div>
            `
                : ""
            }
          </div>
          <div class="footer">
            &copy; ${new Date().getFullYear()} Savora Bistro. All rights reserved.<br>
            If you have any questions, feel free to contact our customer support.
          </div>
        </div>
      </body>
      </html>
    `;

    // Mail options
    const mailOptions = {
      from: `"Savora Bistro" <${gmailUser}>`,
      to: recipientEmail,
      subject: `Order Confirmed! ID: ${orderId} - Savora Bistro`,
      html: emailHtml,
    };

    // Send email
    await transporter.sendMail(mailOptions);
    console.log(`Order confirmation email sent successfully to ${recipientEmail}`);

    return NextResponse.json({ success: true, message: "Email sent successfully!" });
  } catch (error: any) {
    console.error("Error sending order confirmation email:", error);
    return NextResponse.json(
      { success: false, error: "Failed to send email confirmation: " + error.message },
      { status: 500 }
    );
  }
}
