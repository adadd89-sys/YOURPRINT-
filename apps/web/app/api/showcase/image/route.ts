import { NextRequest, NextResponse } from "next/server";
import { createPrismaClient } from "../../../../lib/prisma";
export async function GET(request:NextRequest){
 const id=request.nextUrl.searchParams.get("id")||"";
 const item=await createPrismaClient().readyProduct.findFirst({where:{id,active:true},select:{image:true,imageType:true}});
 if(!item)return new NextResponse(null,{status:404});
 return new NextResponse(new Uint8Array(item.image),{headers:{"Content-Type":item.imageType,"Cache-Control":"public, max-age=60","X-Content-Type-Options":"nosniff"}});
}
