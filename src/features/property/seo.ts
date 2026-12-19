import type { Property } from "./model";

export function listingTitle(property: Pick<Property, "title" | "district">) {
  const title = property.title.trim();
  if (/\bsinop\b/iu.test(title.toLocaleLowerCase("tr-TR"))) return title;
  const location = title.includes(property.district) ? "Sinop" : `Sinop ${property.district}`;
  return `${title} · ${location}`;
}

export function listingSummary(description: string) {
  const text = description.trim().replace(/\s+/g, " ");
  if (text.length <= 160) return text;
  const excerpt = text.slice(0, 159);
  const end = excerpt.search(/[.!?](?=\s|$)[^.!?]*$/);
  if (end >= 80) return excerpt.slice(0, end + 1);
  const space = excerpt.lastIndexOf(" ");
  return excerpt.slice(0, space > 0 ? space : 159).trimEnd() + "…";
}
