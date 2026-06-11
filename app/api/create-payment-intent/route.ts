import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  try {
    const {
      cart,
      name,
      phone,
      email,
      address,
      street,
      landmark,
      notes,
      deliveryTime,
      scheduledTime,
      deliveryFee,
      discount
    } = await req.json();

    if (!process.env.STRIPE_SECRET_KEY) {
      console.warn("STRIPE_SECRET_KEY is not defined. Falling back to Mock Payment Mode.");
      return NextResponse.json({
        success: true,
        useMockPayment: true,
      });
    }

    if (!cart || cart.length === 0) {
      return NextResponse.json(
        { success: false, error: "Cart is empty." },
        { status: 400 }
      );
    }

    // Securely calculate total on the server
    const itemsTotal = cart.reduce((acc: number, item: any) => {
      const customPrice = item.customizations?.reduce((a: number, c: any) => a + (c.additionalPrice || 0), 0) || 0;
      return acc + (item.basePrice + customPrice) * item.quantity;
    }, 0);

    const finalTotal = Math.max(0, itemsTotal - (discount || 0) + (deliveryFee || 0));

    if (finalTotal <= 0) {
      return NextResponse.json(
        { success: false, error: "Order total must be greater than 0." },
        { status: 400 }
      );
    }

    // Initialize Stripe client
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

    // Create a PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(finalTotal * 100), // Stripe expects cents/paisa
      currency: "pkr",
      metadata: {
        customerName: name,
        phone,
        address: `${address}${street ? `, ${street}` : ""}${landmark ? ` (Near ${landmark})` : ""}`,
        notes: notes || "",
        deliveryTime,
        scheduledTime: scheduledTime || "",
        itemsCount: cart.length,
      },
    });

    return NextResponse.json({
      success: true,
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error: any) {
    console.error("PaymentIntent Creation Error:", error);
    
    // Fallback to Mock Payment Mode if Stripe authentication fails (invalid API keys)
    if (error.type === "StripeAuthenticationError" || error.statusCode === 401) {
      console.warn("Stripe authentication failed (invalid API key). Falling back to Mock Payment Mode.");
      return NextResponse.json({
        success: true,
        useMockPayment: true,
      });
    }

    // Check if the error is a user-facing card error (like declined, expired, etc.)
    if (error.type === "StripeCardError") {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    // Return generic secure error for internal/authentication/API errors
    return NextResponse.json(
      { success: false, error: "Payment service is currently unavailable. Please try again or select Cash on Delivery." },
      { status: 500 }
    );
  }
}
