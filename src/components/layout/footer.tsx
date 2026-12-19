import { SectionHeading } from "@/components/sections/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { company, instagram } from "@/config/company";
import { companyPhones, displayCompanyPhone, publicCompanyContact } from "@/lib/company-contact";
import { SiteLink } from "@/components/ui/site-link";
import { ContactIcon, type ContactIconName } from "./contact-icon";
import { Wordmark } from "./wordmark";
import type { ReactNode } from "react";
import { Container } from "./container";
import type { NavItem } from "./navigation";
import { NavLinks } from "./nav-links";

type FooterGroup = { title: string; links: readonly NavItem[] };

export function Footer({ items, columns, children, brandHref, utility, contactCta = false }: {
  items?: readonly NavItem[];
  columns?: readonly (readonly FooterGroup[])[];
  children?: ReactNode;
  brandHref?: string;
  utility?: ReactNode;
  contactCta?: boolean;
}) {
  return (
    <footer className="sg-footer">
      {contactCta && <section className="sg-footer-invitation" aria-labelledby="footer-contact-title">
        <Container>
          <SectionHeading id="footer-contact-title" title="Bir görüşmeyle başlayalım."
            description="Gayrimenkul veya danışmanlık konunuzu bizimle paylaşın." />
          <ButtonLink href="/iletisim">İletişime geçin <span aria-hidden="true">↗</span></ButtonLink>
        </Container>
      </section>}
      <Container className="sg-footer-inner">
        <div className="sg-footer-brand">
          {brandHref
            ? <SiteLink className="sg-wordmark" href={brandHref}><Wordmark /></SiteLink>
            : <p className="sg-wordmark"><Wordmark /></p>}
          {children}
        </div>
        <nav aria-label="Alt menü">
          {columns ? <div className="sg-footer-columns">
            {columns.map(column => <div className="sg-footer-column" key={column[0].title}>
              {column.map(group => <div className="sg-footer-group" key={group.title}>
                <h2>{group.title}</h2>
                <ul>{group.links.map(({ href, label }) => <li key={label}>
                  <SiteLink href={href}>{label}<span aria-hidden="true">›</span></SiteLink>
                </li>)}</ul>
              </div>)}
            </div>)}
          </div> : <NavLinks items={items ?? []} />}
        </nav>
        {utility && <div className="sg-footer-utility">
          <div className="sg-footer-legal">{utility}</div>
          {columns && <small>© {company.brandName}. Tüm hakları saklıdır.</small>}
        </div>}
      </Container>
    </footer>
  );
}

function ContactRow({ icon, children }: { icon: ContactIconName; children: ReactNode }) {
  return <li className="sg-footer-contact-row">
    <ContactIcon name={icon} />
    <div>{children}</div>
  </li>;
}

export async function FooterContact() {
  const contact = await publicCompanyContact();
  const email = contact?.email ?? company.email?.value;
  const phones = companyPhones(contact?.phone);
  return <ul className="sg-footer-contact" aria-label="İletişim bilgileri">
    <ContactRow icon="location">Sinop, Türkiye</ContactRow>
    {!!phones.length && <ContactRow icon="phone">{phones.map(phone => <a key={phone} href={`tel:${phone}`}>{displayCompanyPhone(phone)}</a>)}</ContactRow>}
    {email && <ContactRow icon="email"><a href={`mailto:${email}`}>{email}</a></ContactRow>}
    <ContactRow icon="instagram"><a href={instagram}>Instagram <span aria-hidden="true">↗</span></a></ContactRow>
  </ul>;
}
