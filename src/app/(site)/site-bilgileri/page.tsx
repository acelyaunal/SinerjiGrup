import Link from "next/link";
import { privacyPages } from "@/config/privacy";
import { pageMetadata } from "@/lib/seo/metadata";
import { Heading, Text } from "@/components/ui/typography";
import { inceburunPhoto, merkezPhoto } from "@/features/home/editorial";
import { PhotoCredit } from "@/features/home/photography";
import { ReadingPage } from "@/features/home/reading-page";

export const metadata = pageMetadata("Site Bilgileri | Sinerji Group", "Mesaj taslağı işleyişi, fotoğraf atıfları ve lisansları.", "/site-bilgileri", { index: false });

export default function SiteInformationPage() {
  return <ReadingPage title="Site bilgileri">
    <Heading size="title">İletişim formu</Heading>
    <Text>Talep formu açık olduğunda göndermeden önce formdaki aydınlatma metnini inceleyebilirsiniz. Mesaj taslağı seçeneği ise taslağı tarayıcınızda hazırlar. Instagram’dan paylaşmayı seçtiğinizde gönderimi orada tamamlarsınız.</Text>
    <Heading size="title">Gizlilik ve veri başvuruları</Heading>
    <ul className="home-prose">{Object.entries(privacyPages).map(([path, page]) =>
      <li key={path}><Link href={`/gizlilik/${path}`}>{page.title}</Link></li>)}</ul>
    <Heading size="title">Fotoğraf kaynakları ve lisanslar</Heading>
    <ul className="home-prose"><li>İnceburun · <PhotoCredit photo={inceburunPhoto} /></li><li>Sinop Merkez · <PhotoCredit photo={merkezPhoto} /></li></ul>
  </ReadingPage>;
}
