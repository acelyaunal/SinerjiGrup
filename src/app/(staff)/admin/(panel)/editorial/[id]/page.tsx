import { notFound } from "next/navigation";
import { z } from "zod";
import { editors } from "@/features/admin/access";
import { ActionForm } from "@/features/admin/action-form";
import { requireAdminSession } from "@/features/admin/session";
import { AdminTitle } from "@/features/admin/ui";
import { ButtonLink } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Heading } from "@/components/ui/typography";
import { archiveEdition,publishEdition,saveEdition,setCoverage } from "@/features/insights/admin-actions";
import { detail,districtNames,isComplete,kinds } from "@/features/insights/model";

export default async function Editor({params}:{params:Promise<{id:string}>}){
  const key=z.uuid().safeParse((await params).id);
  if(!key.success)notFound();
  const {client,role,userId}=await requireAdminSession(editors);
  const {data:row,error}=await client.from("articles").select("*").eq("id",key.data).maybeSingle();
  if(error)return <p role="alert">Editoryal dosya alınamadı.</p>;
  const kind=kinds.find(item=>item===row?.kind);
  if(!row||!kind)notFound();
  const regional=kind==="regional_guide", market=kind==="market_report";
  const admin=role==="admin"||role==="super_admin";
  const editable=admin||(row.author_id===userId&&row.status==="draft");
  const city=regional?await client.from("cities").select("id").eq("slug","sinop").maybeSingle():null;
  const districts=city?.data?await client.from("districts").select("id,name,slug").eq("city_id",city.data.id).order("name"):null;
  const ids=districts?.data?.map(item=>item.id)??[];
  const districtNamesById=new Map(districts?.data?.map(item=>[item.id,districtNames[item.slug]??item.name]));
  const [neighborhoods,coverage]=await Promise.all([
    ids.length?client.from("neighborhoods").select("id,name,district_id").in("district_id",ids).order("name"):null,
    admin&&regional?client.from("insights_coverage").select("district_id,neighborhood_id,active").order("updated_at",{ascending:false}).limit(50):null,
  ]);
  const content=detail.safeParse(row.editorial);
  const ready=content.success&&Boolean(content.data.expertiseEvidence)&&isComplete(kind,content.data);
  const currentCoverage=coverage?.data?.find(item=>item.district_id===row.district_id&&item.neighborhood_id===row.neighborhood_id);
  const active=(item:string|null)=>coverage?.data?.some(entry=>entry.district_id===row.district_id&&entry.neighborhood_id===item&&entry.active);
  const selectGeo=(prefix:string)=>regional&&<>
    <label>Sinop ilçesi<select name="district" defaultValue={row.district_id??""}><option value="">İlçe seçin</option>
      {districts?.data?.map(item=><option key={item.id} value={item.id}>{districtNamesById.get(item.id)}</option>)}
    </select></label>
    <label>Mahalle<select name="neighborhood" defaultValue={row.neighborhood_id??""}><option value="">İlçe rehberi</option>
      {neighborhoods?.data?.map(item=><option key={item.id} value={item.id}>{districtNamesById.get(item.district_id)} · {item.name}</option>)}
    </select></label>
    {prefix==="coverage"&&<p>İlçe ve mahalle farklı kayıtlardır. Mahalle yayını için üst ilçe de kapsamda olmalıdır.</p>}
  </>;

  return <><AdminTitle title={row.title}>
    <ButtonLink href={regional?"/admin/bolgeler":market?"/admin/piyasa-raporlari":"/admin/icerikler"} variant="outline">İçerik listesine dön</ButtonLink>
  </AdminTitle>
    <p className="admin-notice">Durum: {row.status==="published"?"Yayımlandı":row.status==="archived"?"Arşivde":"Taslak"}{row.reviewed_at?` · İnceleme ${new Date(row.reviewed_at).toLocaleDateString("tr-TR",{timeZone:"Europe/Istanbul"})}`:""}</p>
    <div className="admin-grid">
      <section className="admin-card">
        <Heading size="title">Editoryal dosya</Heading>
        <p>Dosya kaynakları, bölümleri, görünen yazar adını ve uzmanlık kanıtını içerir. Kanıt alanı genel sayfaya çıkmaz.</p>
        <details><summary>Dosya alanları</summary><p><code>summary</code>, <code>author</code>, <code>expertise</code>, <code>expertiseEvidence</code>, <code>sources</code> ve <code>sections</code>. Her bölüm: <code>key</code>, <code>heading</code>, <code>body</code>. {regional?"Bölge anahtarları: overview, location, housing, transport, daily, amenities, considerations. Ayrıca photo, commentary ve faq.":market?"Piyasa için market ve commentary gerekir.":"Lisanslı fotoğraf isteğe bağlıdır."}</p></details>
        {editable?<ActionForm action={saveEdition.bind(null,row.id,row.updated_at)} submit="Dosyayı kaydet">
          {selectGeo("edition")}
          <FormField id="insight-edition-json" name="editorial" label="Editoryal içerik (JSON)" multiline rows={20} maxLength={100000} defaultValue={JSON.stringify(row.editorial,null,2)} required/>
        </ActionForm>:<pre className="admin-wide" style={{whiteSpace:"pre-wrap"}}>{JSON.stringify(row.editorial,null,2)}</pre>}
      </section>
      <div className="admin-form">
        {admin&&regional&&<section className="admin-card admin-wide"><Heading size="title">Şirket faaliyet kapsamı</Heading>
          <p>{currentCoverage?.active?"Seçili bölge için teyit kaydı etkin.":"Bu bölgenin etkin faaliyet teyidi bulunmuyor."}</p>
          <ActionForm action={setCoverage.bind(null,row.id)} submit="Faaliyet teyidini kaydet">
            {selectGeo("coverage")}
            <FormField id="insight-coverage-ref" name="reference" label="Şirketin faaliyet teyidi referansı" maxLength={240} required/>
            <label><span><input type="checkbox" name="active" defaultChecked={currentCoverage?.active}/>Kapsam etkin</span></label>
          </ActionForm>
        </section>}
        {admin&&<section className="admin-card admin-wide"><Heading size="title">Şirket incelemesi</Heading>
          <p>{ready?"Dosyanın zorunlu alanları dolu. Olguları, verileri, lisansı ve yazar uzmanlığını inceleyin.":"Dosya tamamlanmadan yayın işlemi açılmaz."}</p>
          {row.status==="draft"&&ready&&(!regional||(row.district_id&&active(null)&&(!row.neighborhood_id||active(row.neighborhood_id))))&&
            <ActionForm action={publishEdition.bind(null,row.id,row.updated_at)} submit="İncelemeyi onayla ve yayımla" confirm="Kaynakların, uzmanlık kanıtının ve şirket inceleme kaydının bu sürüme ait olduğunu doğruluyor musunuz?">
              <FormField id="insight-review-ref" name="reference" label="Şirket inceleme kaydı referansı" maxLength={240} required/>
            </ActionForm>}
          {row.status==="published"&&<ActionForm action={archiveEdition.bind(null,row.id)} submit="Yayından kaldır" confirm="Bu içerik genel sayfalardan kaldırılacak."/>}
        </section>}
      </div>
    </div>
  </>;
}
