import { ButtonLink } from "@/components/ui/button";
import { Heading } from "@/components/ui/typography";
import { AdminTable, AdminTitle } from "./ui";
import { requireAdminSession } from "./session";

export const sourceLabels: Record<string, string> = {
  unspecified: "Belirtilmemiş", website: "Web sitesi", social: "Sosyal medya", referral: "Tavsiye", phone: "Telefon", office: "Ofis", other: "Diğer",
};
const date = new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Istanbul" });

export async function Dashboard({ report = false }: { report?: boolean }) {
  const { client, role } = await requireAdminSession();
  const title = report ? "Raporlar" : "Genel bakış";
  if (role === "content_editor") {
    const posts = await client.from("articles").select("title,status,updated_at").order("updated_at", { ascending: false }).limit(8);
    return <><AdminTitle title={title} /><Heading size="title">Son içerikler</Heading>
      {posts.error ? <p role="alert">İçerikler yüklenemedi.</p> : <AdminTable headers={["Başlık", "Durum", "Güncelleme"]} rows={(posts.data ?? []).map((row) => [row.title, row.status, date.format(new Date(row.updated_at))])} />}</>;
  }
  const admin = role === "admin" || role === "super_admin";
  const [active, pending, sold, rented, leads, appointments, recent, ...groupResults] = await Promise.all([
    client.from("properties").select("id", { count: "exact", head: true }).in("status", ["published", "reserved"]),
    client.from("properties").select("id", { count: "exact", head: true }).eq("status", "pending-verification"),
    client.from("properties").select("id", { count: "exact", head: true }).eq("status", "sold"),
    client.from("properties").select("id", { count: "exact", head: true }).eq("status", "rented"),
    client.from("leads").select("id", { count: "exact", head: true }).eq("state", "new"),
    client.from("appointments").select("starts_at,ends_at", {count:"exact"}).eq("state","scheduled").gte("starts_at", new Date().toISOString()).order("starts_at").limit(5),
    admin ? client.from("audit_logs").select("entity,operation,created_at").order("created_at",{ascending:false}).limit(8)
      : client.from("customer_activities").select("entity:kind,operation:kind,created_at").order("created_at",{ascending:false}).limit(8),
    ...["residential", "commercial", "land"].map((kind) => client.from("properties").select("id",{ count: "exact", head: true }).eq("kind",kind as "residential")),
    ...Object.keys(sourceLabels).map((source) => client.from("leads").select("id",{ count: "exact", head: true }).eq("source",source)),
  ]);
  return <><AdminTitle title={title}>{!report && <ButtonLink href="/admin/portfoyler/yeni">Yeni ilan</ButtonLink>}</AdminTitle>
    <div className="admin-grid">
      {[["Yayında ve rezerve", active],["Yayın incelemesi",pending],["Satılan",sold],["Kiralanan",rented],["Yeni talepler",leads],["Yaklaşan randevular",appointments]].map(([label, data]) =>
        <article className="admin-card admin-stat" key={label as string}><h2>{label as string}</h2><p>{typeof data !== "string" && (data as {count:number|null}).count !== null ? (data as {count:number}).count : "—"}</p></article>)}
    </div>
    <div className="admin-grid">
      <section className="admin-card"><Heading size="title">Portföy dağılımı</Heading><dl>
        {["Konut","Ticari","Arazi"].map((label,index)=><div key={label}><dt>{label}</dt><dd>{groupResults[index].count ?? "—"}</dd></div>)}
      </dl></section>
      <section className="admin-card"><Heading size="title">Talep kaynakları</Heading><dl>
        {Object.values(sourceLabels).map((label,index)=><div key={label}><dt>{label}</dt><dd>{groupResults[index+3].count ?? "—"}</dd></div>)}
      </dl></section>
    </div>
    {!report && <>
      <Heading size="title">Yaklaşan randevular</Heading>
      {appointments.error ? <p role="alert">Randevular yüklenemedi.</p> : <AdminTable headers={["Başlangıç","Bitiş"]} rows={(appointments.data ?? []).map(row=>[date.format(new Date(row.starts_at)),date.format(new Date(row.ends_at))])} />}
      <Heading size="title">Son işlemler</Heading>
      {recent.error ? <p role="alert">İşlemler yüklenemedi.</p> : <AdminTable headers={["Kayıt","İşlem","Zaman"]} rows={(recent.data ?? []).map(row=>[row.entity,row.operation,date.format(new Date(row.created_at))])} />}
    </>}
  </>;
}
