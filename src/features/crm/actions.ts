"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authorizeStaff } from "@/lib/supabase/staff";
import { administrators, operators } from "@/features/admin/access";
import type { ActionResult } from "@/features/admin/action-form";
import { customerTypes,istanbulDate,leadKinds,stages } from "./model";

const uuid=z.uuid();
const ok=(message:string):ActionResult=>({ok:true,message});
const invalid=(message="Kayıt güncellenemedi. Alanları ve yetkinizi kontrol edin."):ActionResult=>({message});
const string=(form:FormData,key:string)=>typeof form.get(key)==="string"?String(form.get(key)).trim():"";

export async function moveLead(id:string,_:ActionResult,form:FormData){
  const session=await authorizeStaff(operators);
  const stage=stages.find(([stage])=>stage===form.get("stage"))?.[0];
  if(session.status!==200||!uuid.safeParse(id).success||!stage)return invalid();
  const result=await session.client.rpc("crm_move_lead",{p_id:id,p_stage:stage});
  if(result.error||!result.data)return invalid();
  revalidatePath("/admin/talepler");
  revalidatePath("/admin/musteriler","layout");
  return ok("Talep aşaması güncellendi.");
}

export async function assignCrm(customerId:string,_:ActionResult,form:FormData){
  const session=await authorizeStaff(administrators);
  const staff=string(form,"staff");
  if(session.status!==200||!uuid.safeParse(customerId).success||(staff&&!uuid.safeParse(staff).success))return invalid();
  const result=await session.client.rpc("assign_customer",{p_id:customerId,p_staff:staff||null});
  if(result.error)return invalid();
  revalidatePath("/admin/talepler");
  revalidatePath(`/admin/musteriler/${customerId}`);
  return ok("Danışman ataması güncellendi.");
}

export async function verifyReferral(_:ActionResult,form:FormData){
  const session=await authorizeStaff(administrators);
  const label=string(form,"label"), evidence=string(form,"evidence");
  if(session.status!==200||!label||label.length>120||!evidence||evidence.length>160)return invalid();
  const result=await session.client.rpc("crm_verify_referral",{p_label:label,p_evidence:evidence});
  if(result.error||!result.data)return invalid("Kaynak kaydedilemedi. Aynı ad daha önce kullanılmış olabilir.");
  revalidatePath("/admin/talepler");
  return ok("Yönlendirme kaynağı kaydedildi.");
}

export async function saveCustomerNeeds(id:string,_:ActionResult,form:FormData){
  const session=await authorizeStaff(operators);
  const type=string(form,"customer_type"), location=string(form,"location");
  const min=string(form,"budget_min"), max=string(form,"budget_max");
  const money=z.coerce.number().finite().nonnegative().max(999999999999);
  const lo=min ? money.safeParse(min):undefined, hi=max ? money.safeParse(max):undefined;
  if(session.status!==200||!uuid.safeParse(id).success||(type&&!Object.hasOwn(customerTypes,type))||location.length>150||
    (lo&&!lo.success)||(hi&&!hi.success)||(lo?.success&&hi?.success&&lo.data>hi.data))return invalid("Müşteri türü, konum ve bütçe aralığını kontrol edin.");
  const result=await session.client.from("customers").update({
    customer_type:type||null,preferred_location:location||null,budget_min:lo?.success?lo.data:null,budget_max:hi?.success?hi.data:null,
  }).eq("id",id).select("id").maybeSingle();
  if(result.error||!result.data)return invalid();
  revalidatePath(`/admin/musteriler/${id}`);
  return ok("Müşteri tercihleri kaydedildi.");
}

export async function addActivity(id:string,_:ActionResult,form:FormData){
  const session=await authorizeStaff(operators);
  const kind=z.enum(["note","call","email","meeting"]).safeParse(form.get("kind"));
  const body=string(form,"body");
  if(session.status!==200||!uuid.safeParse(id).success||!kind.success||!body||body.length>4000)return invalid();
  const result=await session.client.from("customer_activities").insert({customer_id:id,kind:kind.data,body});
  if(result.error)return invalid();
  revalidatePath(`/admin/musteriler/${id}`);
  return ok("Faaliyet zaman çizelgesine eklendi.");
}

export async function addFollowup(id:string,_:ActionResult,form:FormData){
  const session=await authorizeStaff(operators);
  const due=istanbulDate(form.get("due")), label=string(form,"label");
  if(session.status!==200||!uuid.safeParse(id).success||!due||!label||label.length>200)return invalid();
  const result=await session.client.rpc("crm_followup",{p_customer:id,p_label:label,p_due:due});
  if(result.error||!result.data)return invalid();
  revalidatePath(`/admin/musteriler/${id}`);
  return ok("Takip görevi oluşturuldu.");
}

export async function finishFollowup(id:string,task:string){
  const session=await authorizeStaff(operators);
  if(session.status!==200||!uuid.safeParse(id).success||!uuid.safeParse(task).success)return invalid();
  const result=await session.client.rpc("crm_finish_followup",{p_id:task});
  if(result.error||!result.data)return invalid();
  revalidatePath(`/admin/musteriler/${id}`);
  return ok("Takip görevi tamamlandı.");
}

export async function schedule(id:string,lead:string,_:ActionResult,form:FormData){
  const session=await authorizeStaff(operators);
  const start=istanbulDate(form.get("start")),end=istanbulDate(form.get("end"));
  if(session.status!==200||!uuid.safeParse(id).success||!uuid.safeParse(lead).success||!start||!end||end<=start)return invalid("Randevu tarih aralığını kontrol edin.");
  const result=await session.client.rpc("crm_schedule",{p_lead:lead,p_start:start,p_end:end});
  if(result.error||!result.data)return invalid("Bu talep için randevu oluşturulamadı.");
  revalidatePath(`/admin/musteriler/${id}`);
  revalidatePath("/admin/randevular");
  revalidatePath("/admin/talepler");
  return ok("Randevu planlandı.");
}

export async function addManualLead(id:string,_:ActionResult,form:FormData){
  const session=await authorizeStaff(operators);
  const kind=z.enum(["consultation","service","property_owner","viewing","property_information"]).safeParse(form.get("kind"));
  const property=string(form,"property"),referral=string(form,"referral"),message=string(form,"message");
  if(session.status!==200||!uuid.safeParse(id).success||!kind.success||!Object.hasOwn(leadKinds,kind.data)||
    (property&&!uuid.safeParse(property).success)||(referral&&!uuid.safeParse(referral).success)||message.length>4000)return invalid();
  const result=await session.client.rpc("crm_add_lead",{
    p_customer:id,p_kind:kind.data,p_message:message||undefined,p_property:property||undefined,p_referral:referral||undefined,
  });
  if(result.error||!result.data)return invalid();
  revalidatePath(`/admin/musteriler/${id}`);revalidatePath("/admin/talepler");
  return ok("Talep kaydedildi.");
}

export async function retention(id:string,_:ActionResult,form:FormData){
  const session=await authorizeStaff(administrators);
  const due=string(form,"retention_due");
  if(session.status!==200||!uuid.safeParse(id).success||(due&&!z.iso.date().safeParse(due).success))return invalid();
  const result=await session.client.rpc("crm_set_retention",{p_id:id,p_due:due||null,p_hold:form.get("legal_hold")==="on"});
  if(result.error||!result.data)return invalid();
  revalidatePath(`/admin/musteriler/${id}`);
  return ok("Saklama kaydı güncellendi.");
}

export async function erase(id:string){
  const session=await authorizeStaff(["super_admin"]);
  if(session.status!==200||!uuid.safeParse(id).success)return invalid();
  const result=await session.client.rpc("crm_erase_customer",{p_id:id});
  if(result.error||!result.data)return invalid("Saklama tarihi ve hukuki bekletme koşullarını kontrol edin.");
  revalidatePath("/admin/musteriler");
  revalidatePath("/admin/talepler");
  return ok("Müşteri ve ilişkili CRM verileri silindi.");
}

type SearchState = {message?:string;items?:{id:string;name:string}[]};

export async function searchCustomers(_: SearchState,form:FormData): Promise<SearchState> {
  const session=await authorizeStaff(operators);
  const term=string(form,"term").slice(0,80).replace(/[%_\\]/g,"");
  if(session.status!==200||term.length<2)return {message:"En az iki karakter girin."};
  const phoneTerm=term.replace(/[ ().-]/g,"");
  const [names,emails,phones]=await Promise.all([
    session.client.from("customers").select("id,name").ilike("name",`%${term}%`).limit(15),
    session.client.from("customers").select("id,name").ilike("email",`%${term}%`).limit(15),
    /^\+?\d{2,}$/.test(phoneTerm)?session.client.from("customers").select("id,name").ilike("phone",`%${phoneTerm}%`).limit(15):undefined,
  ]);
  if(names.error||emails.error||phones?.error)return {message:"Arama tamamlanamadı."};
  const items=[...new Map([...(names.data??[]),...(emails.data??[]),...(phones?.data??[])].map(row=>[row.id,row])).values()].slice(0,18);
  return {message:items.length?`${items.length} eşleşme`:"Eşleşen müşteri bulunamadı.",items};
}

export async function withdrawMarketing(id:string){
  const session=await authorizeStaff(operators);
  if(session.status!==200||!uuid.safeParse(id).success)return invalid();
  const result=await session.client.rpc("crm_withdraw_marketing",{p_id:id});
  if(result.error||!result.data)return invalid("Geri çekilecek açık pazarlama seçimi bulunamadı.");
  revalidatePath(`/admin/musteriler/${id}`);
  return ok("Pazarlama tercihi geri çekildi.");
}
