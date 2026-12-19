import { z } from "zod";

export const kinds=["article","regional_guide","market_report"] as const;
export type InsightKind=typeof kinds[number];
export const sectionLabels={
  overview:"Genel bakış",location:"Konum özellikleri",housing:"Konut profili",transport:"Ulaşım",
  daily:"Günlük yaşam",amenities:"Yerel olanaklar",considerations:"Gayrimenkul değerlendirmesi",
} as const;
export const basisLabels={
  asking:"İlan fiyatı",transactions:"Gerçekleşen satış fiyatı",index:"Fiyat endeksi",
} as const;

export const districtNames:Record<string,string>={
  merkez:"Sinop Merkez",gerze:"Gerze",boyabat:"Boyabat",ayancik:"Ayancık",turkeli:"Türkeli",
  erfelek:"Erfelek",dikmen:"Dikmen",duragan:"Durağan",sarayduzu:"Saraydüzü",
};
export const neighborhoodNames:Record<string,Record<string,string>>={merkez:{ada:"Ada Mahallesi",gelincik:"Gelincik Mahallesi",kefevi:"Kefevi Mahallesi"}};

const https=z.url().max(1000).refine((value)=>{
  const url=new URL(value);
  return url.protocol==="https:"&&!url.username&&!url.password;
});
const source=z.object({label:z.string().trim().min(3).max(160),href:https});
const number=z.number().finite().positive().max(100_000_000_000);
const size=z.number().int().positive().max(999_999_999);
export const photo=z.union([z.enum(["sinop-merkez","sinop-inceburun"]),z.object({
  url:https,alt:z.string().trim().min(12).max(250),credit:z.string().trim().min(3).max(160),
  source:https,license:https,width:z.number().int().min(320).max(6000),height:z.number().int().min(180).max(6000),
})]);
const market=z.object({
  basis:z.enum(["asking","transactions","index"]),
  period:z.string().trim().min(4).max(120), sampleSize:size.optional(),
  methodology:z.string().trim().min(40).max(6000), limitations:z.string().trim().min(35).max(4000),
  median:number.optional(),average:number.optional(),pricePerM2:number.optional(),
  breakdown:z.array(z.object({type:z.string().trim().min(2).max(80),count:size,median:number.optional()})).max(15).optional(),
  unit:z.enum(["TL","TL/m²","Endeks"]).optional(),
  series:z.array(z.object({period:z.string().trim().min(3).max(50),value:number})).max(24).optional(),
}).refine((data)=>{
  const trend=!!data.series?.length;
  return (data.basis==="index"?data.unit==="Endeks"&&trend&&!data.median&&!data.average&&!data.pricePerM2&&!data.breakdown?.some(row=>row.median):
      !!data.sampleSize&&(data.median||data.average||data.pricePerM2||trend)&&data.unit!=="Endeks") &&
    (!trend||Boolean(data.unit))&&new Set(data.series?.map(row=>row.period)).size===(data.series?.length??0)&&
    (!data.sampleSize||!data.breakdown||data.breakdown.reduce((sum,row)=>sum+row.count,0)<=data.sampleSize);
},{message:"Piyasa ölçü birimi, örneklem, dönem veya veri türü tutarsız."});

const section=z.object({key:z.string().regex(/^[a-z][a-z0-9-]{0,39}$/),heading:z.string().trim().min(3).max(160),body:z.string().trim().min(35).max(9000)});
export const detail=z.object({
  summary:z.string().trim().min(20).max(360),author:z.string().trim().min(3).max(120),
  authorProfile:z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  expertise:z.string().trim().min(8).max(280),expertiseEvidence:z.string().trim().min(4).max(240).optional(),
  sources:z.array(source).min(1).max(20),sections:z.array(section).min(2).max(20),
  photo:photo.optional(), commentary:z.string().trim().min(35).max(5000).optional(),
  faq:z.array(z.object({question:z.string().trim().min(8).max(220),answer:z.string().trim().min(25).max(2600)})).max(12).optional(),
  market:market.optional(),
}).refine(data=>new Set(data.sections.map(item=>item.key)).size===data.sections.length,{message:"Bölüm kimlikleri benzersiz olmalıdır."});

type Details=z.output<typeof detail>;
export function isComplete(kind:InsightKind,editorial:Details) {
  if(kind==="regional_guide")return Boolean(editorial.photo&&editorial.commentary&&editorial.faq?.length&&
     Object.keys(sectionLabels).every(key=>editorial.sections.some(section=>section.key===key)));
  if(kind==="market_report")return Boolean(editorial.market&&editorial.commentary);
  return true;
}

const when=z.string().refine(value=>!Number.isNaN(Date.parse(value)));
export const publicInsight=z.object({
  kind:z.enum(kinds),slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),title:z.string().min(3).max(160),
  published_at:when,updated_at:when,reviewed_at:when,
  district:z.string().nullable(),neighborhood:z.string().nullable(),neighborhood_name:z.string().nullish(),editorial:detail,
}).refine(row=>isComplete(row.kind,row.editorial)&&
  (row.kind!=="regional_guide"||Boolean(row.district&&Object.hasOwn(districtNames,row.district))));
export type Insight=z.output<typeof publicInsight>;

export function insightHref(item:Pick<Insight,"kind"|"slug"|"district"|"neighborhood">) {
  if(item.kind==="regional_guide")return `/bolgeler/${item.district}${item.neighborhood ? "/"+item.neighborhood : ""}`;
  return `${item.kind==="market_report"?"/piyasa-analizleri":"/rehber"}/${item.slug}`;
}
