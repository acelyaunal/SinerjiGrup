import Link from "next/link";
import { z } from "zod";
import { ActionForm } from "@/features/admin/action-form";
import { AdminTable,AdminTitle } from "@/features/admin/ui";
import { operators } from "@/features/admin/access";
import { requireAdminSession } from "@/features/admin/session";
import { queryPage } from "@/features/admin/resource-page";
import { Button,ButtonLink } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Heading } from "@/components/ui/typography";
import { moveLead, verifyReferral } from "./actions";
import { channels,formatTime,leadKinds,stages } from "./model";
import { PrivateCustomerSearch } from "./customer-search";
import type { Database } from "@/lib/supabase/database.types";
import "./crm.css";

type Row = Pick<Database["public"]["Tables"]["leads"]["Row"],"id"|"customer_id"|"property_id"|"stage"|"kind"|"intake_channel"|"created_at"|"legacy_outcome_unknown">&{name:string;assigned_to:string|null};
type Query=Record<string,unknown>;
const pageSize=20;

export async function Pipeline({query}:{query:Query}) {
  const {client,role,userId}=await requireAdminSession(operators);
  const admin=role!=="consultant";
  const consultants=admin?await client.from("profiles").select("id,display_name").eq("role","consultant").eq("active",true).order("display_name"):null;
  const names=new Map(consultants?.data?.map(item=>[item.id,item.display_name]));
  const referralRecords=admin?await client.from("crm_referrals").select("id,label,active").order("label").limit(40):null;
  const tasks=await client.from("crm_followups").select("id,customer_id,label,due_at").is("finished_at",null).order("due_at").limit(8);
  const table=query.view==="table";
  const stage=stages.find(([id])=>id===query.stage)?.[0];
  const channel=typeof query.channel==="string"&&Object.hasOwn(channels,query.channel)?query.channel:undefined;
  const assignee=admin&&typeof query.staff==="string"&&(query.staff==="unassigned"||names.has(query.staff))?query.staff:undefined;
  const requestedCustomer=z.uuid().safeParse(query.customer);
  const page=queryPage(query.sayfa);

  function href(change:Record<string,string|undefined>) {
    return "/admin/talepler?"+new URLSearchParams(Object.fromEntries(Object.entries({
      view:table?"table":"board",stage,channel,staff:assignee,customer:requestedCustomer.data,...change,
    }).filter((entry):entry is [string,string]=>Boolean(entry[1]))));
  }
  const rowSchema=z.object({
    id:z.uuid(),customer_id:z.uuid(),property_id:z.uuid().nullable(),
    stage:z.enum(["new","contacted","needs","presented","appointment","met","negotiation","completed","lost"]),
    kind:z.enum(["consultation","service","property_owner","viewing","property_information"]),
    intake_channel:z.string(),created_at:z.string(),legacy_outcome_unknown:z.boolean(),name:z.string(),assigned_to:z.uuid().nullable(),
  });
  async function fetchLeads(column?:typeof stage) {
    const response=await client.rpc("crm_lead_page",{
      p_stage:column,p_channel:channel,p_assignee:assignee==="unassigned"?undefined:assignee,
      p_unassigned:assignee==="unassigned",p_customer:requestedCustomer.data,p_limit:table?pageSize:12,p_offset:table?(page-1)*pageSize:0,
    });
    const result=z.object({rows:z.array(rowSchema),count:z.number().int().nonnegative()}).safeParse(response.data);
    return response.error||!result.success?{rows:[],count:0,error:true}:{...result.data,error:false};
  }
  const panels=await Promise.all(table?[fetchLeads(stage)]:stages.filter(([key])=>!stage||stage===key).map(async([key,title])=>({...await fetchLeads(key),title,key})));
  const customerLink=(row:Row)=><Link href={`/admin/musteriler/${row.customer_id}`} key={row.id}>{row.name}</Link>;
  const origin=(row:Row)=>channels[row.intake_channel as keyof typeof channels]??row.intake_channel;
  const owner=(row:Row)=>{
    const id=row.assigned_to;
    return id?(id===userId?"Size atanmış":names.get(id)??"Atanmış"):"Atanmamış";
  };

  return <><AdminTitle title="CRM talepleri"><ButtonLink href="/admin/musteriler" variant="outline">Müşteriler</ButtonLink></AdminTitle>
    <nav className="admin-toolbar" aria-label="CRM görünümü">
      <Link className="sg-button" data-variant={table?"outline":"primary"} aria-current={!table?"page":undefined} href={href({view:"board"})}>Kanban</Link>
      <Link className="sg-button" data-variant={table?"primary":"outline"} aria-current={table?"page":undefined} href={href({view:"table"})}>Tablo</Link>
    </nav>
    <form className="admin-toolbar" method="get">
      <input type="hidden" name="view" value={table?"table":"board"}/>
      {requestedCustomer.success&&<input type="hidden" name="customer" value={requestedCustomer.data}/>}
      <label>Aşama<select name="stage" defaultValue={stage??""}><option value="">Tümü</option>{stages.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
      <label>Kaynak<select name="channel" defaultValue={channel??""}><option value="">Tümü</option>{Object.entries(channels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
      {admin&&<label>Danışman<select name="staff" defaultValue={assignee??""}><option value="">Tümü</option><option value="unassigned">Atanmamış</option>{consultants?.data?.map(item=><option key={item.id} value={item.id}>{item.display_name}</option>)}</select></label>}
      <Button type="submit">Filtrele</Button><ButtonLink href="/admin/talepler" variant="outline">Filtreleri temizle</ButtonLink>
    </form>
    <details className="admin-card"><summary>Müşteriye göre ara</summary><PrivateCustomerSearch /></details>
    {table?<>{panels[0].error?<p role="alert">Talepler yüklenemedi.</p>:<AdminTable headers={["Müşteri","Talep","Kaynak","Aşama","Danışman","Tarih"]} rows={panels[0].rows.map(row=>[
      customerLink(row),leadKinds[row.kind],origin(row),row.legacy_outcome_unknown?"Eski kayıt · Sonuç belirsiz":stages.find(([key])=>key===row.stage)?.[1]??row.stage,owner(row),formatTime(row.created_at),
    ])}/>}
      {!!panels[0].count&&<nav className="admin-toolbar" aria-label="Talep sayfaları">
        {page>1&&<ButtonLink href={href({sayfa:String(page-1)})} variant="outline">Önceki</ButtonLink>}
        <p>Sayfa {page} · {panels[0].count} talep</p>
        {page*pageSize<panels[0].count&&<ButtonLink href={href({sayfa:String(page+1)})} variant="outline">Sonraki</ButtonLink>}
      </nav>}
    </>:<div className="crm-board" role="region" tabIndex={0} aria-label="Kanban aşamaları">{panels.map((panel,index)=>{
      if(!("title" in panel))return null;
      return <section className="admin-card crm-column" key={index} aria-label={panel.title}>
        <Heading size="title">{panel.title}</Heading>
        {panel.error?<p role="alert">Aşama yüklenemedi.</p>:<><p>{panel.count} talep</p>
          {panel.rows.map(row=><article className="crm-lead" key={row.id}>
            {customerLink(row)}<p>{leadKinds[row.kind]} · {origin(row)}</p><p>{owner(row)}</p>
            <ActionForm action={moveLead.bind(null,row.id)} submit="Aşamayı kaydet">
              <label>Aşama<select name="stage" defaultValue={row.stage}>{stages.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
            </ActionForm>
          </article>)}
          {panel.count>panel.rows.length&&<ButtonLink href={href({view:"table",stage:panel.key})} variant="text">Tümünü tabloda aç</ButtonLink>}
        </>}
      </section>;
    })}</div>}
    {!!tasks.data?.length&&<section className="admin-card">
      <Heading size="title">Açık takipler</Heading><ul className="admin-list">
        {tasks.data.map(task=><li key={task.id}><Link href={`/admin/musteriler/${task.customer_id}`}>{task.label}</Link> · {formatTime(task.due_at)}</li>)}
      </ul>
    </section>}
    {admin&&<details className="admin-card"><summary>Doğrulanmış yönlendirme kaynakları</summary>
      <p>Kurum veya kanalın doğrulamasını kurum dışındaki güvenilir kaynaktan yaptıktan sonra kişisel veri içermeyen bir kanıt referansı kaydedin.</p>
      {referralRecords?.error?<p role="alert">Kaynaklar yüklenemedi.</p>:<ul>{referralRecords?.data?.map(row=><li key={row.id}>{row.label} · {row.active?"Aktif":"Pasif"}</li>)}</ul>}
      <ActionForm action={verifyReferral} submit="Doğrulanmış kaynağı kaydet">
        <FormField id="crm-referral-label" name="label" label="Kaynak adı" maxLength={120} required />
        <FormField id="crm-referral-evidence" name="evidence" label="Kişisel veri içermeyen kanıt referansı" maxLength={160} required />
      </ActionForm>
    </details>}
  </>;
}
