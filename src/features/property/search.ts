import { z } from "zod";
import { categories, deals, districts, heatingOptions, roomOptions, zoningOptions, type Property } from "./model.ts";

const number = z.string().regex(/^\d{1,12}$/).transform(Number).optional();
const orders = ["yeni", "fiyat-artan", "fiyat-azalan", "alan-azalan"] as const;
export const sortOptions: Record<typeof orders[number], string> = {
  yeni: "En yeni", "fiyat-artan": "Fiyat artan", "fiyat-azalan": "Fiyat azalan", "alan-azalan": "Alan azalan",
};

const schema = z.object({
  islem: z.enum(deals).optional(),
  tur: z.enum([...categories, "Konut", "İş yeri"]).optional(),
  ilce: z.enum(districts).optional(),
  mahalle: z.string().max(80).optional(),
  min: number, max: number,
  brutMin: number, brutMax: number, netMin: number, netMax: number,
  oda: z.enum(roomOptions).optional(),
  yas: number,
  kat: z.string().regex(/^-?\d{1,3}$/).transform(Number).optional(),
  isitma: z.enum(heatingOptions).optional(),
  esya: z.enum(["esyalı", "esyasız"]).optional(),
  imar: z.enum(zoningOptions).optional(),
  sirala: z.enum(orders).default("yeni"),
  gorunum: z.enum(["izgara", "liste"]).default("izgara"),
  sayfa: z.string().regex(/^[1-9]\d{0,5}$/).transform(Number).optional(),
  secim: z.literal("favoriler").optional(),
  ilan: z.string().regex(/^[a-z0-9-]+(?:,[a-z0-9-]+)*$/).max(4000).optional(),
}).strict().refine(({ min, max, brutMin, brutMax, netMin, netMax, secim, ilan }) =>
  (!ilan || !!secim) &&
  (min === undefined || max === undefined || min <= max) &&
  (brutMin === undefined || brutMax === undefined || brutMin <= brutMax) &&
  (netMin === undefined || netMax === undefined || netMin <= netMax));

export type Criteria = z.infer<typeof schema>;
export type Query = Record<string, string | string[] | undefined>;
export type Collection = { slug: string; title: string; intro: string; deal?: Property["deal"]; kind?: Property["kind"] };

export const collections: readonly Collection[] = [
  { slug: "satilik", title: "Satılık gayrimenkuller", intro: "Sinop’ta satışa sunulan taşınmazları konum, alan ve bütçenize göre inceleyin.", deal: "Satılık" },
  { slug: "kiralik", title: "Kiralık gayrimenkuller", intro: "Sinop’ta kiralık taşınmazları kullanım ihtiyacınıza ve konum tercihlerinize göre inceleyin.", deal: "Kiralık" },
  { slug: "arsa-arazi", title: "Arsa ve arazi", intro: "Sinop’taki arsa ve tarlaları alan, konum ve imar bilgisine göre karşılaştırın.", kind: "land" },
  { slug: "ticari", title: "Ticari gayrimenkuller", intro: "İşyeri, bina ve ticari taşınmaz seçeneklerini keşfedin.", kind: "commercial" },
];

export function parseCriteria(query: Query) {
  return schema.safeParse(Object.fromEntries(
    Object.entries(query).map(([key, value]) => [key, typeof value === "string" ? value.trim() || undefined : value]),
  ));
}

function inRange(value: number | undefined, min?: number, max?: number) {
  return (min === undefined || (value !== undefined && value >= min)) &&
    (max === undefined || (value !== undefined && value <= max));
}

export function filterProperties(properties: readonly Property[], criteria: Criteria, collection?: Collection) {
  const neighborhood = criteria.mahalle?.toLocaleLowerCase("tr-TR");
  const selected = criteria.secim ? new Set(criteria.ilan?.split(",").slice(0, 60)) : null;
  const deal = collection?.deal ?? criteria.islem;
  const result = properties.filter((property) => {
    const building = property.kind === "land" ? undefined : property;
    return (!collection?.kind || property.kind === collection.kind) &&
      (!deal || property.deal === deal) &&
      (!criteria.tur || property.category === criteria.tur ||
        (criteria.tur === "Konut" && property.kind === "residential") ||
        (criteria.tur === "İş yeri" && property.category === "İşyeri")) &&
      (!criteria.ilce || property.district === criteria.ilce) &&
      (!neighborhood || property.neighborhood.toLocaleLowerCase("tr-TR").includes(neighborhood)) &&
      (!selected || selected.has(property.slug)) &&
      inRange(property.price, criteria.min, criteria.max) &&
      inRange(property.grossArea, criteria.brutMin, criteria.brutMax) &&
      inRange(building?.netArea, criteria.netMin, criteria.netMax) &&
      (!criteria.oda || (property.kind === "residential" && property.rooms === criteria.oda)) &&
      inRange(building?.buildingAge, undefined, criteria.yas) &&
      (criteria.kat === undefined || building?.floor === criteria.kat) &&
      (!criteria.isitma || building?.heating === criteria.isitma) &&
      (!criteria.esya || building?.furnished === (criteria.esya === "esyalı")) &&
      (!criteria.imar || (property.kind === "land" && property.zoning === criteria.imar));
  });
  return result.sort((a, b) => {
    if (criteria.sirala === "fiyat-artan") return a.price - b.price || a.slug.localeCompare(b.slug);
    if (criteria.sirala === "fiyat-azalan") return b.price - a.price || a.slug.localeCompare(b.slug);
    if (criteria.sirala === "alan-azalan") return (b.grossArea ?? 0) - (a.grossArea ?? 0) || a.slug.localeCompare(b.slug);
    return b.listedAt.localeCompare(a.listedAt) || a.slug.localeCompare(b.slug);
  });
}

export function listingHref(path: string, criteria: Criteria, change: Partial<Criteria> = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...criteria, ...change })) {
    if (value !== undefined && value !== "" && !(key === "sirala" && value === "yeni") &&
      !(key === "gorunum" && value === "izgara") && !(key === "sayfa" && value === 1)) params.set(key, String(value));
  }
  return params.size ? `${path}?${params}` : path;
}
