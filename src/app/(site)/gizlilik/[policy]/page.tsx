import { notFound } from "next/navigation";
import { SiteLink } from "@/components/ui/site-link";
import { privacyPages } from "@/config/privacy";
import { CorporatePage } from "@/features/corporate/page-shell";
import { Heading, Text } from "@/components/ui/typography";
import { publicPolicy } from "@/features/crm/public-policy";
import { pageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ policy: string }> };
function findPolicy(slug: string) {
  if (!Object.hasOwn(privacyPages, slug)) notFound();
  return privacyPages[slug];
}

export async function generateMetadata({ params }: Props) {
  const { policy } = await params;
  const page = findPolicy(policy);
  return pageMetadata(page.title, page.summary, `/gizlilik/${policy}`, { index: false });
}

export default async function PrivacyPage({ params }: Props) {
  const { policy } = await params;
  const page = findPolicy(policy);
  const formNotice = policy === "aydinlatma" ? await publicPolicy() : undefined;
  const approved = Boolean(formNotice || page.approved);

  return <CorporatePage title={page.title} intro={page.summary} path={`/gizlilik/${policy}`}
    draft={!approved} draftLabel="Şirket ve hukuk incelemesi bekliyor"
    ancestors={[{ href: "/site-bilgileri", label: "Site bilgileri" }]}>
    <div className="home-prose">
      {formNotice ? <><Text>Form metni sürümü {formNotice.version}</Text><Text>{formNotice.notice}</Text></>
        : page.approved ? <><Text>Sürüm {page.approved.version} · Onay tarihi {page.approved.approvedOn}</Text>
          {page.approved.paragraphs.map((paragraph, index) => <Text key={index}>{paragraph}</Text>)}</>
        : page.sections.map(section => <section className="home-prose" key={section.heading}>
          <Heading size="title">{section.heading}</Heading>
          <Text>{section.text}</Text>
        </section>)}
      <Text><a href={page.source.href}>{page.source.label}</a></Text>
      <Text>{policy === "basvuru"
        ? <SiteLink href="/iletisim">Şirket iletişim bilgileri</SiteLink>
        : <SiteLink href="/gizlilik/basvuru">Kişisel veri ve izin başvuruları</SiteLink>}</Text>
    </div>
  </CorporatePage>;
}
