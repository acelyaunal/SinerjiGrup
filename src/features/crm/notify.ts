import "server-only";
import { z } from "zod";
import { parseSiteUrl } from "@/lib/validation/site-url";

type ContactMessage = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

export async function notifyLead(nonce: string, contact?: ContactMessage) {
  const key = process.env.CRM_RESEND_API_KEY?.trim();
  const from = process.env.CRM_NOTIFICATION_FROM?.trim();
  const to = process.env.CRM_NOTIFICATION_TO?.trim();
  if (!key || !from || !to || !z.email().safeParse(to).success) return;

  const message = process.env.CRM_NOTIFICATION_INCLUDE_MESSAGE === "true" ? contact : undefined;

  try {
    const site = parseSiteUrl(process.env.SITE_URL);
    const adminLink = site ? new URL("/admin/talepler", site).href : undefined;
    const lines = message
      ? [
          `Ad: ${message.name}`,
          ...(message.email ? [`E-posta: ${message.email}`] : []),
          ...(message.phone ? [`Telefon: ${message.phone}`] : []),
          "",
          message.message,
        ]
      : ["Yeni bir talep alındı. Yönetim panelindeki talepler bölümünü kontrol edin."];
    if (adminLink) lines.push("", adminLink);

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(4500),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
        "Idempotency-Key": `crm-intake/${nonce}`,
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: message ? "Sinerji Group web sitesi · Yeni iletişim talebi" : "CRM’de yeni talep",
        text: lines.join("\n"),
        ...(message?.email ? { reply_to: message.email } : {}),
      }),
    });

    if (!response.ok) console.warn("CRM e-posta bildirimi kabul edilmedi", response.status);
  } catch {
    console.warn("CRM e-posta bildirimi gönderilemedi");
  }
}
