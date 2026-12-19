import { z } from "zod";
import { Heading } from "@/components/ui/typography";
import { FormField } from "@/components/ui/form-field";
import { ActionForm } from "./action-form";
import { administrators } from "./access";
import { changeCompanyContact } from "./company-contact-action";
import { requireAdminSession } from "./session";

const record = z.object({
  versions: z.array(z.object({ id: z.uuid(), phone: z.string().nullable(), email: z.string().nullable(),
    state: z.string(), created_by: z.uuid(), reviewed_by: z.uuid().nullable(), published_at: z.string().nullable() })),
  events: z.array(z.object({ id: z.number(), version_id: z.uuid(), action: z.string(), actor: z.uuid(), occurred_at: z.string() })),
});
const labels: Record<string, string> = { draft: "Taslak", reviewed: "İncelendi", published: "Yayında", superseded: "Geçmiş" };

export async function CompanyContactWorkflow() {
  const session = await requireAdminSession(administrators);
  const { data } = await session.client.rpc("company_contact_staff");
  const result = record.safeParse(data);
  return <section className="admin-card">
    <Heading size="title">Şirket iletişim yayını</Heading>
    <p>Onaylanacak genel telefon ve e-posta için sürüm oluşturun. Farklı hesapla şirket teyidi ve inceleme kaydı gerekir.</p>
    {!result.success ? <p role="status">Yayın kayıtları yüklenemedi.</p> : <>
      <ActionForm action={changeCompanyContact.bind(null, "draft", undefined)} submit="Yeni sürüm kaydet">
        <FormField id="public-company-phone" name="phone" label="Genel telefon (+90…)" type="tel" maxLength={16} />
        <FormField id="public-company-email" name="email" label="Genel e-posta" type="email" maxLength={254} />
      </ActionForm>
      {result.data.versions.map(item => <details key={item.id}>
        <summary>{labels[item.state]} · {item.phone || item.email}</summary>
        <p>Özel önizleme · Telefon {item.phone || "—"} · E-posta {item.email || "—"}</p>
        {item.state === "draft" && item.created_by !== session.userId &&
          <ActionForm action={changeCompanyContact.bind(null, "review", item.id)} submit="Şirket teyidini kaydet">
            <FormField id={`company-review-${item.id}`} name="reference" label="Şirket teyidi referansı" required minLength={4} maxLength={240} />
          </ActionForm>}
        {session.role === "super_admin" && item.state === "reviewed" && item.reviewed_by !== session.userId &&
          <ActionForm action={changeCompanyContact.bind(null, "publish", item.id)} submit="Yayımla" confirm="Bu iletişim sürümünü genel sitede yayımlamak istiyor musunuz?" />}
        {session.role === "super_admin" && item.state === "superseded" && item.published_at &&
          <ActionForm action={changeCompanyContact.bind(null, "rollback", item.id)} submit="Bu sürüme dön" confirm="Bu onaylı sürümü yeniden yayımlamak istiyor musunuz?" />}
        {session.role === "super_admin" && item.state === "published" &&
          <ActionForm action={changeCompanyContact.bind(null, "withdraw", item.id)} submit="Yayından kaldır" confirm="Genel iletişim sürümünü kaldırmak istiyor musunuz?" />}
      </details>)}
      <details><summary>Yayın işlemleri</summary><ul>{result.data.events.map(event =>
        <li key={event.id}>{event.occurred_at} · {event.action} · {event.version_id} · {event.actor}</li>)}</ul></details>
    </>}
  </section>;
}
