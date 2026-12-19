import { Discovery, discoveryMetadata } from "@/features/property/discovery";
import type { Query } from "@/features/property/search";

type Props = { searchParams: Promise<Query> };

export async function generateMetadata({ searchParams }: Props) {
  return discoveryMetadata(await searchParams);
}

export default async function PortfolioPage({ searchParams }: Props) {
  return <Discovery query={await searchParams} />;
}
