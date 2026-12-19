import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { FormField } from "@/components/ui/form-field";
import { Heading, Text } from "@/components/ui/typography";
import { ActionForm } from "@/features/admin/action-form";
import { editors } from "@/features/admin/access";
import { requireAdminSession } from "@/features/admin/session";
import { decideTeamEdition, updateTeamEdition } from "@/features/team/actions";

export default async function TeamEditor({ params }: { params: Promise<{ id: string }> }) {
  const staff = await requireAdminSession(editors);
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { data } = await staff.client.from("articles").select("id,slug,title,body,editorial,status,updated_at")
    .eq("id",id).eq("kind","team").maybeSingle();
  if (!data) notFound();
  const admin = staff.role === "admin" || staff.role === "super_admin";
  return <main id="main-content" className="admin-card">
    <Heading as="h1">{data.title}</Heading>
    <Text>Özel profil önizlemesi · {data.status}</Text>
    <Text>{data.body}</Text>
    <Link href={`/admin/kadro/${id}/onizleme`}>Tasarım önizlemesini aç</Link>
    <details><summary>Profil alanları</summary>
      <Text>title, specialties, education, timeline, certificates, message, linkedin, email, portrait, order, seoTitle, seoDescription, verification, active.</Text>
      <Text>Liste alanlarını metin dizisi olarak girin. Portre, kullanımı onaylanmış yerel /media/team dosyasına bağlanabilir.</Text>
    </details>
    <ActionForm action={updateTeamEdition.bind(null,id,data.updated_at)} submit="Özel profili kaydet">
      <FormField id="team-profile-json" name="profile" label="Profil JSON’u" multiline required defaultValue={JSON.stringify(data.editorial,null,2)} />
    </ActionForm>
    {admin && data.status === "draft" && <ActionForm action={decideTeamEdition.bind(null,id,data.updated_at,"publish")}
      submit="Şirket onayıyla yayımla" confirm="Bu profil ve iletişim alanları genel sitede görünecek.">
      <FormField id="team-review-reference" name="reference" label="Şirket onay referansı" minLength={4} maxLength={240} required />
    </ActionForm>}
    {admin && data.status === "published" && <ActionForm action={decideTeamEdition.bind(null,id,data.updated_at,"archive")}
      submit="Yayından kaldır" confirm="Profil arşivlenecek." />}
  </main>;
}
