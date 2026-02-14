import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET() {
    try{
    const pendingProducts =  await prisma.product.findMany({
where:{

 approvalstatus: 'approved'
}
,
include:{
      reviews: true,
user:{
    select:{
        name:true,
    }
},
category:{
    select:{
        name:true
    }
}
,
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