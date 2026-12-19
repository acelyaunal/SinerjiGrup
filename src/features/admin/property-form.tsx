import { FormField } from "@/components/ui/form-field";
import type { Database } from "@/lib/supabase/database.types";
import { saveProperty } from "./property-actions";
import { ActionForm } from "./action-form";

type PropertyRow = Database["public"]["Tables"]["properties"]["Row"];
type Option = { id: string; name: string };

export function PropertyForm({ row, types, districts }: { row?: PropertyRow; types: Option[]; districts: Option[] }) {
  return <ActionForm action={saveProperty.bind(null,row?.id??null)} submit={row ? "Değişiklikleri kaydet" : "Taslağı kaydet ve fotoğraf ekle"}>
    <FormField id="title" name="title" label="İlan başlığı" defaultValue={row?.title} maxLength={160} required />
    <FormField id="description" name="description" label="Açıklama" defaultValue={row?.description} maxLength={12000} multiline required />
    <label>Taşınmaz türü<select name="type_id" defaultValue={row?.type_id??""} required><option value="">Tür seçin</option>{types.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <label>İlçe<select name="district_id" defaultValue={row?.district_id??""} required><option value="">İlçe seçin</option>{districts.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <label>İşlem<select name="deal" defaultValue={row?.deal??"Satılık"}><option>Satılık</option><option>Kiralık</option></select></label>
    <FormField id="price" name="price" label="Fiyat (TL)" type="number" min="0.01" step="0.01" defaultValue={row?.price} required />
    <FormField id="gross_area" name="gross_area" label="Brüt alan (m²)" type="number" min="0.01" step="0.01" defaultValue={row?.gross_area} required />
    {row && <div className="admin-form admin-property-options">
      <FormField id="slug" name="slug" label="İlan bağlantısı" defaultValue={row.slug} pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={64} required />
      <FormField id="reference" name="reference" label="Referans" defaultValue={row.reference} maxLength={40} required />
      <label><span><input type="checkbox" name="featured" defaultChecked={row.featured} />Öne çıkar</span></label>
    </div>}
  </ActionForm>;
}
