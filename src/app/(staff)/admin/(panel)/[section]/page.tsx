import { notFound } from "next/navigation";
import { sections } from "@/features/admin/access";
import { Dashboard } from "@/features/admin/dashboard";
import { Pipeline } from "@/features/crm/pipeline";
import { Conversion } from "@/features/crm/conversion";
import { PropertyList } from "@/features/admin/property-list";
import { ResourcePage } from "@/features/admin/resource-page";
import { requireAdminSession } from "@/features/admin/session";

export default async function AdminSectionPage({params,searchParams}:{params:Promise<{section:string}>;searchParams:Promise<Record<string,unknown>>}){
  const {section}=await params;
  const match=sections.find(item=>item.slug===section);
  if(!match)notFound();
  if(section==="raporlar"){
    await requireAdminSession(match.roles);
    return <><Dashboard report /><Conversion /></>;
  }
  const query=await searchParams;
  if(section==="talepler")return <Pipeline query={query}/>;
  return section==="portfoyler"?<PropertyList query={query}/>:<ResourcePage section={match} query={query}/>;
}
