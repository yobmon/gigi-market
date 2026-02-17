import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
// check out how to scale those queries later
export async function GET(req: Request, context: { params: Promise<{ prod_category: string }> }) {
  try {
    const { prod_category } = await context.params;
    const categoryId = Number(prod_category);

    if (isNaN(categoryId)) {
      return NextResponse.json({ error: "Invalid category ID" }, { status: 400 });
    }

    const categoryExists = await prisma.category.findUnique({
      where: { category_id: categoryId }
    });

    if (!categoryExists) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    const productsByCategory = await prisma.product.findMany({
      where: {
        approvalstatus: "approved",
        category_id: categoryId
      },
      include: {
        reviews: {
          include: { user: { select: { id: true, name: true, image: true } } },
          orderBy: { created_at: 'desc' }
        },

        user: { select: { id: true, name: true } },
        category: { select: { name: true } },
        images: {
          select: {
            image_url: true,
            sort_order: true,
          },
          orderBy: {
            sort_order: "asc",
          },
        },
      }
    });
    return NextResponse.json(productsByCategory, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Error fetching products by category" }, { status: 500 });
  }
}
