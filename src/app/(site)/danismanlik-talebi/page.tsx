import { pageMetadata } from "@/lib/seo/metadata";
import { notFound, permanentRedirect } from "next/navigation";
import { RequestPage } from "@/features/corporate/request-page";
import { propertyRepository } from "@/features/property/repository";
import type { Query } from "@/features/property/search";

export const metadata = pageMetadata("Danışmanlık Talebi | Sinerji Group", "Görüşme konunuzu özetleyin ve paylaşabileceğiniz bir mesaj hazırlayın.", "/danismanlik-talebi", { index: false });

export default async function ConsultationRequestPage({ searchParams }: { searchParams: Promise<Query> }) {
  const { ilan, amac } = await searchParams;
  if (ilan === undefined) permanentRedirect("/iletisim#iletisim-formu");
  if (typeof ilan !== "string" || (amac !== "bilgi" && amac !== "randevu")) notFound();
  const property = await propertyRepository.bySlug(ilan);
  if (!property || (property.status !== "published" && property.status !== "reserved")) notFound();
  return <RequestPage variant="consultation" listing={{ reference: property.reference, slug: property.slug, viewing: amac === "randevu", demo: property.origin !== "verified" }} />;
}
