import { NextResponse } from "next/server";
import {prisma} from "@/lib/prisma"; // make sure default export is correct

export async function PATCH(req: Request, context: { params: any }) {
  try {
    const { approvalstatus } = await req.json();
   
    const { id } = await context.params;

    if (!["pending", "approved", "rejected"].includes(approvalstatus)) {
      return NextResponse.json(
        { error: "Invalid status value" },
        { status: 400 }
      );
    }
     const productId = Number(id);
    if (isNaN(productId)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 }
      );
    }

    const approvalStat = await prisma.product.update({
      where: { product_id: Number(id) },
      data: { approvalstatus },                 
    });

    return NextResponse.json({
      success: true,
      message: "Approval status updated successfully",
      approvalStat,
    });
  } catch (error) {
    console.error("Error updating approval status:", error);
    return NextResponse.json(
      { error: "Error updating approval status" },
      { status: 500 }
    );
  }
}
