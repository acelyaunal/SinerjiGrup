"use server";
import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { authorizeStaff } from "@/lib/supabase/staff";
import { administrators, operators } from "./access";
import type { ActionResult } from "./action-form";
import { csvFields, draftIdentifiers, parsePropertyCsv, propertyInput } from "./property-input";

type Status = "draft" | "pending-verification" | "published" | "reserved" | "sold" | "rented" | "archived";
const validId = (id: unknown) => z.uuid().safeParse(id).success;
const error = (message = "İşlem tamamlanamadı. Erişiminizi ve kayıt alanlarını kontrol edin."): ActionResult => ({ message });
const saved = (message = "Değişiklikler kaydedildi."): ActionResult => ({ message, ok: true });

export async function saveProperty(id: string | null, _state: ActionResult, form: FormData) {
  const session = await authorizeStaff(operators);
  if (session.status !== 200) return error("Bu işlem için portföy erişimi gerekiyor.");
  if (id && !validId(id)) return error();
  const fields = Object.fromEntries(csvFields.map(key => [key, form.get(key)]));
  const generated = id ? {} : draftIdentifiers(String(fields.title ?? ""), randomUUID());
  const parsed = propertyInput.safeParse({ ...fields, ...generated });
  if (!parsed.success) {
    return error(id ? "İlan alanlarını kontrol edin. İlan bağlantısı küçük harf, sayı ve tire içermelidir." :
      "Başlık, açıklama, taşınmaz türü, ilçe, fiyat ve brüt alanı kontrol edin.");
  }
  const { client, role, userId } = session;
  const { data: type } = await client.from("property_types").select("kind").eq("id", parsed.data.type_id).maybeSingle();
  if (!type) return error("Geçerli bir taşınmaz türü seçin.");
  const existing = id ? await client.from("properties").select("kind,type_id,district_id").eq("id", id).maybeSingle() : null;
  if (id && !existing?.data) return error("Kayıt bulunamadı.");
  if (existing?.data && (existing.data.kind !== type.kind || existing.data.district_id !== parsed.data.district_id)) return error("Kayıtlı ilanın ana türü ve ilçesi korunur. Farklı bir taşınmaz için yeni taslak açın.");
  const row = { ...parsed.data, kind: type.kind, featured: form.get("featured") === "on" };
  const own = !id && role === "consultant" ? await client.from("consultants").select("id").eq("profile_id",userId).maybeSingle() : null;
  if (!id && role === "consultant" && !own?.data) return error("Danışman profilinizle eşleşen kayıt bulunamadı.");
  const result = id ? await client.from("properties").update(row).eq("id",id).select("id").maybeSingle()
    : await client.from("properties").insert({ ...row, consultant_id: own?.data?.id }).select("id").single();
  if (result.error?.code === "23505") return error("Referans veya slug zaten kullanılıyor.");
  if (result.error || !result.data) return error();
  revalidatePath("/admin/portfoyler");
  if (!id) redirect(`/admin/portfoyler/${result.data.id}#fotograflar`);
  revalidatePath(`/admin/portfoyler/${id}`);
  return saved();
}

export async function changePropertyStatus(id: string, next: Status) {
  const session = await authorizeStaff(next === "pending-verification" ? operators : administrators);
  if (session.status !== 200 || !validId(id)) return error();
  if (next === "published") return error("Resmî EİDS doğrulaması tamamlanmadığı için yayın kapalı.");
  const result = await session.client.rpc("transition_property", { p_id: id, p_next: next });
  if (result.error) return error("Bu durum geçişine izin verilmiyor.");
  revalidatePath("/admin/portfoyler");
  revalidatePath(`/admin/portfoyler/${id}`);
  return saved("İlan durumu güncellendi.");
}

export async function assignConsultant(id: string, _state: ActionResult, form: FormData) {
  const session = await authorizeStaff(administrators);
  const consultant = form.get("consultant");
  if (session.status !== 200 || !validId(id) || (consultant !== "" && !validId(consultant))) return error();
  const result = await session.client.rpc("assign_property",{p_id:id,p_consultant:consultant ? String(consultant) : null});
  if (result.error) return error();
  revalidatePath(`/admin/portfoyler/${id}`);
  return saved("Danışman ataması güncellendi.");
}

export async function reorderImage(id: string, imageId: string, direction: number) {
  const session = await authorizeStaff(operators);
  if (session.status !== 200 || !validId(id) || !validId(imageId) || ![-1,1].includes(direction)) return error();
  const image=await session.client.from("property_images").select("id").eq("id",imageId).eq("property_id",id).maybeSingle();
  if (!image.data || image.error) return error();
  if ((await session.client.rpc("move_property_image",{p_id:imageId,p_direction:direction})).error) return error();
  revalidatePath(`/admin/portfoyler/${id}`);
  return saved("Görsel sırası güncellendi.");
}

export async function uploadAuthorization(id: string, _state: ActionResult, form: FormData) {
  const session = await authorizeStaff(administrators);
  if (session.status !== 200 || !validId(id)) return error();
  const file = form.get("document");
  if (!(file instanceof File) || file.size < 8 || file.size > 3_000_000 || file.type !== "application/pdf") return error("3 MB’ı aşmayan bir PDF seçin.");
  const bytes = await file.arrayBuffer();
  if (new TextDecoder().decode(bytes.slice(0,5)) !== "%PDF-") return error("Dosya geçerli bir PDF başlığı içermiyor.");
  const path = `${id}/${randomUUID()}.pdf`;
  const storage = session.client.storage.from("property-private");
  const upload = await storage.upload(path, bytes, {contentType:"application/pdf",upsert:false});
  if (upload.error) return error("Belge özel depoya yüklenemedi.");
  const document = await session.client.from("property_documents").insert({property_id:id,object_key:path,kind:"authorization"}).select("id").single();
  if (document.error) {
    if (document.error.code && /^2[23]|^42501$/.test(document.error.code)) await storage.remove([path]);
    return error("Belge kaydı tamamlanamadı.");
  }
  revalidatePath(`/admin/portfoyler/${id}`);
  return saved("Belge özel depoya kaydedildi. Resmî doğrulama bekliyor.");
}

function signature(userId: string, csv: string) {
  const secret = process.env.ADMIN_LOGIN_RATE_SECRET;
  return secret && secret.length >= 32 ? createHmac("sha256",secret).update("csv\0"+userId+"\0"+csv).digest("hex") : undefined;
}

export async function importProperties(_state: ActionResult, form: FormData): Promise<ActionResult> {
  const session = await authorizeStaff(administrators);
  const raw = form.get("csv");
  if (session.status !== 200 || typeof raw !== "string") return error();
  const parsed = parsePropertyCsv(raw);
  if ("error" in parsed) return error(parsed.error);
  const token = signature(session.userId, raw);
  if (!token) return error("İçe aktarma yapılandırılmadı.");
  const {client} = session;
  const [types, districts, slugs, refs] = await Promise.all([
    client.from("property_types").select("id,kind").in("id",parsed.items.map(row=>row.type_id)),
    client.from("districts").select("id").in("id",parsed.items.map(row=>row.district_id)),
    client.from("properties").select("id").in("slug",parsed.items.map(row=>row.slug)).limit(1),
    client.from("properties").select("id").in("reference",parsed.items.map(row=>row.reference)).limit(1),
  ]);
  if ([types,districts,slugs,refs].some(result=>result.error)) return error();
  if (slugs.data?.length || refs.data?.length) return error("Portföyde aynı slug veya referans var.");
  const accepted = parsed.items.flatMap(row=>{
    const type = types.data?.find(entry=>entry.id===row.type_id);
    return type && districts.data?.some(entry=>entry.id===row.district_id) ? [{...row,kind:type.kind}] : [];
  });
  if (accepted.length !== parsed.items.length) return error("CSV içinde bilinmeyen tür veya ilçe kimliği var.");
  const approved = form.get("confirm_token");
  if (typeof approved !== "string" || !/^[0-9a-f]{64}$/.test(approved) || !timingSafeEqual(Buffer.from(approved),Buffer.from(token))) {
    return { message: "Önizleme hazır. Kaydetmeden önce satırları kontrol edin.", rows: accepted.map(row=>[row.title,row.reference,row.slug,String(row.price)]),token };
  }
  const result = await client.from("properties").insert(accepted);
  if (result.error) return error("İçe aktarma geri alındı. Yinelenen veya geçersiz kayıtları kontrol edin.");
  revalidatePath("/admin/portfoyler");
  return saved(`${accepted.length} ilan taslak olarak eklendi.`);
}
