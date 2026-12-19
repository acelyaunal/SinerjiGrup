import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { operators } from "@/features/admin/access";
import { ActionForm } from "@/features/admin/action-form";
import { AdminTitle } from "@/features/admin/ui";
import { requireAdminSession } from "@/features/admin/session";
import { ButtonLink } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Heading } from "@/components/ui/typography";
import { addActivity,addFollowup,addManualLead,assignCrm,erase,finishFollowup,moveLead,retention,saveCustomerNeeds,schedule,withdrawMarketing } from "@/features/crm/actions";
import { activityLabels,channels,customerTypes,formatTime,leadKinds,stages } from "@/features/crm/model";
import "@/features/crm/crm.css";

const appointmentStates:Record<string,string>={scheduled:"Planlandı",completed:"Tamamlandı",cancelled:"İptal"};
const duplicates=z.array(z.object({id:z.uuid(),name:z.string()}));

export default async function CustomerDetail({params}:{params:Promise<{id:string}>}){
  const id=z.uuid().safeParse((await params).id);
  if(!id.success)notFound();
  const key=id.data;
  const {client,role}=await requireAdminSession(operators);
  const admin=role!=="consultant";
  const {data:row,error}=await client.from("customers").select("*").eq("id",key).maybeSingle();
  if(error)return <p role="alert">Müşteri kaydı yüklenemedi.</p>;
  if(!row)notFound();

  const [leadRows,notes,tasks,permissions,duplicatesResponse,staff,referrals,properties]=await Promise.all([
    client.from("leads").select("id,kind,stage,intake_channel,property_id,message,created_at,legacy_outcome_unknown").eq("customer_id",key).order("created_at",{ascending:false}).limit(40),
    client.from("customer_activities").select("id,kind,body,created_at").eq("customer_id",key).order("created_at",{ascending:false}).limit(40),
    client.from("crm_followups").select("id,label,due_at,finished_at").eq("customer_id",key).order("finished_at",{nullsFirst:true}).order("due_at").limit(40),
    client.from("crm_permissions").select("id,notice_version,marketing_opt_in,marketing_withdrawn_at,created_at").eq("customer_id",key).order("created_at",{ascending:false}).limit(20),
    client.rpc("crm_duplicate_candidates",{p_id:key}),
    admin?client.from("profiles").select("id,display_name").eq("role","consultant").eq("active",true).order("display_name"):null,
    client.from("crm_referrals").select("id,label,active").eq("active",true).order("label").limit(100),
    client.from("properties").select("id,title,reference").order("title").limit(100),
  ]);
  const leadIds=leadRows.data?.map(item=>item.id)??[];
  const propertyIds=[...new Set((leadRows.data??[]).flatMap(item=>item.property_id?[item.property_id]:[]))];
  const [appointments,related]=await Promise.all([
    leadIds.length?client.from("appointments").select("id,lead_id,starts_at,ends_at,state").in("lead_id",leadIds).order("starts_at",{ascending:false}).limit(40):null,
    propertyIds.length?client.from("properties").select("id,title,reference").in("id",propertyIds):null,
  ]);
  const choices=duplicates.safeParse(duplicatesResponse.data);
  const duplicateRows=choices.success?choices.data:[];
  const phone=row.phone?.replace(/[ ().-]/g,"");
  const canCall=phone&&/^\+[1-9]\d{7,14}$/.test(phone);
  const today=new Intl.DateTimeFormat("sv-SE",{dateStyle:"short",timeZone:"Europe/Istanbul"}).format(new Date());
  const erasable=role==="super_admin"&&Boolean(row.retention_due&&row.retention_due<=today&&!row.legal_hold);

  return <><AdminTitle title={row.name}><ButtonLink href="/admin/musteriler" variant="outline">Müşterilere dön</ButtonLink>
    <ButtonLink href={`/admin/talepler?view=table&customer=${key}`} variant="outline">Talepleri filtrele</ButtonLink></AdminTitle>
    <div className="admin-grid">
      <section className="admin-card"><Heading size="title">İletişim ve sorumlu</Heading>
        <p>{row.email??"E-posta yok"} · {row.phone??"Telefon yok"}</p>
        <div className="crm-contact-links">{canCall&&<a href={`tel:${phone}`}>Ara</a>}
          {row.email&&z.email().safeParse(row.email).success&&<a href={`mailto:${row.email}`}>E-posta aç</a>}
        </div>
        <p>{row.assigned_to?(staff?.data?.find(item=>item.id===row.assigned_to)?.display_name??"Danışmana atanmış"):"Atanmamış"}</p>
        {admin&&staff&&!staff.error&&<ActionForm action={assignCrm.bind(null,key)} submit="Danışmanı ata">
          <label>Danışman<select name="staff" defaultValue={row.assigned_to??""}><option value="">Atanmamış</option>{staff.data?.map(item=><option key={item.id} value={item.id}>{item.display_name}</option>)}</select></label>
        </ActionForm>}
        {duplicateRows.length>0&&<div role="status"><strong>Olası yinelenen kayıtlar</strong>
          <p>Telefon veya e-posta eşleşiyor. Kayıtları inceleyin.</p>
          <ul className="admin-list">{duplicateRows.map(item=><li key={item.id}><Link href={`/admin/musteriler/${item.id}`}>{item.name}</Link></li>)}</ul>
        </div>}
      </section>
      <section className="admin-card"><Heading size="title">İhtiyaç ve bütçe</Heading>
        <ActionForm action={saveCustomerNeeds.bind(null,key)}>
          <label>Müşteri türü<select name="customer_type" defaultValue={row.customer_type??""}><option value="">Belirtilmemiş</option>{Object.entries(customerTypes).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
          <FormField id="crm-location" label="Tercih edilen konum" name="location" defaultValue={row.preferred_location??""} maxLength={150}/>
          <FormField id="crm-budget-min" label="En düşük bütçe (TL)" name="budget_min" type="number" step="0.01" min={0} defaultValue={row.budget_min??""}/>
          <FormField id="crm-budget-max" label="En yüksek bütçe (TL)" name="budget_max" type="number" step="0.01" min={0} defaultValue={row.budget_max??""}/>
        </ActionForm>
      </section>
      <section className="admin-card"><Heading size="title">Takip görevleri</Heading>
        <ActionForm action={addFollowup.bind(null,key)} submit="Takip oluştur">
          <FormField id="crm-task" label="Takip konusu" name="label" maxLength={200} required/>
          <FormField id="crm-due" label="Takip tarihi (Türkiye saati)" name="due" type="datetime-local" required/>
        </ActionForm>
        {tasks.error?<p role="alert">Takip görevleri yüklenemedi.</p>:<div className="crm-section-stack">
          {tasks.data?.map(task=><article className="crm-detail-box" key={task.id}>
            <strong>{task.label}</strong><p>{formatTime(task.due_at)} · {task.finished_at?"Tamamlandı":"Açık"}</p>
            {!task.finished_at&&<ActionForm action={finishFollowup.bind(null,key,task.id)} submit="Tamamla"/>}
          </article>)}
        </div>}
      </section>
      <section className="admin-card"><Heading size="title">İletişim geçmişi ve iç notlar</Heading>
        <ActionForm action={addActivity.bind(null,key)} submit="Faaliyet ekle">
          <label>Faaliyet türü<select name="kind">{Object.entries(activityLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
          <FormField id="crm-activity" label="Kısa kayıt" name="body" multiline maxLength={4000} required/>
        </ActionForm>
        {notes.error?<p role="alert">Faaliyetler yüklenemedi.</p>:<ol className="crm-section-stack">
          {notes.data?.map(note=><li className="crm-detail-box" key={note.id}><strong>{activityLabels[note.kind]??note.kind}</strong>
            <time dateTime={note.created_at}>{formatTime(note.created_at)}</time><p style={{whiteSpace:"pre-wrap"}}>{note.body}</p>
          </li>)}
        </ol>}
      </section>
    </div>
    <section className="admin-card"><Heading size="title">Talepler ve randevular</Heading>
      <details className="admin-wide"><summary>Manuel talep ekle</summary>
        <ActionForm action={addManualLead.bind(null,key)} submit="Talebi kaydet">
          <label>Talep türü<select name="kind">{Object.entries(leadKinds).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
          <label>İlgilenilen ilan<select name="property"><option value="">İlanla ilişkilendirme</option>{properties.data?.map(item=><option key={item.id} value={item.id}>{item.reference} · {item.title}</option>)}</select></label>
          {!!referrals.data?.length&&<label>Yönlendirme kaynağı<select name="referral"><option value="">Manuel giriş</option>{referrals.data.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}</select></label>}
          <FormField id="crm-lead-message" label="Talep notu" name="message" multiline maxLength={4000}/>
        </ActionForm>
      </details>
      {leadRows.error?<p role="alert">Talepler yüklenemedi.</p>:<div className="crm-section-stack">
        {leadRows.data?.map(lead=>{
          const property=related?.data?.find(item=>item.id===lead.property_id);
          const channel=channels[lead.intake_channel as keyof typeof channels]??lead.intake_channel;
          return <article className="crm-detail-box" key={lead.id}>
            <Heading as="h3" size="title">{leadKinds[lead.kind]}</Heading>
            <p>{channel} · {formatTime(lead.created_at)}{lead.legacy_outcome_unknown?" · Eski kayıt, sonuç belirsiz":""}</p>
            {property&&<Link href={`/admin/portfoyler/${property.id}`}>{property.reference} · {property.title}</Link>}
            {canCall&&property&&<a href={`https://wa.me/${phone.slice(1)}?text=${encodeURIComponent(`${property.reference} referanslı ilan talebiniz hakkında iletişime geçiyorum.`)}`} target="_blank" rel="noreferrer">İlan için WhatsApp’ı aç (yeni sekme)</a>}
            {lead.message&&<p style={{whiteSpace:"pre-wrap"}}>{lead.message}</p>}
            <ActionForm action={moveLead.bind(null,lead.id)} submit="Aşamayı kaydet">
              <label>Aşama<select name="stage" defaultValue={lead.stage}>{stages.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
            </ActionForm>
            {appointments?.data?.filter(item=>item.lead_id===lead.id).map(item=><p key={item.id}>{formatTime(item.starts_at)} · {appointmentStates[item.state]??item.state} · <a href={`/admin/randevular/${item.id}/takvim`}>Takvim dosyası indir</a></p>)}
            {!["completed","lost"].includes(lead.stage)&&<details><summary>Randevu planla</summary>
              <ActionForm action={schedule.bind(null,key,lead.id)} submit="Randevuyu kaydet">
                <FormField id={`start-${lead.id}`} name="start" label="Başlangıç (Türkiye saati)" type="datetime-local" required/>
                <FormField id={`end-${lead.id}`} name="end" label="Bitiş (Türkiye saati)" type="datetime-local" required/>
              </ActionForm>
            </details>}
          </article>;
        })}
      </div>}
    </section>
    <section className="admin-card"><Heading size="title">Aydınlatma, izin ve saklama</Heading>
      <p>Pazarlama seçimi yalnızca ilgili form gönderimine aittir.</p>
      {permissions.error?<p role="alert">Aydınlatma kayıtları yüklenemedi.</p>:permissions.data?.length?<ul className="admin-list">
        {permissions.data.map(item=><li key={item.id}>{formatTime(item.created_at)} · Metin sürümü {item.notice_version} · Pazarlama seçimi {item.marketing_withdrawn_at?"geri çekildi":item.marketing_opt_in?"işaretlendi":"işaretlenmedi"}</li>)}
      </ul>:<p>Bu müşteri için form aydınlatma kaydı bulunmuyor.</p>}
      {permissions.data?.some(item=>item.marketing_opt_in&&!item.marketing_withdrawn_at)&&
        <ActionForm action={withdrawMarketing.bind(null,key)} submit="Pazarlama seçimini geri çek" confirm="Açık pazarlama seçimlerinin geri çekildiği kaydedilecek."/>}
      {admin&&<ActionForm action={retention.bind(null,key)} submit="Saklama kararını kaydet">
        <FormField id="crm-retention" name="retention_due" label="Onaylı silme tarihi" type="date" defaultValue={row.retention_due??""}/>
        <label><span><input name="legal_hold" type="checkbox" defaultChecked={row.legal_hold}/>Hukuki bekletme</span></label>
      </ActionForm>}
      {erasable&&<ActionForm action={erase.bind(null,key)} submit="Müşteri verilerini sil" confirm="Müşteri, talepler, randevular, takipler ve izin kayıtları kalıcı olarak silinecek."/>}
    </section>
  </>;
}
