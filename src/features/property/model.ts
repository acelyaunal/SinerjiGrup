export const deals = ["Satılık", "Kiralık"] as const;
export const residentialCategories = ["Daire", "Müstakil ev", "Villa"] as const;
export const commercialCategories = ["Ticari gayrimenkul", "İşyeri", "Bina"] as const;
export const landCategories = ["Arsa", "Tarla"] as const;
export const categories = [...residentialCategories, ...landCategories, ...commercialCategories] as const;
export const districts = ["Merkez", "Ayancık", "Boyabat", "Dikmen", "Durağan", "Erfelek", "Gerze", "Saraydüzü", "Türkeli"] as const;
export const statuses = ["draft", "pending-verification", "published", "reserved", "sold", "rented", "archived"] as const;
export type PropertyStatus = typeof statuses[number];

export const heatingOptions = ["Doğalgaz", "Merkezi", "Isı pompası", "Klima", "Soba", "Yok"] as const;
export const zoningOptions = ["Konut", "Ticari", "Tarım", "İmarsız"] as const;
export const roomOptions = ["1+0", "1+1", "2+1", "3+1", "4+1", "5+1", "6+1", "7+1", "8+1"] as const;

export type PropertyImage = { src: string; alt: string; caption?: string };
type BaseProperty = {
  slug: string;
  reference: string;
  title: string;
  deal: typeof deals[number];
  status: PropertyStatus;
  origin: "verified" | "fixture" | "intake";
  district: string;
  neighborhood: string;
  price: number;
  description: string;
  grossArea?: number;
  images: readonly PropertyImage[];
  features: readonly string[];
  listedAt: string;
  featured?: boolean;
  floorPlan?: PropertyImage;
  video?: { src: string; captions?: string };
  showDistrictMap?: boolean;
  consultant?: { name: string; businessPhone?: string; businessWhatsApp?: string };
};

type Building = {
  netArea?: number;
  buildingAge?: number;
  floor?: number;
  heating?: typeof heatingOptions[number];
  furnished?: boolean;
};

export type Property = BaseProperty & (
  | ({ kind: "residential"; category: typeof residentialCategories[number]; rooms?: typeof roomOptions[number] } & Building)
  | ({ kind: "commercial"; category: typeof commercialCategories[number]; usage?: string; frontage?: number } & Building)
  | { kind: "land"; category: typeof landCategories[number]; zoning?: typeof zoningOptions[number]; roadAccess?: boolean; intakeSpecs?: readonly [string, string][] }
);

export const formatPrice = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });
export const numberFormat = new Intl.NumberFormat("tr-TR");
export const publicStatuses = { published: "Yayında", reserved: "Rezerve", sold: "Satıldı", rented: "Kiralandı" } as const;
export const propertyPath = (slug: string) => `/portfoy/${slug}`;
export const propertyLocation = (property: Property) => [property.neighborhood, property.district, "Sinop"].filter(Boolean).join(", ");

export function isDiscoverable(property: Property, allowFixtures: boolean) {
  return Object.hasOwn(publicStatuses, property.status) && (property.origin === "verified" || allowFixtures);
}

export function propertySpecs(property: Property): [string, string][] {
  const entries: [string, string][] = [["Kategori", property.category]];
  if (property.grossArea !== undefined) entries.push([property.kind === "land" ? "Alan" : "Brüt alan", `${numberFormat.format(property.grossArea)} m²`]);
  if (property.kind === "land") {
    if (property.zoning) entries.push(["İmar durumu", property.zoning]);
    if (property.roadAccess !== undefined) entries.push(["Yol erişimi", property.roadAccess ? "Var" : "Yok"]);
    if (property.origin === "intake" && property.intakeSpecs) entries.push(...property.intakeSpecs);
    return entries;
  }
  if (property.netArea !== undefined) entries.push(["Net alan", `${numberFormat.format(property.netArea)} m²`]);
  if (property.kind === "residential" && property.rooms) entries.push(["Oda sayısı", property.rooms]);
  if (property.kind === "commercial" && property.usage) entries.push(["Kullanım", property.usage]);
  if (property.kind === "commercial" && property.frontage !== undefined) entries.push(["Cephe", `${property.frontage} m`]);
  if (property.buildingAge !== undefined) entries.push(["Bina yaşı", `${property.buildingAge} yıl`]);
  if (property.floor !== undefined) entries.push(["Bulunduğu kat", property.floor === 0 ? "Zemin" : String(property.floor)]);
  if (property.heating) entries.push(["Isıtma", property.heating]);
  if (property.furnished !== undefined) entries.push(["Eşya durumu", property.furnished ? "Eşyalı" : "Eşyasız"]);
  return entries;
}
