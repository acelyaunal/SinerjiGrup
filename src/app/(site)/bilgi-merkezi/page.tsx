import { hubMetadata, InsightHub, type HubQuery } from "@/features/insights/pages";

type Props = { searchParams: Promise<HubQuery> };
export async function generateMetadata({ searchParams }: Props) {
  return hubMetadata(0, await searchParams);
}
export default async function Page({ searchParams }: Props) {
  return InsightHub({ index: 0, query: await searchParams });
}
