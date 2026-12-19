import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui/button";
import { Heading } from "@/components/ui/typography";
import { formatPrice } from "@/features/property/model";
import { operators } from "./access";
import { csvFields } from "./property-input";
import { CsvImport } from "./property-tools";
import { queryPage,searchText } from "./resource-page";
import { requireAdminSession } from "./session";
import { AdminTable,AdminTitle } from "./ui";

export async function PropertyList({query}:{query:Record<string,unknown>}){
  const {client,role}=await requireAdminSession(operators);
  const admin=role!=="consultant";
  const q=searchText(query.q),page=queryPage(query.sayfa),size=20;
  let request=client.from("properties").select("id,title,reference,status,price,deal",{count:"exact"});
  if(q)request=request.ilike("title",`%${q}%`);
  const records=await request.order("created_at",{ascending:false}).order("id").range((page-1)*size,page*size-1);
  const href=(number:number)=>`/admin/portfoyler?${new URLSearchParams({sayfa:String(number),...(q?{q}:{})})}`;
  return <><AdminTitle title="Portföyler"><div className="admin-toolbar">
    <ButtonLink href="/admin/portfoyler/yeni">Yeni ilan</ButtonLink>
    {admin&&<Link className="sg-button" data-variant="outline" href="/admin/portfoyler/disari-aktar" prefetch={false} download>CSV dışa aktar</Link>}
  </div></AdminTitle>
  <form className="admin-toolbar" method="get"><label>İlan başlığı<input type="search" name="q" maxLength={80} defaultValue={q}/></label><Button type="submit">Ara</Button>{q&&<ButtonLink href="/admin/portfoyler" variant="outline">Temizle</ButtonLink>}</form>
  {records.error?<p role="alert">Portföyler yüklenemedi.</p>:<AdminTable headers={["İlan","Referans","İşlem","Durum","Fiyat"]}
    rows={(records.data??[]).map(row=>[<Link key={row.id} href={`/admin/portfoyler/${row.id}`}>{row.title}</Link>,row.reference,row.deal,row.status,formatPrice.format(row.price)])}/>}
  {!!records.count&&<nav className="admin-toolbar" aria-label="Portföy sayfaları">{page>1&&<ButtonLink href={href(page-1)} variant="outline">Önceki</ButtonLink>}
    <p>Sayfa {page} · {records.count} ilan</p>{page*size<records.count&&<ButtonLink href={href(page+1)} variant="outline">Sonraki</ButtonLink>}</nav>}
  {admin&&process.env.ADMIN_LOGIN_RATE_SECRET&&<section className="admin-card"><Heading size="title">CSV içe aktar</Heading>
    <p>Şirket kaydınızdan veya yetkili bir aktarım dosyasından hazırlanmış CSV kullanın. En fazla 100 kayıt bir seferde taslak olarak eklenir.</p>
    <a className="sg-button" data-variant="outline" download="sinerji-ilan-sablonu.csv" href={`data:text/csv;charset=utf-8,${encodeURIComponent(csvFields.join(",") + "\n")}`}>CSV şablonunu indir</a><CsvImport /></section>}
  </>;
}
