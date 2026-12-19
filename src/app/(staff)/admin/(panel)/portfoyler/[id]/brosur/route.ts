import { z } from "zod";
import { operators } from "@/features/admin/access";
import { generateBrochure } from "@/features/property/brochure";
import { authorizeStaff } from "@/lib/supabase/staff";

export const runtime="nodejs";
const headers={"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow"};

export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}) {
  const session=await authorizeStaff(operators);
  const parsed=z.uuid().safeParse((await params).id);
  if(session.status!==200||!parsed.success)return new Response(null,{status:session.status===200?404:session.status,headers});
  const row=await session.client.from("properties").select("*").eq("id",parsed.data).maybeSingle();
  if(row.error||!row.data)return new Response(null,{status:row.error?503:404,headers});
  const property=row.data;
  const [type,district]=await Promise.all([
    session.client.from("property_types").select("name").eq("id",property.type_id).single(),
    session.client.from("districts").select("name").eq("id",property.district_id).single(),
  ]);
  if(!type.data||!district.data)return new Response(null,{status:503,headers});
  const base={
    slug:property.slug,reference:property.reference,title:property.title,description:property.description,deal:property.deal,status:property.status,origin:"verified" as const,
    district:district.data.name,neighborhood:"",price:property.price,grossArea:property.gross_area,images:[],features:[],
    listedAt:property.created_at,
  };
  // The category lookup is constrained by the database and linked to the record’s kind.
  const pdf=await generateBrochure({...base,kind:property.kind,category:type.data.name} as Parameters<typeof generateBrochure>[0], {staffPreview:true});
  return new Response(new Uint8Array(pdf),{headers:{...headers,"Content-Type":"application/pdf","Content-Disposition":`attachment; filename="${property.slug}-onizleme.pdf"`}});
}
