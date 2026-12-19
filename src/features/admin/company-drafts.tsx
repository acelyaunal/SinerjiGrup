import { Heading } from "@/components/ui/typography";
import { ActionForm } from "./action-form";
import { createCompanyDraft } from "./company-draft-action";

const options = {
  company_profile: "Şirket profili ve kaynaklar", company_founder: "Kurucu profili", company_team: "Ekip",
  company_services: "Hizmet kapsamı", company_certificates: "Yetki ve sertifika kayıtları", company_copy: "Kurumsal metinler", company_media: "Medya envanteri",
};

export function CompanyDraftTemplates() {
  return <section className="admin-card">
    <Heading size="title">Kurumsal çalışma dosyaları</Heading>
    <p>Taslak kopyasını oluşturduktan sonra kayıt anahtarını arayarak JSON alanını düzenleyebilirsiniz.</p>
    <ActionForm action={createCompanyDraft} submit="Özel taslak oluştur">
      <label>Çalışma dosyası<select name="template" required defaultValue="">
        <option value="">Dosya seçin</option>
        {Object.entries(options).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
      </select></label>
    </ActionForm>
  </section>;
}
