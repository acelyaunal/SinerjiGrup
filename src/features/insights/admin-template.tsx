import { ActionForm } from "@/features/admin/action-form";
import { Heading } from "@/components/ui/typography";
import { loadTemplate } from "./admin-actions";
import { drafts } from "./drafts";

export function EditorialTemplates({kind}:{kind:string}){
  const items=drafts.filter(item=>item.kind===kind);
  if(!items.length)return null;
  return <section className="admin-card">
    <Heading size="title">Editoryal çalışma dosyaları</Heading>
    <p>Kaynakları bulunan çalışma dosyaları özel taslak olarak açılır. Yazar ve şirket incelemesi ayrıca kaydedilir.</p>
    <ActionForm action={loadTemplate.bind(null,kind)} submit="Özel taslağı oluştur">
      <label>Çalışma dosyası<select name="template" defaultValue="" required><option value="">Dosya seçin</option>
        {items.map(item=><option key={item.slug} value={item.slug}>{item.title}</option>)}
      </select></label>
    </ActionForm>
  </section>;
}
