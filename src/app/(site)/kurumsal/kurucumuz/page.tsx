import { pageMetadata } from "@/lib/seo/metadata";
import { company } from "@/config/company";
import { founderSlug, personPath } from "@/features/team/model";
import { MemberProfile } from "@/features/team/profile-page";
import { publicDirectory } from "@/features/team/repository";

const founder = async () => (await publicDirectory()).find(profile => profile.slug === founderSlug);
export async function generateMetadata() {
  const profile = await founder();
  return pageMetadata(profile?.seoTitle ?? company.history.founder,
    profile?.seoDescription ?? "Sinerji Group kurucusu ve Sinop’taki kuruluş duyurusu.", personPath(founderSlug),
    { image: profile?.portrait ? { url: profile.portrait, alt: profile.name } : undefined });
}
export default async function FounderPage() {
  return <MemberProfile founder profile={await founder()} />;
}
