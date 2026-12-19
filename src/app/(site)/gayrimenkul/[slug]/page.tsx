import { notFound, permanentRedirect } from "next/navigation";
import { Discovery, discoveryMetadata } from "@/features/property/discovery";
import { propertyPath } from "@/features/property/model";
import { propertyRepository } from "@/features/property/repository";
import { collections, type Query } from "@/features/property/search";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Query> };

async function collectionFor({ params }: Props) {
  const { slug } = await params;
  const collection = collections.find((item) => item.slug === slug);
  if (collection) return collection;

  if (await propertyRepository.bySlug(slug)) permanentRedirect(propertyPath(slug));
  notFound();
}

export async function generateMetadata(props: Props) {
  return discoveryMetadata(await props.searchParams, await collectionFor(props));
}

export default async function PortfolioCollectionPage(props: Props) {
  const collection = await collectionFor(props);
  return <Discovery query={await props.searchParams} collection={collection} />;
}
