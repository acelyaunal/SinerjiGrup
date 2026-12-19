import "server-only";
import { cache } from "react";
import { z } from "zod";
import { connection } from "next/server";
import { publicDatabase } from "@/lib/supabase/public-client";
import { founderContent } from "./founder-content";
import { companyRoster } from "./roster";
import { founderSlug, profileSlug, teamProfile, type Profile } from "./model";

export const publishedTeam = cache(async () => {
  const client = publicDatabase();
  if (!client) return [];
  await connection();
  const { data } = await client.rpc("team_read");
  if (!Array.isArray(data)) return [];
  return data.flatMap(row => {
    const value = teamProfile.safeParse(row);
    return value.success ? [value.data] : [];
  }).sort((a,b) => (a.order ?? 999) - (b.order ?? 999) || a.name.localeCompare(b.name, "tr"));
});

export type DirectoryProfile = Pick<Profile, "slug" | "name" | "title"> & Partial<Profile>;

export const publicDirectory = cache(async (): Promise<DirectoryProfile[]> => {
  const approved = new Map((await publishedTeam()).map(profile => [profile.slug, profile]));
  return companyRoster.map(person => ({ ...(person.slug === founderSlug ? founderContent : undefined), ...approved.get(person.slug), ...person }));
});

export async function linkedAuthor(kind: string, slug: string) {
  const client = publicDatabase();
  if (!client) return undefined;
  const { data } = await client.rpc("team_author_path",{p_kind:kind,p_slug:slug});
  return (await publishedTeam()).find(profile => profile.slug === data);
}

const articleLink = z.object({ title: z.string().min(1), slug: profileSlug });

export async function authoredArticles(slug: string) {
  const client = publicDatabase();
  if (!client) return [];
  const { data } = await client.rpc("team_author_articles", { p_profile: slug });
  const articles = z.array(articleLink).safeParse(data);
  return articles.success ? articles.data : [];
}
