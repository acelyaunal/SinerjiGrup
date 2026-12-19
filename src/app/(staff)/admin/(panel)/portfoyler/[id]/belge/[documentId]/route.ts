import { z } from "zod";
import { administrators } from "@/features/admin/access";
import { authorizeStaff } from "@/lib/supabase/staff";

const ids=z.object({id:z.uuid(),documentId:z.uuid()});
const headers={"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff"};

export async function GET(_request:Request,{params}:{params:Promise<{id:string;documentId:string}>}){
  const session=await authorizeStaff(administrators);
  if(session.status!==200)return new Response(null,{status:session.status,headers});
  const parsed=ids.safeParse(await params);
  if(!parsed.success)return new Response(null,{status:404,headers});
  const record=await session.client.from("property_documents").select("object_key").eq("property_id",parsed.data.id).eq("id",parsed.data.documentId).eq("kind","authorization").maybeSingle();
  if(record.error||!record.data)return new Response(null,{status:record.error?503:404,headers});
  const file=await session.client.storage.from("property-private").download(record.data.object_key);
  if(file.error||!file.data)return new Response(null,{status:404,headers});
  return new Response(file.data,{headers:{...headers,"Content-Type":"application/octet-stream","Content-Disposition":'attachment; filename="yetki-belgesi.pdf"'}});
}
