import { insightMetadata,InsightDetail,regionBySlug } from "@/features/insights/pages";

type Props={params:Promise<{district:string;neighborhood:string}>};
export async function generateMetadata({params}:Props){
  const {district,neighborhood}=await params;
  const row=await regionBySlug(district,neighborhood);
  return insightMetadata(row);
}
export default async function Page({params}:Props){
  const {district,neighborhood}=await params;
  return <InsightDetail item={await regionBySlug(district,neighborhood)}/>;
}
