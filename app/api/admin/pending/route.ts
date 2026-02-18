import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

//get all pending products for admin approval
export async function GET() {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        });

        if (!session || session.user.role !== 'admin') {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            )
        }

        const pendingProducts = await prisma.product.findMany({
            where: {

                approvalstatus: 'pending'
            }
            ,
            include: {
                user: {
                    select: {
                        name: true,
                    }
                },
                category: {
                    select: {
                        name: true
                    }
                },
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
        })




        return NextResponse.json(pendingProducts, { status: 200 });
    }
    catch (error) {
        return NextResponse.json({ error: 'Error fetching pending products' }, { status: 500 });
    }
}