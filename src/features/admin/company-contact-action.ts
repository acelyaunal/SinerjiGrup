"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authorizeStaff } from "@/lib/supabase/staff";
import { administrators } from "./access";
import type { ActionResult } from "./action-form";

const actions = z.enum(["draft", "review", "publish", "rollback", "withdraw"]);

export async function changeCompanyContact(action: string, id: string | undefined, _: ActionResult, form: FormData): Promise<ActionResult> {
  const staff = await authorizeStaff(administrators);
  const parsed = actions.safeParse(action);
  const phone = String(form.get("phone") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const reference = String(form.get("reference") ?? "").trim();
  if (staff.status !== 200 || !parsed.success ||
      (action !== "draft" && !z.uuid().safeParse(id).success) ||
      (action === "review" && (reference.length < 4 || reference.length > 240)) ||
      (action === "draft" && ((!phone && !email) || (!!phone && !/^\+[1-9]\d{7,14}$/.test(phone)) ||
        (!!email && !z.email().max(254).safeParse(email).success)))) {
    return { message: "Yetkinizi ve alanları kontrol edin." };
  }
  const { data, error } = await staff.client.rpc("company_contact_workflow", {
    p_action: parsed.data, p_id: id, p_phone: phone || undefined, p_email: email || undefined, p_reference: reference || undefined,
  });
  if (error || !data) return { message: "İşlem tamamlanamadı. Rolünüzü, sürümü ve ayrı inceleme hesabını kontrol edin." };
  revalidatePath("/admin/ayarlar");
  revalidatePath("/iletisim");
  return { ok: true, message: "İşlem kaydedildi." };
}
