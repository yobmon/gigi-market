import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function POST(req: Request) {
try {
const order = await req.json();
// here try to get the user id from the auth session  later
const order_des = await prisma.order.create({
    data: {
amount: order.amount,
order_id: order.order_id,
buyer_id: order.buyer_id,   
seller_id: order.seller_id,
product_id: order.product_id,
    }



})
    return NextResponse.json(
        {
            success: true,
            message: "Product created successfully.",
            product: order_des,
        },
        { status: 201 }
    );
}
catch (error) {
    return NextResponse.json({ error: 'Error creating product' }, { status: 500 });
}



}