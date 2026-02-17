import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    typescript: true,
});

export async function POST(request: Request) {
    try {
        const { session_id } = await request.json();

        if (!session_id) {
            return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
        }

        // Retrieve the session from Stripe to verify payment status
        const session = await stripe.checkout.sessions.retrieve(session_id);

        if (session.payment_status === 'paid') {
            // Update the orders associated with this session to PAID
            // We stored the session ID as paymentIntentId in the checkout route
            const updatedOrders = await prisma.order.updateMany({
                where: {
                    paymentIntentId: session.id, // We used session.id as the key
                },
                data: {
                    status: 'PAID',
                },
            });

            return NextResponse.json({ success: true, updatedCount: updatedOrders.count });
        } else {
            return NextResponse.json({ error: "Payment not verified" }, { status: 400 });
        }

    } catch (error: unknown) {
        console.error("Error confirming payment:", error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : "Internal Server Error" },
            { status: 500 }
        );
    }
}
