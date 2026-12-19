"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { seoPath } from "@/lib/seo/policy";
import { authorizeStaff } from "@/lib/supabase/staff";
import { administrators, sections } from "./access";
import type { ActionResult } from "./action-form";
import { immutableOnUpdate, insertDefaults, resources } from "./resources";

const fail = (message="İşlem tamamlanamadı. Alanları ve erişiminizi kontrol edin."):ActionResult=>({message});
const uuid = z.uuid();

export async function saveResource(slug:string,id:string|null,_state:ActionResult,form:FormData):Promise<ActionResult>{
  const section=sections.find(entry=>entry.slug===slug);
  const resource=resources[slug];
  if(!section||!resource?.fields||(id&&!uuid.safeParse(id).success))return fail();
  const session=await authorizeStaff(section.roles);
  if(session.status!==200)return fail("Bu işlem için yetkiniz yok.");
  const payload:Record<string,unknown>={...resource.fixed};

  for(const field of resource.fields){
    if(id&&immutableOnUpdate[slug]?.includes(field.name))continue;
    if(!id&&insertDefaults[slug]?.includes(field.name))continue;
    const raw=form.get(field.name);
    if(field.type==="boolean"){payload[field.name]=raw==="on";continue;}
    const text=typeof raw==="string"?raw.trim():"";
    if(!text&&!field.required){payload[field.name]=null;continue;}
    if(!text||text.length>(field.max??600)||field.values&&!Object.hasOwn(field.values,text))return fail(`${field.label} alanını kontrol edin.`);
    if(field.type==="uuid"&&!uuid.safeParse(text).success)return fail(`${field.label} bir UUID olmalıdır.`);
    if(field.type==="email"&&!z.email().safeParse(text).success)return fail("E-posta adresini kontrol edin.");
    if(field.type==="phone"&&!/^\+[1-9][0-9]{7,14}$/.test(text))return fail("Telefonu +90 ile başlayan uluslararası biçimde girin.");
    if(field.type==="slug"&&!(slug==="ayarlar"?/^[a-z][a-z0-9_]*$/:/^[a-z0-9]+(?:-[a-z0-9]+)*$/).test(text))return fail(`${field.label} biçimini kontrol edin.`);
    if(field.type==="datetime"){
      if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(text))return fail("Tarih ve saati kontrol edin.");
      const value=new Date(text+":00+03:00");
      if(Number.isNaN(value.valueOf()))return fail("Tarih ve saati kontrol edin.");
      payload[field.name]=value.toISOString();
    } else if(field.type==="json"){
      try {payload[field.name]=JSON.parse(text);}catch{return fail("Geçerli bir JSON değeri girin.");}
    } else payload[field.name]=text;
  }
  if(slug==="yonlendirmeler"&&(!seoPath.test(String(payload.source_path))||!seoPath.test(String(payload.destination_path))||payload.source_path==="/"||payload.source_path===payload.destination_path))return fail("Farklı ve küçük harfli iki site içi adres girin.");
  if(slug==="seo"&&Boolean(payload.property_id)===Boolean(payload.article_id))return fail("İlan veya içerik kimliğinden yalnızca birini girin.");
  if(slug==="randevular"&&String(payload.starts_at)>=String(payload.ends_at))return fail("Bitiş, başlangıçtan sonra olmalıdır.");
  if(slug==="musteriler"&&!id&&session.role==="consultant")payload.assigned_to=session.userId;
  const table=session.client.from(resource.table);
  let result;
  if(id){
    let query=table.update(payload as never).eq("id",id);
    for(const [key,value] of Object.entries(resource.fixed??{}))query=query.eq(key,value);
    if(slug==="icerikler")query=query.in("kind",["article","service","homepage","team"]);
    result=await query.select("id").maybeSingle();
  }else result=await table.insert(payload as never).select("id").single();
  if(result.error?.code==="23505")return fail("Bu anahtar veya slug zaten kullanılıyor.");
  if(result.error||!result.data)return fail();
  revalidatePath(`/admin/${slug}`);
  return {ok:true,message:"Kayıt kaydedildi."};
}

export async function assignCustomer(id:string,_state:ActionResult,form:FormData):Promise<ActionResult>{
  const session=await authorizeStaff(administrators);
  const staff=form.get("staff");
  if(session.status!==200||!uuid.safeParse(id).success||(staff!==""&&!uuid.safeParse(staff).success))return fail();
  if((await session.client.rpc("assign_customer",{p_id:id,p_staff:staff?String(staff):null})).error)return fail();
  revalidatePath("/admin/musteriler");
  return {ok:true,message:"Müşteri ataması güncellendi."};
}

export async function saveStaff(_state:ActionResult,form:FormData):Promise<ActionResult>{
  const session=await authorizeStaff(["super_admin"]);
  const input=z.object({p_user:uuid,p_name:z.string().trim().min(1).max(120),
    p_role:z.enum(["super_admin","admin","consultant","content_editor"]),p_active:z.boolean()}).safeParse({
      p_user:form.get("profile"),p_name:form.get("display_name"),p_role:form.get("role"),p_active:form.get("active")==="on",
    });
  if(session.status!==200||!input.success)return fail();
  const result=await session.client.rpc("set_staff_access",input.data);
  if(result.error)return fail("Yetki kaydedilemedi. Auth hesabını ve son aktif süper yönetici kuralını kontrol edin.");
  revalidatePath("/admin/kullanicilar");
  return {ok:true,message:"Personel yetkisi güncellendi."};
}
