import { guideBySlug,insightMetadata,InsightDetail } from "@/features/insights/pages";

type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props){
  const row=await guideBySlug((await params).slug,"market_report");
  return insightMetadata(row);
}
export default async function Page({params}:Props){return <InsightDetail item={await guideBySlug((await params).slug,"market_report")}/>;}
