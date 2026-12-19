"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { administrators,editors } from "@/features/admin/access";
import type { ActionResult } from "@/features/admin/action-form";
import { authorizeStaff } from "@/lib/supabase/staff";
import type { Json } from "@/lib/supabase/database.types";
import { drafts } from "./drafts";
import { detail,districtNames,isComplete,kinds } from "./model";

const uuid=z.uuid();
const fail=(message="İçerik güncellenemedi. Alanları ve yetkinizi kontrol edin."):ActionResult=>({message});
const success=(message:string):ActionResult=>({ok:true,message});
function refresh(id:string){
  revalidatePath(`/admin/editorial/${id}`);
  revalidatePath("/admin/icerikler");
  revalidatePath("/admin/bolgeler");
  revalidatePath("/admin/piyasa-raporlari");
  revalidatePath("/bilgi-merkezi");
  revalidatePath("/bolgeler","layout");
  revalidatePath("/piyasa-analizleri","layout");
  revalidatePath("/rehber","layout");
  revalidatePath("/");
}

export async function loadTemplate(kind:string,_:ActionResult,form:FormData){
  const session=await authorizeStaff(editors);
  if(session.status!==200)return fail();
  const template=drafts.find(item=>item.slug===form.get("template")&&item.kind===kind);
  if(!template)return fail("Bir çalışma dosyası seçin.");
  let district_id:string|undefined;
  if(template.district){
    const city=await session.client.from("cities").select("id").eq("slug","sinop").maybeSingle();
    if(!city.data)return fail("Resmî şehir kaydı bulunamadı.");
    const district=await session.client.from("districts").select("id").eq("city_id",city.data.id).eq("slug",template.district).maybeSingle();
    if(!district.data)return fail("Resmî ilçe kaydı bulunamadı.");
    district_id=district.data.id;
  }
  const result=await session.client.from("articles").insert({
    title:template.title,slug:template.slug,kind:template.kind,body:template.editorial.sections.map(item=>item.body).join("\n\n"),
    editorial:template.editorial,district_id,
  }).select("id").single();
  if(result.error?.code==="23505")return fail("Bu çalışma dosyası zaten bulunuyor. Listeden açabilirsiniz.");
  if(result.error||!result.data)return fail();
  refresh(result.data.id);
  redirect(`/admin/editorial/${result.data.id}`);
}

export async function saveEdition(id:string,expected:string,_:ActionResult,form:FormData){
  const session=await authorizeStaff(editors);
  if(session.status!==200||!uuid.safeParse(id).success||Number.isNaN(Date.parse(expected)))return fail();
  const raw=form.get("editorial");
  const district=form.get("district")||null,neighborhood=form.get("neighborhood")||null;
  if(typeof raw!=="string"||new TextEncoder().encode(raw).length>100000||
    (district!==null&&!uuid.safeParse(district).success)||(neighborhood!==null&&(!district||!uuid.safeParse(neighborhood).success)))return fail();
  let parsed:unknown;
  try{parsed=JSON.parse(raw);}catch{return fail("Geçerli bir JSON içerik dosyası girin.");}
  if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))return fail("Editoryal dosya bir JSON nesnesi olmalıdır.");
  const result=await session.client.from("articles").update({editorial:parsed as Json,district_id:district as string|null,neighborhood_id:neighborhood as string|null})
    .eq("id",id).eq("updated_at",expected).in("kind",kinds).select("id").maybeSingle();
  if(result.error||!result.data)return fail("İçerik kaydedilemedi. Bölge eşleşmesini, erişiminizi ve güncel sürümü kontrol edin.");
  refresh(id);
  return success("Editoryal dosya kaydedildi. Değişen içerik yeniden inceleme gerektirir.");
}

export async function publishEdition(id:string,expected:string,_:ActionResult,form:FormData){
  const session=await authorizeStaff(administrators);
  const reference=z.string().trim().min(4).max(240).safeParse(form.get("reference"));
  if(session.status!==200||!uuid.safeParse(id).success||!reference.success||Number.isNaN(Date.parse(expected)))return fail("İnceleme kaydını ve yetkinizi kontrol edin.");
  const result=await session.client.from("articles").select("kind,editorial,updated_at").eq("id",id).maybeSingle();
  const kind=kinds.find(item=>item===result.data?.kind);
  const content=detail.safeParse(result.data?.editorial);
  if(result.error||result.data?.updated_at!==expected||!kind||!content.success||!content.data.expertiseEvidence||
     !isComplete(kind,content.data))return fail("Kaynak, bölüm, yazar yetkinliği ve içerik türüne ait zorunlu alanları kontrol edin.");
  const approval=await session.client.rpc("insights_publish",{p_id:id,p_expected:expected,p_reference:reference.data});
  if(approval.error||!approval.data)return fail("Yayın denetimi geçilemedi. Bölge kapsamını, üst ilçe rehberini veya taslak sürümünü kontrol edin.");
  refresh(id);
  return success("İnceleme kaydıyla yayımlandı.");
}

export async function archiveEdition(id:string){
  const session=await authorizeStaff(administrators);
  if(session.status!==200||!uuid.safeParse(id).success)return fail();
  const result=await session.client.rpc("publish_article",{p_id:id,p_publish:false});
  if(result.error)return fail();
  refresh(id);
  return success("İçerik yayından kaldırıldı.");
}

export async function setCoverage(id:string,_:ActionResult,form:FormData){
  const session=await authorizeStaff(administrators);
  const district=uuid.safeParse(form.get("district"));
  const raw=form.get("neighborhood")||null;
  const neighborhood=raw?uuid.safeParse(raw):null;
  const reference=z.string().trim().min(4).max(240).safeParse(form.get("reference"));
  if(session.status!==200||!uuid.safeParse(id).success||!district.success||(neighborhood&&!neighborhood.success)||!reference.success)return fail();
  const city=await session.client.from("cities").select("id").eq("slug","sinop").maybeSingle();
  if(!city.data)return fail();
  const record=await session.client.from("districts").select("slug").eq("id",district.data).eq("city_id",city.data.id).maybeSingle();
  if(!record.data||!Object.hasOwn(districtNames,record.data.slug))return fail("Doğrulanmış bir Sinop ilçesi seçin.");
  const result=await session.client.rpc("insights_set_coverage",{
    p_district:district.data,p_neighborhood:neighborhood?.success?neighborhood.data:null,p_reference:reference.data,p_active:form.get("active")==="on",
  });
  if(result.error||!result.data)return fail("İlçe ve mahalle eşleşmesi veya faaliyet kaydı geçersiz.");
  refresh(id);
  return success("Faaliyet kapsamı güncellendi.");
}
