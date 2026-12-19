import { z } from "zod";

const siteUrlSchema = z.url().transform((value) => new URL(value)).refine(
  (url) =>
    url.protocol === "https:" &&
    url.username === "" &&
    url.password === "" &&
    url.href === `${url.origin}/`,
);

export function parseSiteUrl(value: string | undefined): URL | undefined {
  if (!value?.trim()) return undefined;

  const result = siteUrlSchema.safeParse(value.trim());
  if (!result.success) {
    throw new Error("SITE_URL, HTTPS kullanan bir kök adres olmalıdır.");
  }

  return result.data;
}
