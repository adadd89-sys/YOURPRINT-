import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "../../../../lib/admin-auth";
export async function GET(request:NextRequest){
 const auth=await requireAdmin(request);if(auth.response)return auth.response;
 const [products,reviews]=await Promise.all([
 auth.prisma.readyProduct.findMany({select:{id:true,title:true,description:true,price:true,sizes:true,active:true},orderBy:{createdAt:"desc"}}),
 auth.prisma.review.findMany({select:{id:true,author:true,rating:true,body:true,approved:true},orderBy:{createdAt:"desc"},take:200})
 ]);
 return NextResponse.json({products,reviews});
}
export async function POST(request:NextRequest){
 const auth=await requireAdmin(request);if(auth.response)return auth.response;
 const form=await request.formData();
 const title=String(form.get("title")||"").trim(),description=String(form.get("description")||"").trim(),sizes=String(form.get("sizes")||"").trim(),price=Number(form.get("price")),image=form.get("image");
 if(!title||title.length>100||description.length>1500||!sizes||sizes.length>100||!Number.isInteger(price)||price<1||price>1000000||!(image instanceof File)||image.size<1||image.size>2*1024*1024||!["image/jpeg","image/png","image/webp"].includes(image.type))return NextResponse.json({error:"Проверьте поля и фото до 2 МБ."},{status:400});
 await auth.prisma.readyProduct.create({data:{title,description,sizes,price,image:new Uint8Array(await image.arrayBuffer()),imageType:image.type}});
 return NextResponse.json({ok:true},{status:201});
}
export async function PATCH(request:NextRequest){
 const auth=await requireAdmin(request);if(auth.response)return auth.response;
 const data=await request.json().catch(()=>null);
 if(!data||typeof data.id!=="string"||typeof data.visible!=="boolean")return NextResponse.json({error:"Некорректные данные."},{status:400});
 if(data.kind==="review")await auth.prisma.review.updateMany({where:{id:data.id},data:{approved:data.visible}});
 else if(data.kind==="product")await auth.prisma.readyProduct.updateMany({where:{id:data.id},data:{active:data.visible}});
 else return NextResponse.json({error:"Неизвестный раздел."},{status:400});
 return NextResponse.json({ok:true});
}
