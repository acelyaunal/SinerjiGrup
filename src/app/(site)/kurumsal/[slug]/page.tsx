import { pageMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { corporatePages } from "@/features/corporate/company-content";
import { AboutPage } from "@/features/corporate/about-page";
import { CorporateCredentials, CorporateReferencePage, CorporateValues } from "@/features/corporate/values-and-credentials";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return corporatePages.filter(({ slug }) => slug !== "kurucumuz" && slug !== "kadromuz").map(({ slug }) => ({ slug }));
}

async function getPage({ params }: Props) {
  const { slug } = await params;
  const page = corporatePages.find((entry) => entry.slug === slug);
  if (!page) notFound();
  return page;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = await getPage(props);
  return pageMetadata(page.title, page.intro, `/kurumsal/${page.slug}`, { index: page.slug === "hakkimizda" || page.slug === "degerlerimiz" });
}

export default async function CompanyPage(props: Props) {
  const page = await getPage(props);
  if (page.slug === "hakkimizda") return <AboutPage story={page.body} />;

  if (page.slug === "degerlerimiz") return <CorporateReferencePage page={page}><CorporateValues /></CorporateReferencePage>;
  if (page.slug === "yetki-belgeleri") return <CorporateReferencePage page={page}><CorporateCredentials emptyMessage={page.body} /></CorporateReferencePage>;
  notFound();
}
