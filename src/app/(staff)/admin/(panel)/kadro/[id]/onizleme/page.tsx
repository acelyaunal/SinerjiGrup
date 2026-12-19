import { notFound } from "next/navigation";
import { z } from "zod";
import { editors } from "@/features/admin/access";
import { requireAdminSession } from "@/features/admin/session";
import { founderSlug, teamEdition } from "@/features/team/model";
import { MemberProfile } from "@/features/team/profile-page";

export default async function PrivateTeamPreview({ params }: {params: Promise<{ id: string }>}) {
  const staff = await requireAdminSession(editors);
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { data } = await staff.client.from("articles").select("slug,title,body,updated_at,editorial").eq("id",id).eq("kind","team").maybeSingle();
  if (!data) notFound();
  const edition = teamEdition.safeParse(data.editorial);
  return <MemberProfile preview founder={data.slug === founderSlug} profile={{
    ...(edition.success ? edition.data : { title: "Unvan inceleme bekliyor" }),
    slug: data.slug, name: data.title, bio: data.body || "Biyografi henüz girilmedi.", updatedAt: data.updated_at,
  }} />;
}
