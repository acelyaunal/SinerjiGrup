import { administrators } from "@/features/admin/access";
import { csvFields, escapeCsv } from "@/features/admin/property-input";
import { authorizeStaff } from "@/lib/supabase/staff";

export async function GET() {
  const headers={"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow"};
  const session=await authorizeStaff(administrators);
  if(session.status!==200)return new Response(null,{status:session.status,headers});
  const rows:string[]=[csvFields.join(",")];
  for(let start=0;;start+=500){
    const response=await session.client.from("properties").select("title,slug,reference,description,type_id,district_id,deal,price,gross_area").order("id").range(start,start+499);
    if(response.error)return new Response("Dışa aktarma tamamlanamadı.",{status:503,headers});
    rows.push(...response.data.map(row=>csvFields.map(key=>escapeCsv(row[key])).join(",")));
    if(response.data.length<500)break;
    if(start>=9500)return new Response("Dışa aktarma sınırı 10.000 kayıttır.",{status:422,headers});
  }
  return new Response("\uFEFF"+rows.join("\r\n"),{headers:{...headers,"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="sinerji-portfoy.csv"'}});
}
