import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/dist/server/request/headers";
import { Prisma } from '@prisma/client'

interface ReviewRequestBody {
  product_id?: number;
  productId?: number;
  rating?: number;
  comment?: string;
}

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: ReviewRequestBody
  try {
    body = await req.json();
  } catch (e) {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const product_id = Number(body?.product_id ?? body?.productId)
  const rating = Number(body?.rating)
  const comment = typeof body?.comment === 'string' ? body.comment.trim() : null

  if (!product_id || Number.isNaN(product_id)) {
    return NextResponse.json({ error: 'product_id is required' }, { status: 400 })
  }
  if (!rating || Number.isNaN(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: 'rating must be 1-5' }, { status: 400 })
  }

  const product = await prisma.product.findUnique({ where: { product_id } })
  if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 })
  try {
    const existing = await prisma.review.findFirst({ where: { product_id, user_id: session.user.id } })
    if (existing) {
      const updated = await prisma.review.update({
        where: { review_id: existing.review_id },
        data: { rating, comment },
        include: { user: { select: { id: true, name: true, image: true } } }
      })
      return NextResponse.json({ ok: true, review: updated }, { status: 200 })
    }

    const created = await prisma.review.create({
      data: {
        product_id,
        user_id: session.user.id,
        rating,
        comment,
      },
      include: {
        user: {
          select: { id: true, name: true, image: true }
        }
      }
    })

    return NextResponse.json({ ok: true, review: created }, { status: 201 })
  } catch (err: unknown) {
    console.error('Create/update review error', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
