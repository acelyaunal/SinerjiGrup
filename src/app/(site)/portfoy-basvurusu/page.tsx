import { pageMetadata } from "@/lib/seo/metadata";
import { RequestPage } from "@/features/corporate/request-page";

export const metadata = pageMetadata("Portföy Başvurusu | Sinerji Group", "Gayrimenkulünüzü ve satış ya da kiralama hedefinizi özetleyen bir görüşme mesajı hazırlayın.", "/portfoy-basvurusu", { index: false });

export default function PortfolioApplicationPage() {
  return <RequestPage variant="portfolio" />;
}
