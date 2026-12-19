"use server";
import { createHmac } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { staffClient } from "@/lib/supabase/staff";

const credentials = z.object({ email: z.email().max(254), password: z.string().min(1).max(1024) });

export async function adminLogin(_previous: string, form: FormData) {
  const parsed = credentials.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return "E-posta ve parola alanlarını kontrol edin.";
  const client = await staffClient();
  const secret = process.env.ADMIN_LOGIN_RATE_SECRET;
  if (!client || !secret || secret.length < 32) return "Yönetim oturumu yapılandırılmadı.";
  const bucket = createHmac("sha256", secret).update(parsed.data.email.toLowerCase()).digest("hex");
  const { data: allowed } = await client.rpc("consume_admin_login", { p_bucket: bucket });
  if (!allowed) return "Şu anda oturum açılamıyor. Daha sonra tekrar deneyin.";
  const { error } = await client.auth.signInWithPassword(parsed.data);
  if (error) return "Oturum açılamadı. Bilgilerinizi kontrol edin.";
  const { data: role } = await client.rpc("current_staff_role");
  if (!role) {
    await client.auth.signOut({ scope: "local" });
    return "Oturum açılamadı. Bilgilerinizi kontrol edin.";
  }
  redirect("/admin");
}

export async function adminLogout() {
  const client = await staffClient();
  if (client) await client.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}
