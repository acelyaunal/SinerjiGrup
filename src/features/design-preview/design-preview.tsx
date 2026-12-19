import Image from "next/image";
import { Container } from "@/components/layout/container";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { PropertyCard } from "@/components/property/property-card";
import { SectionHeading } from "@/components/sections/section-heading";
import { ServiceCard } from "@/components/sections/service-card";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";
import { Heading, Text } from "@/components/ui/typography";
import residence from "./coastal-residence.webp";
import { PreviewForm } from "./preview-form";
import "@/styles/design-system.css";
import "./preview.css";

const navigation = [
  { href: "#temeller", label: "Temeller" },
  { href: "#kartlar", label: "Kartlar" },
  { href: "#etkilesim", label: "Etkileşim" },
] as const;

const palette = [
  { token: "primary", name: "Derin lacivert", hex: "#112B3C" },
  { token: "accent", name: "Mat altın", hex: "#B89B69" },
  { token: "background", name: "Kırık beyaz", hex: "#F6F3ED" },
  { token: "white", name: "Beyaz", hex: "#FFFFFF" },
  { token: "text", name: "Kömür", hex: "#252A2E" },
] as const;

const imageAlt = "Kayalık kıyıda taş ve ahşaptan tasarlanmış bir konut konsepti";

export function DesignPreview() {
  return (
    <div className="sg-theme" id="ust" tabIndex={-1}>
      <Header brandHref="#ust" items={navigation} />
      <main id="main-content" tabIndex={-1}>
        <section className="preview-hero" aria-labelledby="preview-title">
          <div className="preview-hero-copy">
            <p className="preview-kicker">Sinerji Group · Sinop</p>
            <Heading as="h1" size="display" id="preview-title">Tasarım<br />sistemi</Heading>
            <Text>Kıyı mimarisinden ilham alan renkler, tipografi ve arayüz bileşenleri.</Text>
            <ButtonLink href="#kartlar">Bileşenleri incele <span aria-hidden="true">↓</span></ButtonLink>
          </div>
          <figure className="preview-photo">
            <Image src={residence} alt={imageAlt} fill sizes="(min-width: 48rem) 55vw, 100vw" fetchPriority="high" loading="eager" />
            <figcaption>Sinop kıyısından esinlenen konsept görsel</figcaption>
          </figure>
        </section>

        <Container>
          <div className="preview-breadcrumb-row">
            <Breadcrumbs showNavigation ancestors={[{ href: "/", label: "Ana sayfa" }]} current="Tasarım sistemi" />
            <Badge>Geliştirme önizlemesi</Badge>
          </div>

          <section className="preview-section" id="temeller" tabIndex={-1} aria-labelledby="temeller-baslik">
            <SectionHeading id="temeller-baslik" title="Görsel temeller" />
            <ul className="preview-palette">
              {palette.map(({ token, name, hex }) => (
                <li key={token}>
                  <div className="preview-swatch" data-color={token} />
                  <strong>{name}</strong>
                  <span>{hex}</span>
                </li>
              ))}
            </ul>
            <div className="preview-type">
              <div><p>Cormorant Garamond · Başlık</p><Heading as="h3">Kıyıda bir çizgi</Heading></div>
              <div><p>Manrope · Gövde ve arayüz</p><Text>Çığ, ışık, öğle, rüzgâr, şehir. Türkçe metinde harf biçimleri ve satır ritmi.</Text></div>
            </div>
          </section>

          <section className="preview-section" id="kartlar" tabIndex={-1} aria-labelledby="kartlar-baslik">
            <SectionHeading id="kartlar-baslik" title="Portföy ve hizmet kartları" description="Geçici içerikle hazırlanmış bileşen örnekleri." />
            <div className="preview-card-grid">
              <PropertyCard title="Kıyı evi konsepti" location="Sinop kıyısından esinlenen tasarım" details="Konut kartı örneği" badge="Demo · Örnek ilan" href="#etkilesim" image={{ src: residence, alt: imageAlt }} />
              <ServiceCard title="Kurumsal danışmanlık" description="Hizmet başlığı, açıklaması ve ilgili adım için örnek yerleşim." href="#etkilesim" linkLabel="Etkileşim örneklerine geç" />
            </div>
          </section>

          <section className="preview-section" id="etkilesim" tabIndex={-1} aria-labelledby="etkilesim-baslik">
            <SectionHeading id="etkilesim-baslik" title="Etkileşim ve durumlar" />
            <div className="preview-actions">
              <ButtonLink href="#form-ornek">Birincil bağlantı</ButtonLink>
              <Dialog trigger="Diyaloğu aç" title="Örnek diyalog"><Text>Klavye odağını ve kapatma davranışını deneyebilirsiniz.</Text></Dialog>
              <Button variant="outline" disabled>Devre dışı</Button>
              <ButtonLink href="#durumlar" variant="text">Durumlara git <span aria-hidden="true">↓</span></ButtonLink>
              <Badge tone="error">Hata rozeti</Badge>
            </div>
            <div className="preview-card-grid preview-examples">
              <div id="form-ornek" tabIndex={-1} className="preview-panel">
                <Heading as="h3" size="title">Örnek form</Heading>
                <PreviewForm />
              </div>
              <div id="durumlar" tabIndex={-1} className="preview-states">
                <Skeleton />
                <EmptyState title="Sonuç bulunamadı" message="Farklı bir filtreyle tekrar arayın." action={<ButtonLink href="#kartlar" variant="text">Kart örneklerine dön</ButtonLink>} />
                <ErrorState title="İçerik yüklenemedi" message="Bağlantıyı kontrol edip daha sonra tekrar deneyin." />
              </div>
            </div>
          </section>
        </Container>
      </main>
      <Footer items={navigation}><Text>Geliştirme önizlemesi</Text></Footer>
    </div>
  );
}
