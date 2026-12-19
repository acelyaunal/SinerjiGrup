import { SiteLink } from "@/components/ui/site-link";
import { company } from "@/config/company";
import { companyPhones, displayCompanyPhone, publicCompanyContact } from "@/lib/company-contact";
import { ContactIcon } from "./contact-icon";
import { Container } from "./container";

export function TopBar({ phones = [], email }: { phones?: readonly string[]; email?: string }) {
  return (
    <div className="sg-top-bar">
      <Container className="sg-top-bar-inner">
        <div className="sg-top-bar-contact">
          {phones.length > 0 && <span className="sg-top-bar-label" aria-hidden="true">Bizi arayın</span>}
          {phones.length > 0 && <ul className="sg-top-bar-phones" aria-label="Telefon numaraları">
            {phones.map(phone => <li key={phone}><a href={`tel:${phone}`}><ContactIcon name="phone" />{displayCompanyPhone(phone)}</a></li>)}
          </ul>}
          {email && <a href={`mailto:${email}`}><ContactIcon name="email" />{email}</a>}
          {!phones.length && !email && <SiteLink href="/iletisim">İletişim</SiteLink>}
        </div>
        <label className="sg-top-bar-language"><span className="sr-only">Site dili</span><select defaultValue="tr"><option value="tr">Türkçe</option></select></label>
      </Container>
    </div>
  );
}

export async function CompanyTopBar() {
  const contact = await publicCompanyContact();
  return <TopBar phones={companyPhones(contact?.phone)} email={contact?.email ?? company.email?.value} />;
}
