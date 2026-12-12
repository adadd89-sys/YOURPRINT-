import { NextRequest, NextResponse } from "next/server";
import { createPrismaClient } from "../../../lib/prisma";
import { validateTelegramInitData } from "../../../lib/telegram-auth";
export const dynamic = "force-dynamic";
export async function GET() {
 const db=createPrismaClient();
 const [products,reviews]=await Promise.all([
 db.readyProduct.findMany({where:{active:true},select:{id:true,title:true,description:true,price:true,sizes:true},orderBy:{createdAt:"desc"}}),
 db.review.findMany({where:{approved:true},select:{id:true,author:true,rating:true,body:true,createdAt:true},orderBy:{createdAt:"desc"},take:100})
 ]);
 return NextResponse.json({products,reviews});
}
export async function POST(request:NextRequest){
 const token=process.env.TELEGRAM_BOT_TOKEN;
 const init=request.headers.get("x-telegram-init-data");
 const user=token&&init?await validateTelegramInitData(init,token):null;
 if(!user)return NextResponse.json({error:"Откройте приложение в Telegram."},{status:401});
 const data=await request.json().catch(()=>null);
 if(!data||!Number.isInteger(data.rating)||data.rating<1||data.rating>5||typeof data.body!=="string"||!data.body.trim()||data.body.length>1500)return NextResponse.json({error:"Проверьте оценку и текст."},{status:400});
 const db=createPrismaClient();
 await db.review.create({data:{telegramId:BigInt(user.id),author:user.first_name||"Клиент",rating:data.rating,body:data.body.trim()}});
 return NextResponse.json({ok:true},{status:201});
}
