import { operators } from "@/features/admin/access";
import { PropertyForm } from "@/features/admin/property-form";
import { requireAdminSession } from "@/features/admin/session";
import { AdminTitle } from "@/features/admin/ui";
import { ButtonLink } from "@/components/ui/button";

export default async function NewProperty() {
  const {client}=await requireAdminSession(operators);
  const [types,districts]=await Promise.all([client.from("property_types").select("id,name").order("name"),client.from("districts").select("id,name").order("name")]);
  return <><AdminTitle title="Yeni ilan"><ButtonLink href="/admin/portfoyler" variant="outline">Portföylere dön</ButtonLink></AdminTitle>
    <section className="admin-card admin-listing-create">{types.error||districts.error?<p role="alert">Tür veya ilçe seçenekleri yüklenemedi.</p>:!types.data?.length || !districts.data?.length
      ? <p role="alert">İlan eklemek için taşınmaz türü ve ilçe tanımlanmalıdır.</p>
      : <><p>İlan bilgilerini yazın. Taslağı kaydettikten sonra fotoğrafları ekleyebilirsiniz.</p>
        <PropertyForm types={types.data} districts={districts.data} /></>}</section></>;
}
