"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { company } from "@/config/company";
import { companyDrafts } from "@/content/company/research";
import { administrators, editors } from "@/features/admin/access";
import type { ActionResult } from "@/features/admin/action-form";
import { authorizeStaff } from "@/lib/supabase/staff";
import { founderSlug, teamEdition } from "./model";

export async function loadTeamDraft(_: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await authorizeStaff(editors);
  if (staff.status !== 200) return { message: "Erişim reddedildi." };
  const slug = String(form.get("profile") ?? "");
  const founder = companyDrafts.company_founder;
  const member = companyDrafts.company_team.find(item => item.id === slug && ["yilmaz-oz","oz-cetin"].includes(slug));
  if (!member && slug !== founderSlug) return { message: "Bir çalışma dosyası seçin." };
  const { error } = await staff.client.from("articles").insert({
    kind: "team", slug, title: member?.fullName ?? founder.fullName,
    body: member?.biography ?? (member ? "" : "Numan Ogün Öztürk, bankacılık sektöründe edindiği uzun yıllara dayanan deneyimi finans yönetimi, işletme yönetimi ve kurumsal danışmanlık alanlarındaki mesleki birikimiyle birleştiren Sinerji Group’un kurucusudur.\n\nYapı Kredi ve Türk Ekonomi Bankası bünyesinde şube yönetimi görevlerinde bulunan Öztürk, bankacılık kariyerinin ardından çeşitli şirketlerde finans yönetimi, koordinasyon ve danışmanlık alanlarında çalışmalarını sürdürmüştür.\n\n2024 yılında kurulan Sinerji Group ile mesleki deneyimini Sinop’un yerel gayrimenkul dinamikleriyle bir araya getirmektedir.\n\nBilgiye dayalı karar alma, şeffaf iletişim ve profesyonel hizmet yaklaşımı, şirketin kurumsal konumlandırmasının temelini oluşturmaktadır."),
    editorial: member ? { title: member.title, verification: "needs_confirmation", active: false } : {
      title: "Kurucu / Şirket Sahibi", verification: "needs_confirmation", active: false,
      linkedin: founder.linkedinUrl, timeline: founder.timeline.value.map(item => `${item.period} · ${item.description}`), education: [...founder.education.value],
    },
  });
  if (error) return { message: "Taslak kaydedilemedi. Aynı profil varsa mevcut kaydı düzenleyin." };
  revalidatePath("/admin/kadro");
  return { ok: true, message: "Özel taslak oluşturuldu." };
}

export async function updateTeamEdition(id: string, expected: string, _: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await authorizeStaff(editors);
  if (staff.status !== 200 || !z.uuid().safeParse(id).success) return { message: "Erişim reddedildi." };
  let parsed: unknown;
  try { parsed = JSON.parse(String(form.get("profile") ?? "")); } catch { return { message: "Geçerli profil JSON’u girin." }; }
  const edition = teamEdition.safeParse(parsed);
  if (!edition.success) return { message: edition.error.issues.map(issue => issue.path.join(".") || "Profil").join(", ") + " alanlarını kontrol edin." };
  const { data, error } = await staff.client.from("articles").update({ editorial: edition.data })
    .eq("id",id).eq("kind","team").eq("updated_at",expected).select("id").maybeSingle();
  if (error || !data) return { message: "Kaydedilemedi. Güncel sürümü ve erişiminizi kontrol edin." };
  revalidatePath(`/admin/kadro/${id}`);
  revalidatePath("/kurumsal","layout");
  return { ok: true, message: "Özel profil güncellendi." };
}

export async function decideTeamEdition(id: string, expected: string, operation: "publish" | "archive", _: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await authorizeStaff(administrators);
  if (staff.status !== 200 || !z.uuid().safeParse(id).success) return { message: "Erişim reddedildi." };
  const { data } = await staff.client.from("articles").select("slug,title,kind,body,editorial,updated_at").eq("id",id).maybeSingle();
  if (!data || data.kind !== "team" || data.updated_at !== expected) return { message: "Güncel kadro kaydını açın." };
  if (operation === "archive") {
    const result = await staff.client.rpc("publish_article",{ p_id:id, p_publish:false });
    if (result.error) return { message: "Arşivlenemedi." };
  } else {
    const edition = teamEdition.safeParse(data.editorial);
    if (!edition.success || data.body.trim().length < 40 || (data.slug === founderSlug && data.title !== company.history.founder)) return { message: "Profil alanları veya kurucu kimliği geçersiz." };
    const result = await staff.client.rpc("team_publish",{ p_id:id, p_expected:expected, p_reference:String(form.get("reference") ?? "") });
    if (result.error || !result.data) return { message: "Şirket onayını, etkinlik durumunu ve inceleme referansını kontrol edin." };
  }
  revalidatePath("/admin/kadro");
  revalidatePath(`/admin/kadro/${id}`);
  revalidatePath("/kurumsal","layout");
  revalidatePath("/");
  return { ok: true, message: operation === "publish" ? "Onaylı profil yayımlandı." : "Profil arşivlendi." };
}
