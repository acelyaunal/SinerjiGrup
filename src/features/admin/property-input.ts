import { z } from "zod";

export const propertyInput = z.object({
  title: z.string().trim().min(1).max(160),
  slug: z.string().trim().max(64).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  reference: z.string().trim().min(1).max(40),
  description: z.string().trim().min(1).max(12000),
  type_id: z.uuid(),
  district_id: z.uuid(),
  deal: z.enum(["Satılık", "Kiralık"]),
  price: z.coerce.number().finite().positive().max(999999999999),
  gross_area: z.coerce.number().finite().positive().max(9999999999),
});

export const csvFields = ["title","slug","reference","description","type_id","district_id","deal","price","gross_area"] as const;

export function draftIdentifiers(title: string, id: string) {
  const token = id.replaceAll("-", "").slice(0, 16);
  const base = title.toLocaleLowerCase("tr-TR").replaceAll("ı", "i")
    .normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    .slice(0, 47).replace(/-+$/g, "");
  return { slug: `${base || "ilan"}-${token}`, reference: `SG-${token.toUpperCase()}` };
}

export function parsePropertyCsv(text: string) {
  if (text.length > 150000) return { error: "CSV dosyası en fazla 150 KB olabilir." } as const;
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  let closed = false;
  const input = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') { field += '"'; i++; }
      else if (char === '"') { quoted = false; closed = true; }
      else field += char;
    } else if (char === "," || char === "\n" || char === "\r") {
      row.push(field); field = ""; closed = false;
      if (char !== ",") {
        if (char === "\r" && input[i + 1] === "\n") i++;
        if (row.some(Boolean)) rows.push(row);
        row = [];
      }
    } else if (char === '"' && !field && !closed) quoted = true;
    else {
      if (char === '"' || closed) return { error: "CSV tırnak işaretlerini kontrol edin." } as const;
      field += char;
    }
  }
  if (quoted) return { error: "CSV’de kapatılmamış tırnak var." } as const;
  if (field || row.length) rows.push([...row, field]);
  const [header, ...data] = rows;
  if (!header || header.join(",") !== csvFields.join(",") || data.length < 1 || data.length > 100) return { error: "CSV başlıkları eşleşmeli. Dosya 1–100 ilan içermelidir." } as const;
  const result: z.output<typeof propertyInput>[] = [];
  const slugs = new Set<string>();
  const references = new Set<string>();
  for (const [index, cells] of data.entries()) {
    const parsed = propertyInput.safeParse(Object.fromEntries(csvFields.map((key,i)=>[key,cells[i]])));
    if (cells.length !== csvFields.length || !parsed.success) return { error: `${index+2}. kayıt geçersiz.` } as const;
    if (slugs.has(parsed.data.slug) || references.has(parsed.data.reference)) return { error: `${index+2}. kayıtta yinelenen slug veya referans var.` } as const;
    slugs.add(parsed.data.slug);
    references.add(parsed.data.reference);
    result.push(parsed.data);
  }
  return { items: result } as const;
}

export function escapeCsv(value: unknown) {
  const text = String(value ?? "");
  const safe = /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(text) ? "'" + text : text;
  return `"${safe.replaceAll('"','""')}"`;
}
