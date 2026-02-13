import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
//get all pending products for admin approval
export async function GET() {
    try{
    const pendingProducts =  await prisma.product.findMany({
where:{

 approvalstatus: 'pending'
}
,
include:{
user:{
    select:{
        name:true,
    }
},
category:{
    select:{
        name:true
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




    return NextResponse.json(pendingProducts ,{status:200});
}
catch(error){
    return NextResponse.json({error: 'Error fetching pending products'}, {status: 500});
}
}