import { AdminTable } from "@/features/admin/ui";
import { operators } from "@/features/admin/access";
import { requireAdminSession } from "@/features/admin/session";
import { Heading } from "@/components/ui/typography";
import { channels } from "./model";

export async function Conversion(){
  const {client}=await requireAdminSession(operators);
  const since=new Date(new Date().getTime()-30*86400000).toISOString();
  const results=await Promise.all(Object.entries(channels).map(async([channel,label])=>{
    const [total,won]=await Promise.all([
      client.from("leads").select("id",{head:true,count:"exact"}).eq("intake_channel",channel).eq("legacy_outcome_unknown",false).gte("created_at",since),
      client.from("leads").select("id",{head:true,count:"exact"}).eq("intake_channel",channel).eq("legacy_outcome_unknown",false).eq("stage","completed").gte("created_at",since),
    ]);
    return [label,total.count,won.count] as const;
  }));
  const percent=new Intl.NumberFormat("tr-TR",{style:"percent",maximumFractionDigits:1});
  return <section className="admin-card"><Heading size="title">Son 30 günde alınan talepler</Heading>
    <p>Dönüşüm oranı, tamamlanan taleplerin aynı dönemde alınan taleplere oranıdır.</p>
    <div className="admin-wide"><AdminTable headers={["Kaynak","Talep","Tamamlanan","Dönüşüm"]} rows={results.map(([label,total,won])=>[
      label,total??"—",won??"—",total&&won!==null?percent.format(won/total):"—",
    ])}/></div>
  </section>;
}
