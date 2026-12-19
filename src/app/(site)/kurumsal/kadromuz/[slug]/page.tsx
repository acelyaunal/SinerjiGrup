import { notFound, permanentRedirect } from "next/navigation";
import { founderSlug, personPath } from "@/features/team/model";
import { MemberProfile } from "@/features/team/profile-page";
import { publicDirectory, publishedTeam } from "@/features/team/repository";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ slug: string }> };
async function getProfile({ params }: Props) {
  const { slug } = await params;
  if (slug === founderSlug) permanentRedirect(personPath(slug));
  const profile = (await publicDirectory()).find(item => item.slug === slug) ?? (await publishedTeam()).find(item => item.slug === slug);
  if (!profile) notFound();
  return profile;
}
export async function generateMetadata(props: Props) {
  const item = await getProfile(props);
  return pageMetadata(item.seoTitle ?? item.name, item.seoDescription ?? `${item.name}, ${item.title} · Sinerji Group.`, personPath(item.slug),
    { index: Boolean(item.bio), image: item.portrait ? { url: item.portrait, alt: item.name } : undefined });
}
export default async function TeamMemberPage(props: Props) {
  return <MemberProfile profile={await getProfile(props)} />;
}
