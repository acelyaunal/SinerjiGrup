"use server";
import { createHmac,randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { parseInquiryForm } from "./public-input";
import { publicDatabase } from "@/lib/supabase/public-client";
import { notifyLead } from "./notify";
import type { PublicChannel } from "./model";

export type InquiryState={ok?:boolean;message?:string};

export async function publicInquiry(channel:PublicChannel,property:string|undefined,_state:InquiryState,form:FormData):Promise<InquiryState>{
  const secret=process.env.CRM_INTAKE_SECRET;
  const client=publicDatabase();
  if(!client||!secret||secret.length<32)return {message:"Talep kaydı şu anda kullanılamıyor."};
  if(!["contact","inquiry","viewing","consultation","owner"].includes(channel)||
    (["inquiry","viewing"].includes(channel)?!property||!/^[a-z0-9-]{1,64}$/.test(property):Boolean(property)))return {message:"Talep türü geçersiz."};
  const parsed = parseInquiryForm(form);
  if (parsed === "spam") return { message: "Talep gönderilemedi." };
  if (!parsed.success) return { message: "Adınızı, mesajınızı ve en az bir geçerli iletişim bilgisini kontrol edin." };
  const requestHeaders=await headers();
  const edgeAddress=requestHeaders.get("x-vercel-forwarded-for")?.split(",").at(-1)?.trim()||requestHeaders.get("x-real-ip")?.trim();
  const bucket=createHmac("sha256",secret).update("crm-rate\0"+(edgeAddress||parsed.data.email.toLowerCase()||parsed.data.phone)).digest("hex");
  const nonce=randomUUID();
  const payload=JSON.stringify({...parsed.data,channel,property,marketing:form.get("marketing")==="on",nonce,bucket,at:Math.floor(Date.now()/1000)});
  const signature=createHmac("sha256",secret).update(payload).digest("hex");
  const response=await client.rpc("crm_submit_public",{p_payload:payload,p_signature:signature});
  if(response.error||!response.data)return {message:"Talep kaydedilemedi. Aydınlatma metnini yenileyin veya bir süre sonra tekrar deneyin."};
  after(() => notifyLead(nonce, channel === "contact" ? parsed.data : undefined));
  return {ok:true,message:"Talebiniz kaydedildi. Ekibimiz iletişim bilgilerinizi kullanarak size ulaşabilir."};
}
