import Image from "next/image";
import { Heading, Text } from "@/components/ui/typography";
import { corporatePages } from "@/features/corporate/company-content";
import { CorporateReferencePage } from "@/features/corporate/values-and-credentials";
import { founderContent } from "@/features/team/founder-content";
import { pageMetadata } from "@/lib/seo/metadata";
import "@/features/corporate/overview.css";

export const metadata = pageMetadata("Kurumsal | Sinerji Group", "Sinerji Group’un Sinop’taki kuruluş hikâyesi, ekip bilgileri ve yetki belgeleri.", "/kurumsal");

export default function CorporateIndexPage() {
  return <CorporateReferencePage page={{
    slug: "", title: "Kurumsal", headline: "Sinerji Group’u tanıyın",
    intro: "Sinop’taki kuruluş hikâyemiz, ekibimiz ve çalışma ilkelerimiz.",
  }}>
    <section className="corporate-index-story" aria-labelledby="sinerji-hikaye">
      <div>
        <Heading id="sinerji-hikaye">Sinerji Group’un hikâyesi</Heading>
        <Text>{corporatePages[0].body}</Text>
      </div>
      <aside className="corporate-index-founder" aria-label="Kurucumuz">
        <Image src={founderContent.portrait} alt="" width={204} height={192} sizes="204px" />
        <div>
          <p>{founderContent.title}</p>
          <Heading size="title">{founderContent.name}</Heading>
        </div>
      </aside>
    </section>
  </CorporateReferencePage>;
}
