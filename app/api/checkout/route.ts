import { NextResponse } from "next/server";
import Stripe from "stripe";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface CartItem {
    product_id: number;
    title: string;
    description?: string;
    price: number;
    quantity?: number;
    user_id: string;
    images?: { image_url: string }[];
}

// Initialize Stripe with the secret key from env
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    // Let the library use the default API version
    typescript: true,
});

export async function POST(request: Request) {
    try {
        const { items } = await request.json();

        if (!items || items.length === 0) {
            return NextResponse.json({ error: "No items in cart" }, { status: 400 });
        }

        // Get the current user session
        const session = await auth.api.getSession({ headers: request.headers });
        let userId = session?.user?.id;

        // Fallback for demo purposes if no user is logged in
        if (!userId) {
            // Try to find a demo user or just the first user in the DB
            const demoUser = await prisma.user.findFirst();
            if (demoUser) {
                userId = demoUser.id;
            } else {
                return NextResponse.json({ error: "Please log in to checkout" }, { status: 401 });
            }
        }

        const line_items = items.map((item: CartItem) => ({
            price_data: {
                currency: "usd",
                product_data: {
                    name: item.title,
                    description: item.description ? item.description.substring(0, 100) + "..." : undefined,
                    images: item.images && item.images.length > 0 ? [item.images[0].image_url] : [],
                },
                unit_amount: Math.round(item.price * 100), // Stripe expects amounts in cents
            },
            quantity: item.quantity || 1,
        }));

        // Create the Stripe session first to get the ID
        const stripeSession = await stripe.checkout.sessions.create({
            line_items,
            mode: "payment",
            success_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/cart/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/cart/store`,
            metadata: {
                source: "delivery-app-demo",
                buyer_id: userId || "unknown",
            },
            ui_mode: 'hosted',
            payment_method_types: ['card'],
        });

        // Create database orders with PENDING status and link to Stripe Session
        // Note: In real app, you might want to do this via webhook or after payment confirmation
        // But for this demo, creating them as PENDING here ensures we have a record
        for (const item of items) {
            await prisma.order.create({
                data: {
                    buyer_id: userId || "unknown",
                    seller_id: item.user_id, // Assuming item has user_id (seller)
                    product_id: item.product_id,
                    amount: item.price * (item.quantity || 1),
                    status: 'PENDING',
                    paymentIntentId: stripeSession.id // Store session ID as payment ref for now
                },
            });
        }

        return NextResponse.json({ url: stripeSession.url });
    } catch (error: unknown) {
        console.error("Stripe Checkout Error:", error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : "Internal Server Error" },
            { status: 500 }
        );
    }
}
