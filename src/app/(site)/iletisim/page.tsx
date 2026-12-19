import { PageHero } from "@/components/layout/page-hero";
import { companyPhones, displayCompanyPhone, publicCompanyContact } from "@/lib/company-contact";
import { pageMetadata } from "@/lib/seo/metadata";
import { ButtonLink } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";
import { company } from "@/config/company";
import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { ContactIcon, type ContactIconName } from "@/components/layout/contact-icon";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PropertyIcon } from "@/components/ui/property-icon";
import { merkezPhoto } from "@/features/home/editorial";
import { EditorialPhoto, PhotoCredit } from "@/features/home/photography";
import "@/features/corporate/corporate.css";
import { PublicInquiryForm } from "@/features/crm/public-form";
import { ConsultationForm } from "@/features/home/consultation-form";
import { consultationTopics } from "@/features/corporate/consultation-topics";
import { publicPolicy } from "@/features/crm/public-policy";

export const metadata = pageMetadata("İletişim | Sinerji Group", "Sinerji Group ile iletişim seçenekleri, sosyal profil ve görüşme talep formu.", "/iletisim");


function ContactChannel({ icon, title, children }: { icon: ContactIconName; title: string; children: ReactNode }) {
  return <div className="contact-channel">
    <dt><span className="contact-channel-icon"><ContactIcon name={icon} /></span>{title}</dt>
    <dd>{children}</dd>
  </div>;
}

export default async function ContactPage() {
  const { email, officeAddress, hours, whatsapp, social, googleBusinessProfile, officePlaceId, serviceAreas } = company;
  const [policy, contact] = await Promise.all([publicPolicy(), publicCompanyContact()]);
  const phones = companyPhones(contact?.phone);
  const emailAddress = contact?.email ?? email?.value;
  const directions = officeAddress && "https://www.google.com/maps/dir/?" + new URLSearchParams({
    api: "1", destination: officeAddress.value,
    ...(officePlaceId ? { destination_place_id: officePlaceId.value } : {}),
  });

  return <main id="main-content" tabIndex={-1} className="corporate contact-page">
    <PageHero image="architecture" className="contact-hero">
      <Container>
        <Breadcrumbs ancestors={[{ href: "/", label: "Ana Sayfa" }]} current="İletişim" path="/iletisim" />
        <Heading as="h1" size="display">İletişim</Heading>
        <Text>Sinerji Group ile iletişime geçin. Sorularınız, iş birliği talepleriniz ve portföy başvurularınız için bize ulaşabilirsiniz.</Text>
      </Container>
    </PageHero>
    <Container className="contact-page-content">
      <div className="contact-page-grid">
        <section className="contact-channel-card" aria-labelledby="iletisim-kanallari">
          <Heading id="iletisim-kanallari">İletişim kanalları</Heading>
          <dl className="contact-channel-list">
            {phones.length > 0 && <ContactChannel icon="phone" title="Telefon">
              {phones.map(phone => <a key={phone} href={`tel:${phone}`}>{displayCompanyPhone(phone)}</a>)}
            </ContactChannel>}
            {emailAddress && <ContactChannel icon="email" title="E-posta"><a href={`mailto:${emailAddress}`}>{emailAddress}</a></ContactChannel>}
            {social.length > 0 && <ContactChannel icon="instagram" title="Sosyal medya">
              {social.map(({ href, label }) => <a key={href} href={href}>{label === "Instagram" ? "Instagram’da takip edin" : label} <span aria-hidden="true">↗</span></a>)}
            </ContactChannel>}
            <ContactChannel icon="location" title="Ofis">
              {officeAddress ? <><address>{officeAddress.value}</address><a href={directions}>Google Maps’te yol tarifi</a></> : "Sinop, Türkiye"}
              {googleBusinessProfile && <a href={googleBusinessProfile.value}>Doğrulanmış işletme profili</a>}
            </ContactChannel>
            {hours && <ContactChannel icon="location" title="Çalışma saatleri">{hours.value.map(line => <span key={line}>{line}</span>)}</ContactChannel>}
            {serviceAreas?.value.length ? <ContactChannel icon="location" title="Hizmet alanı">{serviceAreas.value.join(", ")}</ContactChannel> : null}
            {whatsapp && <ContactChannel icon="phone" title="WhatsApp"><a href={`https://wa.me/${whatsapp.value.replace(/\D/g, "")}`}>WhatsApp üzerinden yazın</a></ContactChannel>}
          </dl>
        </section>

        <section id="iletisim-formu" className="contact-message-panel corporate-panel" aria-labelledby="iletisim-formu-baslik">
          <div className="contact-message-image"><EditorialPhoto photo={merkezPhoto} sizes="(min-width: 48rem) 44vw, 100vw" /></div>
          <Heading id="iletisim-formu-baslik">{policy ? "Görüşme talebi" : "Görüşme mesajı hazırlayın"}</Heading>
          {policy ? <>
            <Text>Görüşmek istediğiniz konuyu ve iletişim bilgilerinizi paylaşın.</Text>
            <PublicInquiryForm policy={policy} channel="contact" />
          </> : <>
            <Text>Görüşme konunuzu seçip ihtiyacınızı yazın. Hazırladığınız mesaj taslağını Instagram üzerinden paylaşabilirsiniz.</Text>
            <ConsultationForm variant="consultation" topics={consultationTopics} />
          </>}
          <p className="contact-image-credit"><PhotoCredit photo={merkezPhoto} /></p>
        </section>
      </div>

      <section className="contact-portfolio-band" aria-labelledby="iletisim-portfoy">
        <PropertyIcon name="layers" />
        <div>
          <Heading id="iletisim-portfoy">Portföy talebinde bulunun</Heading>
          <Text>Satmayı veya kiraya vermeyi düşündüğünüz mülk için portföy başvurusu yapın.</Text>
        </div>
        <ButtonLink href="/portfoy-basvurusu" variant="outline">Mülkünüz için portföy başvurusu <span aria-hidden="true">↗</span></ButtonLink>
      </section>
    </Container>
  </main>;
}
