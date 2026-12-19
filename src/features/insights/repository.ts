import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { publicDatabase } from "@/lib/supabase/public-client";
import { publicInsight,type Insight,type InsightKind } from "./model";

type Filter={kind?:InsightKind;slug?:string;district?:string;neighborhood?:string;districtOnly?:boolean;limit?:number;offset?:number};
export const readInsights=cache(async (kind?:InsightKind,slug?:string,district?:string,neighborhood?:string,districtOnly?:boolean,limit?:number,offset?:number)=>{
  const client=publicDatabase();
  if(!client)return [] as Insight[];
  await connection();
  const {data,error}=await client.rpc("insights_read",{p_kind:kind,p_slug:slug,p_district:district,p_neighborhood:neighborhood,p_district_only:districtOnly,p_limit:limit,p_offset:offset});
  if(error||!Array.isArray(data))throw new Error("Yayımlanmış içerik listesi alınamadı.");
  return data.flatMap(row=>{
    const parsed=publicInsight.safeParse(row);
    return parsed.success?[parsed.data]:[];
  });
});

export function insights(filter:Filter={}) {
  return readInsights(filter.kind,filter.slug,filter.district,filter.neighborhood,filter.districtOnly,filter.limit,filter.offset);
}
