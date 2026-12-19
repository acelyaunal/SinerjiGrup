import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { ContactIcon } from "@/components/layout/contact-icon";
import { PageHero } from "@/components/layout/page-hero";
import { PropertyIcon } from "@/components/ui/property-icon";
import { Heading, Text } from "@/components/ui/typography";
import { company, instagram } from "@/config/company";
import { companyPhones, displayCompanyPhone, publicCompanyContact } from "@/lib/company-contact";
import "./consultation.css";

const steps = [
  { icon: "chat", title: "Talebinizi iletin", text: "Bir mesaj hazırlayın veya doğrudan bize ulaşın." },
  { icon: "calendar", title: "Görüşmeyi planlayalım", text: "Size uygun zamanı birlikte belirleyelim." },
  { icon: "team", title: "Seçenekleri değerlendirelim", text: "İhtiyacınıza göre sonraki adımları konuşalım." },
] as const;

export async function ConsultationPage({ title, reference, children }: {
  title: string;
  reference?: string;
  children: ReactNode;
}) {
  const contact = await publicCompanyContact();
  const [phone] = companyPhones(contact?.phone);
  const email = contact?.email ?? company.email?.value;

  return <main id="main-content" tabIndex={-1} className="consultation-page">
    <PageHero image="architecture" className="consultation-hero">
      <Container className="consultation-hero-inner">
        <Heading as="h1" size="display">{title}</Heading>
        <div>
          <p className="consultation-headline">İhtiyacınıza özel, profesyonel destek</p>
          <Text>Gayrimenkul, finans ve yatırım konularında görüşmek için bizimle iletişime geçin.</Text>
        </div>
      </Container>
    </PageHero>

    <Container className="consultation-layout">
      <div className="consultation-overview">
        <section aria-labelledby="consultation-process">
          <Heading id="consultation-process">Nasıl ilerliyoruz?</Heading>
          <Text>Görüşmek istediğiniz konuyu kısaca paylaşın. İlk görüşmede önceliklerinizi ve değerlendirmek istediğiniz seçenekleri konuşalım.</Text>
          <ol className="consultation-steps">
            {steps.map(step => <li key={step.title}>
              <span className="consultation-icon"><PropertyIcon name={step.icon} /></span>
              <strong>{step.title}</strong>
              <p>{step.text}</p>
            </li>)}
          </ol>
        </section>

        <section className="consultation-contact" aria-labelledby="consultation-channels">
          <Heading id="consultation-channels" size="title">Diğer iletişim kanalları</Heading>
          <dl>
            {phone && <div>
              <dt><span className="consultation-icon"><ContactIcon name="phone" /></span>Telefon</dt>
              <dd><a href={`tel:${phone}`}>{displayCompanyPhone(phone)}</a></dd>
            </div>}
            {email && <div>
              <dt><span className="consultation-icon"><ContactIcon name="email" /></span>E-posta</dt>
              <dd><a href={`mailto:${email}`}>{email}</a></dd>
            </div>}
            <div>
              <dt><span className="consultation-icon"><ContactIcon name="instagram" /></span>Instagram</dt>
              <dd><a href={instagram}>@sinerjigrupsinop</a></dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="consultation-panel" aria-labelledby="consultation-form-title">
        <Heading id="consultation-form-title">Görüşme talep formu</Heading>
        {reference && <Text>{reference}</Text>}
        {children}
      </section>
    </Container>

    <div className="consultation-band">
      <Container>
        <ul>
          <li><PropertyIcon name="key" /><div><strong>Gizlilik</strong><p>Mesajınızda kimlik, tapu veya açık adres paylaşmayın.</p></div></li>
          <li><PropertyIcon name="calendar" /><div><strong>Görüşme planı</strong><p>Görüşme zamanını birlikte belirleyelim.</p></div></li>
          <li><PropertyIcon name="team" /><div><strong>Uzman destek</strong><p>Konunuzu ekibimizle değerlendirin.</p></div></li>
        </ul>
      </Container>
    </div>
  </main>;
}
