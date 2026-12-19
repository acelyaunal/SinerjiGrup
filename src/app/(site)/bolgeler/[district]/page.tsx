import { notFound, permanentRedirect, redirect } from "next/navigation";
import { cache } from "react";
import { DistrictGuide, isDistrictSlug } from "@/features/insights/district-guide";
import { districtResearch } from "@/features/insights/district-research";
import { districtNames } from "@/features/insights/model";
import { InsightDetail, insightMetadata } from "@/features/insights/pages";
import { insights } from "@/features/insights/repository";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ district: string }> };

const load = cache(async (district: string) => {
  if (district === "sinop-merkez") permanentRedirect("/bolgeler/merkez");
  if (district === "inceburun-hamsilos") {
    const [target] = await insights({ kind: "article", slug: district, limit: 1 });
    if (target) permanentRedirect("/rehber/inceburun-hamsilos");
    redirect("/bolgeler");
  }
  if (!isDistrictSlug(district)) notFound();
  const [guide] = await insights({ kind: "regional_guide", district, districtOnly: true, limit: 1 });
  return { district, guide };
});

export async function generateMetadata({ params }: Props) {
  const { district, guide } = await load((await params).district);
  if (guide) return insightMetadata(guide);

  const name = districtNames[district];
  return pageMetadata(`${name} ilçe rehberi`,
    `${districtResearch(district).intro} Tarihçeyi, gezi duraklarını ve güncel portföyü inceleyin.`,
    `/bolgeler/${district}`, { index: false });
}

export default async function Page({ params }: Props) {
  const { district, guide } = await load((await params).district);
  return guide ? <InsightDetail item={guide} districtGuide={district} /> : <DistrictGuide district={district} />;
}
