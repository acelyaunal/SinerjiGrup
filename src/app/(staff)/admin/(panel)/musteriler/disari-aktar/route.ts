import { parseSiteUrl } from "@/lib/validation/site-url";
import { z } from "zod";
import { administrators } from "@/features/admin/access";
import { escapeCsv } from "@/features/admin/property-input";
import { authorizeStaff } from "@/lib/supabase/staff";

const schema=z.array(z.object({name:z.string(),phone:z.string().nullish(),email:z.string().nullish(),type:z.string().nullish()}));
const privateHeaders={"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff"};

export async function POST(request:Request) {
  const host=request.headers.get("host");
  const origin=parseSiteUrl(process.env.SITE_URL)?.origin??(host&&`${new URL(request.url).protocol}//${host}`);
  if(!origin||request.headers.get("origin")!==origin)return new Response(null,{status:403,headers:privateHeaders});
  const session=await authorizeStaff(administrators);
  if(session.status!==200)return new Response(null,{status:session.status,headers:privateHeaders});
  const result=await session.client.rpc("crm_export_customers");
  const parsed=schema.safeParse(result.data);
  if(result.error||!parsed.success)return new Response("Dışa aktarma tamamlanamadı.",{status:422,headers:privateHeaders});
  const records=parsed.data.map(item=>[item.name,item.phone,item.email,item.type].map(escapeCsv).join(","));
  return new Response("\uFEFF"+["Ad,Telefon,E-posta,Müşteri türü",...records].join("\r\n"),{
    headers:{...privateHeaders,"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="sinerji-musteriler.csv"'},
  });
}
