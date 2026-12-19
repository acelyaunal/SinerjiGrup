import type { Property, PropertyImage } from "./model";

const concept: PropertyImage = { src: "/portfoy-demo", alt: "Taş ve ahşaptan üretilmiş temsili konut konsepti", caption: "Yapay zekâ ile üretilmiş konsept görsel." };
const coast: PropertyImage = { src: "/media/sinop-inceburun-960.webp", alt: "Sinop kıyısının havadan görünümü", caption: "Bölge görseli · Erturkercin / Wikimedia Commons · CC BY-SA 4.0." };
const city: PropertyImage = { src: "/media/sinop-merkez-960.webp", alt: "Sinop şehir merkezinin yarımadadan görünümü", caption: "Bölge görseli · Ertly / Wikimedia Commons · CC BY-SA 4.0." };

const common = {
  origin: "fixture",
  status: "published",
  description: "Bu örnek yalnızca geliştirme sırasında arama ve detay ekranlarını denemek için hazırlanmıştır. Ticari teklif veya gerçek konum bilgisi içermez.",
  features: ["Örnek özellik kaydı"],
  showDistrictMap: true,
} as const;

const residential: readonly (Property & { kind: "residential" })[] = [
  { ...common, slug: "demo-kiyi-dairesi", reference: "DEMO-101", title: "Kıyı dairesi", kind: "residential", category: "Daire", deal: "Satılık", district: "Merkez", neighborhood: "Ada", price: 5200000, grossArea: 126, netArea: 102, rooms: "3+1", floor: 2, buildingAge: 4, heating: "Doğalgaz", furnished: false, images: [concept, coast, city], listedAt: "2026-11-29", featured: true },
  { ...common, slug: "demo-bahceli-ev", reference: "DEMO-102", title: "Bahçeli müstakil ev", kind: "residential", category: "Müstakil ev", deal: "Satılık", district: "Gerze", neighborhood: "", price: 6800000, grossArea: 174, netArea: 151, rooms: "4+1", floor: 0, buildingAge: 8, heating: "Isı pompası", furnished: false, images: [concept, coast], listedAt: "2026-11-26", featured: true },
  { ...common, slug: "demo-sahil-villasi", reference: "DEMO-103", title: "Sahil villası", kind: "residential", category: "Villa", deal: "Kiralık", district: "Merkez", neighborhood: "Gelincik", price: 48000, grossArea: 228, netArea: 196, rooms: "5+1", floor: 0, buildingAge: 2, heating: "Isı pompası", furnished: true, images: [concept, coast], listedAt: "2026-11-25", status: "reserved" },
  { ...common, slug: "demo-merkez-daire", reference: "DEMO-104", title: "Merkezde kiralık daire", kind: "residential", category: "Daire", deal: "Kiralık", district: "Merkez", neighborhood: "Gelincik", price: 24500, grossArea: 95, netArea: 78, rooms: "2+1", floor: 3, buildingAge: 6, heating: "Merkezi", furnished: true, images: [city, concept], listedAt: "2026-11-22" },
];

export const fixtures: readonly Property[] = [
  ...residential,
  { ...common, slug: "demo-arsa", reference: "DEMO-201", title: "Merkezde arsa", kind: "land", category: "Arsa", deal: "Satılık", district: "Merkez", neighborhood: "", price: 3400000, grossArea: 540, zoning: "Konut", roadAccess: true, images: [coast, city], listedAt: "2026-11-23", featured: true },
  { ...common, slug: "demo-tarla", reference: "DEMO-202", title: "Tarım arazisi", kind: "land", category: "Tarla", deal: "Satılık", district: "Erfelek", neighborhood: "", price: 1950000, grossArea: 3250, zoning: "Tarım", roadAccess: false, images: [], listedAt: "2026-11-20" },
  { ...common, slug: "demo-isyeri", reference: "DEMO-301", title: "Merkezde işyeri", kind: "commercial", category: "İşyeri", deal: "Kiralık", district: "Merkez", neighborhood: "", price: 31000, grossArea: 120, netArea: 99, heating: "Klima", usage: "Perakende", frontage: 8, images: [city], listedAt: "2026-11-21" },
  { ...common, slug: "demo-ticari", reference: "DEMO-302", title: "Ticari kullanım alanı", kind: "commercial", category: "Ticari gayrimenkul", deal: "Satılık", district: "Boyabat", neighborhood: "", price: 5500000, grossArea: 210, usage: "Ofis", images: [], listedAt: "2026-11-17" },
  { ...common, slug: "demo-bina", reference: "DEMO-303", title: "Bağımsız ticari bina", kind: "commercial", category: "Bina", deal: "Satılık", district: "Ayancık", neighborhood: "", price: 12500000, grossArea: 410, usage: "Çok amaçlı", images: [], listedAt: "2026-11-14" },
  { ...residential[0], slug: "demo-gizli-kayit", reference: "DEMO-900", status: "pending-verification" },
];
