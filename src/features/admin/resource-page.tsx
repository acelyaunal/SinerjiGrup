import { loadTeamDraft } from "@/features/team/actions";
import { CompanyContactWorkflow } from "./company-contact-workflow";
import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Heading } from "@/components/ui/typography";
import { EditorialTemplates } from "@/features/insights/admin-template";
import { PrivateCustomerSearch } from "@/features/crm/customer-search";
import { type AdminSection, roleLabels } from "./access";
import { ActionForm } from "./action-form";
import { CompanyDraftTemplates } from "./company-drafts";
import { assignCustomer, saveResource, saveStaff } from "./resource-actions";
import { immutableOnUpdate, insertDefaults, resources, type Resource } from "./resources";
import { requireAdminSession } from "./session";
import { AdminTable, AdminTitle } from "./ui";

const pageSize=20;
const timeFormat=new Intl.DateTimeFormat("sv-SE",{dateStyle:"short",timeStyle:"short",timeZone:"Europe/Istanbul"});
type Row=Record<string,unknown>&{id:string};

function Fields({resource,slug,row}:{resource:Resource;slug:string;row?:Row}){
  return <ActionForm action={saveResource.bind(null,slug,row?.id??null)} submit={row?"Kaydı güncelle":"Kayıt ekle"}>
    {resource.fields?.map(field=>{
      if(row&&immutableOnUpdate[slug]?.includes(field.name)||!row&&insertDefaults[slug]?.includes(field.name))return null;
      const value=field.type==="json"&&row?JSON.stringify(row[field.name],null,2):String(row?.[field.name]??"");
      if(field.values)return <label key={field.name}>{field.label}<select name={field.name} defaultValue={value||Object.keys(field.values)[0]} required={field.required}>{Object.entries(field.values).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>;
      if(field.type==="boolean")return <label key={field.name}><span><input type="checkbox" name={field.name} defaultChecked={Boolean(row?.[field.name])}/>{field.label}</span></label>;
      const id=`${row?.id??"new"}-${field.name}`;
      const common={id,name:field.name,label:field.label,required:field.required,maxLength:field.max,
        defaultValue:field.type==="datetime"&&value?timeFormat.format(new Date(value)).replace(" ","T"):value};
      return field.type==="textarea"||field.type==="json"?<FormField key={id} {...common} multiline />:
        <FormField key={id} {...common} type={field.type==="datetime"?"datetime-local":field.type==="email"?"email":"text"} />;
    })}
  </ActionForm>;
}

function StaffFields({row}:{row?:Row}){
  return <ActionForm action={saveStaff} submit="Personel yetkisini kaydet" confirm="Bu hesabın yönetim erişimini değiştirmek istiyor musunuz?">
    <FormField id={`profile-${row?.id??"new"}`} name="profile" label="Auth kullanıcı kimliği" defaultValue={row?.id} readOnly={Boolean(row)} required />
    <FormField id={`display-${row?.id??"new"}`} name="display_name" label="Görünen ad" defaultValue={String(row?.display_name??"")} required />
    <label>Rol<select name="role" defaultValue={String(row?.role??"consultant")}>{Object.entries(roleLabels).map(([key,value])=><option key={key} value={key}>{value}</option>)}</select></label>
    <label><span><input type="checkbox" name="active" defaultChecked={row?.active!==false}/>Aktif</span></label>
  </ActionForm>;
}

export function queryPage(input:unknown) {
  return typeof input==="string"&&/^[1-9]\d{0,4}$/.test(input)?Number(input):1;
}

export function searchText(input:unknown) {
  return typeof input==="string"?input.trim().slice(0,80).replace(/[%_\\]/g,""):"";
}

export async function ResourcePage({section,query}:{section:AdminSection;query:Record<string,unknown>}){
  const {client,role,userId}=await requireAdminSession(section.roles);
  const resource=resources[section.slug];
  const page=queryPage(query.sayfa), q=searchText(query.q);
  const columns=[...new Set(["id",...Object.keys(resource.columns),...(resource.table==="articles"?["author_id"]:[]),...(resource.fields??[]).map(field=>field.name)])].join(",");
  let request=client.from(resource.table).select(columns,{count:"exact"});
  if(resource.search&&q)request=request.ilike(resource.search,`%${q}%`);
  for(const [key,value] of Object.entries(resource.fixed??{}))request=request.eq(key,value);
  if(section.slug==="icerikler")request=request.in("kind",["article","service","homepage","team"]);
  const data=await request.order(resource.order??"created_at",{ascending:false}).order("id").range((page-1)*pageSize,page*pageSize-1);
  const rows=(data.data??[]) as unknown as Row[];
  const admin=role==="admin"||role==="super_admin";
  const staff=section.slug==="musteriler"&&admin?await client.from("profiles").select("id,display_name").eq("role","consultant").eq("active",true).order("display_name"):null;
  const staffEdit=section.slug==="kullanicilar"&&role==="super_admin";
  const editing=Boolean(resource.fields||staffEdit);
  const editorialKind=section.slug==="icerikler"?"article":section.slug==="bolgeler"?"regional_guide":section.slug==="piyasa-raporlari"?"market_report":undefined;
  const pageHref=(number:number)=>`/admin/${section.slug}?${new URLSearchParams({sayfa:String(number),...(q?{q}:{})})}`;
  return <><AdminTitle title={section.title}>
    {section.slug==="musteriler"&&admin&&<form method="post" action="/admin/musteriler/disari-aktar"><Button type="submit" variant="outline">Müşteri CSV’sini indir</Button></form>}
  </AdminTitle>
    {section.slug==="musteriler"&&<div className="admin-card"><PrivateCustomerSearch /></div>}
    {section.slug === "kadro" && <div className="admin-card"><ActionForm action={loadTeamDraft} submit="Özel profil taslağı oluştur">
      <label>Çalışma dosyası<select name="profile" defaultValue="" required>
        <option value="">Profil seçin</option><option value="numan-ogun-ozturk">Kurucu</option>
        <option value="yilmaz-oz">Yılmaz Öz</option><option value="oz-cetin">Öz Çetin</option>
      </select></label>
    </ActionForm></div>}
    {editorialKind&&<EditorialTemplates kind={editorialKind}/>}
    {section.slug==="ayarlar"&&admin&&<><CompanyDraftTemplates /><CompanyContactWorkflow /></>}
    {resource.note&&<p className="admin-notice">{resource.note}</p>}
    {resource.search&&<form className="admin-toolbar" method="get"><label>Kayıtlarda ara<input type="search" name="q" defaultValue={q} maxLength={80}/></label><Button type="submit">Ara</Button>{q&&<ButtonLink href={`/admin/${section.slug}`} variant="outline">Temizle</ButtonLink>}</form>}
    {editing&&<section className="admin-card"><Heading size="title">{staffEdit?"Mevcut Auth hesabına yetki ver":"Yeni kayıt"}</Heading>{staffEdit?<StaffFields />:<Fields resource={resource} slug={section.slug}/>}</section>}
    {data.error?<p role="alert">Kayıtlar yüklenemedi.</p>:<AdminTable headers={[...Object.values(resource.columns),...(editing?["İşlemler"]:[])]}
      rows={rows.map(row=>[...Object.keys(resource.columns).map(key=>{
        const value=row[key];
        if(section.slug==="musteriler"&&key==="name")return <Link key={row.id} href={`/admin/musteriler/${row.id}`}>{String(value)}</Link>;
        if (section.slug === "ayarlar" && key === "value" && typeof row.key === "string" && row.key.startsWith("company_")) return "Kurumsal çalışma dosyası";
        if(value==null)return "—";
        if(typeof value==="boolean")return value?"Evet":"Hayır";
        if(typeof value==="string"&&key.endsWith("_at"))return timeFormat.format(new Date(value));
        const choices=resource.fields?.find(field=>field.name===key)?.values;
        return typeof value==="object"?JSON.stringify(value):choices?.[String(value)]??String(value);
      }),...(editing?[resource.table==="articles"&&!admin&&(row.author_id!==userId||row.status!=="draft") ?
        <div key={row.id}>{editorialKind&&(section.slug!=="icerikler"||row.kind==="article")&&<Link href={`/admin/editorial/${row.id}`}>Editoryal dosya</Link>}</div> : <details key={row.id}><summary>Düzenle</summary>
        {section.slug === "kadro" && <Link href={`/admin/kadro/${row.id}`}>Profil düzenleme ve önizleme</Link>}
        {staffEdit?<StaffFields row={row}/>:<Fields row={row} resource={resource} slug={section.slug}/>}
        {staff&&!staff.error&&<ActionForm action={assignCustomer.bind(null,row.id)} submit="Sorumluyu ata">
          <label>Sorumlu danışman<select name="staff" defaultValue={String(row.assigned_to??"")}><option value="">Atanmamış</option>{staff.data?.map(person=><option key={person.id} value={person.id}>{person.display_name}</option>)}</select></label>
        </ActionForm>}
        {["musteriler","talepler"].includes(section.slug)&&<p>Kayıt kimliği: <code>{row.id}</code></p>}
      {section.slug==="musteriler"&&<Link href={`/admin/musteriler/${row.id}`}>CRM kaydını aç</Link>}
        {section.slug==="randevular"&&<a href={`/admin/randevular/${row.id}/takvim`}>Takvim dosyası indir</a>}
      </details>]:[])])} />}
    {!!data.count&&<nav aria-label="Kayıt sayfaları" className="admin-toolbar">
      {page>1&&<Link className="sg-button" data-variant="outline" href={pageHref(page-1)}>Önceki</Link>}
      <p>Sayfa {page} · {data.count} kayıt</p>
      {page*pageSize<data.count&&<Link className="sg-button" data-variant="outline" href={pageHref(page+1)}>Sonraki</Link>}
    </nav>}
  </>;
}
