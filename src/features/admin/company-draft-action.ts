"use server";

import { revalidatePath } from "next/cache";
import { companyDrafts } from "@/content/company/research";
import type { Json } from "@/lib/supabase/database.types";
import { authorizeStaff } from "@/lib/supabase/staff";
import { administrators } from "./access";
import type { ActionResult } from "./action-form";

export async function createCompanyDraft(_: ActionResult, form: FormData): Promise<ActionResult> {
  const session = await authorizeStaff(administrators);
  const key = form.get("template");
  if (session.status !== 200 || typeof key !== "string" || !Object.hasOwn(companyDrafts, key)) {
    return { message: "Yetkinizi kontrol edin ve bir çalışma dosyası seçin." };
  }
  const snapshot: Json = JSON.parse(JSON.stringify(companyDrafts[key as keyof typeof companyDrafts]));
  const { error } = await session.client.from("site_settings").insert({ key, value: snapshot });
  if (error?.code === "23505") return { message: "Bu dosya zaten var. Mevcut kaydı düzenleyebilirsiniz." };
  if (error) return { message: "Taslak kaydedilemedi." };
  revalidatePath("/admin/ayarlar");
  return { ok: true, message: "Özel taslak oluşturuldu." };
}
