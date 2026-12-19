import { z } from "zod";

export const founderSlug = "numan-ogun-ozturk";
export const teamPath = "/kurumsal/kadromuz";
export const personPath = (slug: string) => slug === founderSlug ? "/kurumsal/kurucumuz" : `${teamPath}/${slug}`;
export const profileSlug = z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const short = z.string().trim().min(2).max(160);
const list = z.array(short).max(16).nullish();
export const profileFields = z.object({
  title: short.max(120),
  specialties: list, education: list, timeline: list, certificates: list,
  message: z.string().trim().min(10).max(3000).nullish(),
  linkedin: z.url().refine(v => {
    const u = new URL(v);
    return u.origin === "https://www.linkedin.com" && u.pathname.startsWith("/in/") && !u.username && !u.password;
  }).nullish(),
  email: z.email().max(254).nullish(),
  portrait: z.string().regex(/^\/media\/team\/[a-z0-9-]+\.(avif|webp|jpe?g|png)$/).nullish(),
  order: z.number().int().min(0).max(999).nullish(),
  seoTitle: short.nullish(), seoDescription: z.string().trim().min(20).max(180).nullish(),
}).strict();
export const teamProfile = profileFields.extend({
  slug: profileSlug, name: short, bio: z.string().trim().min(40).max(8000), updatedAt: z.iso.datetime({ offset: true }),
});
export type Profile = z.infer<typeof teamProfile>;
export const teamEdition = profileFields.extend({
  verification: z.enum(["needs_confirmation","approved"]).default("needs_confirmation"),
  active: z.boolean().default(false),
});
