const Stripe = require('stripe');
// env will be passed via --env-file flag

console.log("Stripe Secret Key loaded:", process.env.STRIPE_SECRET_KEY ? "Yes (length " + process.env.STRIPE_SECRET_KEY.length + ")" : "No");

async function test() {
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    console.log("Stripe client initialized successfully.");
    
    const paymentIntent = await stripe.paymentIntents.create({
      amount: 1000,
      currency: "pkr",
    });
    console.log("PaymentIntent created successfully:", paymentIntent.id);
  } catch (error) {
    console.error("Test failed with error:", error);
  }
}

test();
