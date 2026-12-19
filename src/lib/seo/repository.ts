import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { z } from "zod";
import { publicDatabase } from "@/lib/supabase/public-client";
import { seoPath } from "./policy";

const seoRow = z.object({ updatedAt: z.iso.datetime({ offset: true }), title: z.string().nullable(), description: z.string().nullable() });
const catalogRow = z.object({path: z.string().regex(seoPath), updated_at: z.iso.datetime({ offset: true }), deal: z.string().nullable(), kind: z.string() });
export type CatalogEntry = z.infer<typeof catalogRow>;

export const editorialSeo = cache(async (path: string) => {
  const database = publicDatabase();
  if (!database) return undefined;
  await connection();
  const { data } = await database.rpc("seo_page", { p_path: path });
  const result = seoRow.safeParse(data);
  return result.success ? result.data : undefined;
});

export const seoCatalog = cache(async () => {
  const database = publicDatabase();
  if (!database) return [];
  await connection();
  const entries: CatalogEntry[] = [];
  let after = "";
  for (;;) {
    const { data, error } = await database.rpc("seo_catalog_page", { p_after: after });
    if (error) throw new Error("SEO yayın listesi alınamadı.");
    const rows = z.array(catalogRow).parse(data);
    entries.push(...rows);
    if (rows.length < 1000) return entries;
    const cursor = rows.at(-1)!.path;
    if (cursor <= after) throw new Error("SEO yayın listesi sırası geçersiz.");
    after = cursor;
  }
});

export async function redirectTarget(path: string) {
  const database = publicDatabase();
  if (!database || !seoPath.test(path)) return undefined;
  const { data } = await database.rpc("seo_redirect", { p_path: path });
  return typeof data === "string" && data !== path && seoPath.test(data) ? data : undefined;
}

export async function isPublicSeoPath(path: string) {
  if (!/^\/(portfoy|rehber|piyasa-analizleri|bolgeler)\//.test(path)) return false;
  const database = publicDatabase();
  if (!database) return false;
  const { data } = await database.rpc("seo_page", { p_path: path });
  return seoRow.safeParse(data).success;
}
