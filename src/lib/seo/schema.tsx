import { company } from "@/config/company";
import { parseSiteUrl } from "@/lib/validation/site-url";

export function entityUrl(path: string) {
  const site = parseSiteUrl(process.env.SITE_URL);
  return site && new URL(path, site).href;
}

export function entityIds() {
  return { organization: entityUrl("/#organization"), website: entityUrl("/#website"), founder: entityUrl("/kurumsal/kurucumuz#person") };
}

export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  if (!Array.isArray(data)) data = [data];
  return <script type="application/ld+json">{JSON.stringify({ "@context": "https://schema.org", "@graph": data }).replace(/</g, "\\u003c")}</script>;
}

export function SiteEntities() {
  const url = entityUrl("/");
  if (!url) return null;
  const ids = entityIds();
  return <JsonLd data={[
    { "@id": ids.organization, "@type": company.officeAddress && company.telephone
      ? (company.businessSchemaType?.value ?? "LocalBusiness") : "Organization",
      name: company.brandName, url, founder: { "@id": ids.founder }, legalName: company.legalName?.value,
      address: company.officeAddress?.value, telephone: company.telephone?.value, email: company.email?.value,
      areaServed: company.serviceAreas?.value,
      hasMap: company.googleBusinessProfile?.value,
      description: company.professionalExperience?.value,
      sameAs: company.social.some(item => item.provenance === "verified")
        ? company.social.filter(item => item.provenance === "verified").map(item => item.href) : undefined },
    { "@id": ids.website, "@type": "WebSite", name: company.brandName, url, inLanguage: "tr", publisher: { "@id": ids.organization } },
  ]} />;
}

export function PageEntity({ path, name }: { path: string; name: string }) {
  const url = entityUrl(path);
  if (!url) return null;
  return <JsonLd data={{ "@type": "WebPage", "@id": url + "#webpage", url, name, inLanguage: "tr",
    isPartOf: { "@id": entityIds().website } }} />;
}
