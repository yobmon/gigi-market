import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const paymentIntent = await stripe.paymentIntents.create({
  amount: total * 100, // cents
  currency: "usd",
  metadata: {
    order_id: order.id.toString(),
  },
});
