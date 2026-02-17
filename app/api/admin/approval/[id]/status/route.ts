export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { approvalstatus } = await req.json();
    const { id } = await params;

    // Validate status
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
      where: { product_id: productId },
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
