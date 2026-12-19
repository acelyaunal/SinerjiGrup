import { ButtonLink } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";
import { instagram } from "@/config/company";
import { ConsultationForm } from "@/features/home/consultation-form";
import { PublicInquiryForm } from "@/features/crm/public-form";
import { publicPolicy } from "@/features/crm/public-policy";
import { ConsultationPage } from "./consultation-page";
import { CorporatePage } from "./page-shell";

import { consultationTopics } from "./consultation-topics";

const requests = {
  portfolio: {
    title: "Portföy başvurusu", headline: "Mülkünüzü ve amacınızı anlatın",
    intro: "Gayrimenkulünüzün portföy için değerlendirilebilmesi hakkında bir görüşme mesajı hazırlayın.",
    guidance: "İlçe veya mahalleyi, gayrimenkul türünü ve satış ya da kiralama hedefinizi belirtin. İlk görüşmede tapu belgesi, kimlik bilgisi veya açık adres paylaşmayın.",
  },
} as const;

export async function RequestPage({ variant, listing }: { variant: "consultation" | keyof typeof requests; listing?: { reference: string; viewing: boolean; demo: boolean; slug?: string } }) {
  const policy = listing?.demo ? undefined : await publicPolicy();
  const channel = listing ? (listing.viewing ? "viewing" : "inquiry") : variant === "portfolio" ? "owner" : "consultation";
  if (variant === "consultation") {
    const title = listing?.viewing ? "Yerinde görme talebi" : listing ? "İlan hakkında bilgi talebi" : "Danışmanlık Talebi";
    const reference = listing && `${listing.demo ? "Demo ilan" : "İlan"} · Referans ${listing.reference}`;
    const topics = listing ? [listing.viewing ? "Yerinde görme" : "İlan hakkında bilgi"] : consultationTopics;
    return <ConsultationPage title={title} reference={reference}>
      {policy ? <>
        <Text>Görüşmek istediğiniz konuyu ve iletişim bilgilerinizi paylaşın.</Text>
        <PublicInquiryForm policy={policy} channel={channel} property={listing?.slug} />
      </> : <>
        <Text>{listing?.demo ? "Önizleme için bir örnek mesaj hazırlayın." : "Konunuzu seçin ve ihtiyacınızı yazın. Hazırladığınız taslağı Instagram’da paylaşabilirsiniz."}</Text>
        <ConsultationForm variant="consultation" listing={listing} topics={topics} descriptionLimit={500} />
      </>}
    </ConsultationPage>;
  }

  const request = requests[variant];
  return <CorporatePage title={request.title} headline={request.headline} intro={request.intro}>
    <div className="corporate-grid">
      <section className="corporate-section"><Heading size="title">Mesajınızda ne olmalı?</Heading>
        <Text>{request.guidance}</Text>
        {listing && <Text>{listing.demo ? "Demo ilan" : "İlan"} · Referans {listing.reference}</Text>}
        {!listing?.demo && <ButtonLink href={instagram} variant="text">Instagram’da iletişime geçin <span aria-hidden="true">↗</span></ButtonLink>}
        <ButtonLink href="/iletisim" variant="text">İletişim seçenekleri</ButtonLink>
      </section>
      <section className="corporate-panel"><Heading size="title">{policy ? "Talep formu" : "Mesaj taslağı"}</Heading>
        {policy ? <PublicInquiryForm policy={policy} channel={channel} property={listing?.slug} /> : <>
          <Text>{listing?.demo ? "Geliştirme önizlemesi. Bu form yalnızca örnek bir mesaj taslağı hazırlar." : "Taslağı hazırlayıp Instagram’da kendiniz paylaşabilirsiniz. Form bilgileri göndermez."}</Text>
          <ConsultationForm variant={variant} listing={listing} />
        </>}
      </section>
    </div>
  </CorporatePage>;
}
