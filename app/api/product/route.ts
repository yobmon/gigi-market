import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { UploadApiResponse } from 'cloudinary';
import { headers } from "next/dist/server/request/headers";
import cloudinary from "@/lib/cloudinaryconfig";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),

  });




  const formData = await req.formData();

  const title = formData.get("title") as string;
  const description = formData.get("description") as string | null;
  const price = Number(formData.get("price"));
  const category_id = Number(formData.get("category_id"));
  const files = formData.getAll("images") as File[];

  if (!title || !price || !category_id) {
    return NextResponse.json(
      { error: "Missing fields" },
      { status: 400 }
    );
  }

  const product = await prisma.product.create({
    data: {
      title,
      description,
      price,
      category_id,
      user_id: session?.user?.id || "0",
    },
  });

  const imageRows = await Promise.all(
    files.map(async (file, index) => {
      const buffer = Buffer.from(await file.arrayBuffer());

      const upload = await new Promise<UploadApiResponse>((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { folder: "products" },
          (err, result) => {
            if (err) {
              reject(err);
            } else if (result) {
              resolve(result);
            } else {
              reject(new Error("Upload failed: no result returned"));
            }
          }
        ).end(buffer);
      });

      return {
        product_id: product.product_id,
        image_url: upload.secure_url,
        sort_order: index,
      };
    })
  );

  await prisma.productImage.createMany({
    data: imageRows,
  });

  return NextResponse.json({
    success: true,
    product_id: product.product_id,
  });
}
