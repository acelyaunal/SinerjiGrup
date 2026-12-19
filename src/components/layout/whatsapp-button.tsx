import { WhatsAppGreeting } from "./whatsapp-greeting";
import { company } from "@/config/company";
import { displayCompanyPhone } from "@/lib/company-contact";

export function WhatsAppButton() {
  const phone = company.secondaryTelephone?.value;
  if (!phone) return null;

  return <WhatsAppGreeting><a className="sg-whatsapp"
    href={`https://wa.me/${phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"
    aria-label={`WhatsApp: ${displayCompanyPhone(phone)} (yeni sekme)`}>
    <svg aria-hidden="true" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.7 11.8a8.7 8.7 0 0 1-12.8 7.7L3 21l1.4-4.7a8.7 8.7 0 1 1 16.3-4.5Z" />
      <path d="m8 7 1.6-.4 1.3 2.5-1 1.2a7 7 0 0 0 3.7 3.6l1.1-1.1 2.6 1.2-.3 1.6c-.4 1-1.7 1.2-3 .9a9.1 9.1 0 0 1-6.5-6.5C7 8.7 7.2 7.5 8 7Z" />
    </svg>
  </a></WhatsAppGreeting>;
}
