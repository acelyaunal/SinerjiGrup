import { z } from "zod";
import { operators } from "@/features/admin/access";
import { appointmentCalendar } from "@/features/crm/model";
import { authorizeStaff } from "@/lib/supabase/staff";

const privateHeaders={"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow"};

export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
  const session=await authorizeStaff(operators);
  if(session.status!==200)return new Response(null,{status:session.status,headers:privateHeaders});
  const id=z.uuid().safeParse((await params).id);
  if(!id.success)return new Response(null,{status:404,headers:privateHeaders});
  const booking=await session.client.from("appointments").select("id,starts_at,ends_at,state").eq("id",id.data).maybeSingle();
  if(booking.error||!booking.data)return new Response(null,{status:booking.error?503:404,headers:privateHeaders});
  return new Response(appointmentCalendar(booking.data),{headers:{...privateHeaders,"Content-Type":"text/calendar; charset=utf-8","Content-Disposition":'attachment; filename="sinerji-randevu.ics"'}});
}
