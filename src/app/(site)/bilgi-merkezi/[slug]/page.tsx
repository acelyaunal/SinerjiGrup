import { notFound,permanentRedirect,redirect } from "next/navigation";
import { insights } from "@/features/insights/repository";

const previous=new Map([
  ["konut-fiyat-endeksi","gayrimenkul-fiyatlarini-etkileyen-faktorler"],
  ["gayrimenkul-karsilastirma","sinopta-ev-alirken"],
  ["sinopta-mahalle-kesfi","sinop-mahalleleri-yasam-rehberi"],
]);
export default async function LegacyInsight({params}:{params:Promise<{slug:string}>}){
  const slug=previous.get((await params).slug);
  if(!slug)notFound();
  const [target]=await insights({kind:"article",slug,limit:1});
  if(target)permanentRedirect(`/rehber/${slug}`);
  redirect("/bilgi-merkezi");
}
