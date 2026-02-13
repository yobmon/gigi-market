import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
// this is a route to crerate a category for the user

export async function POST(req: Request) {
    try{
const data = await req.json();

const category = await  prisma.category.create({
data:{
name: data.name
}
})
 return NextResponse.json(
      { 
        success: true,
        message: "User created successfully.",
        category,
      },
      { status: 201 } 
    );
    }
    catch(error){
        return NextResponse.json({error: 'Error creating category'}, {status: 500});
    }


}
export async function GET() {
  try{
    const categories = await prisma.category.findMany();
    return NextResponse.json(categories, {status: 200});



  }catch(error){
NextResponse.json({error: 'Error fetching category'}, {status: 500});

  }}