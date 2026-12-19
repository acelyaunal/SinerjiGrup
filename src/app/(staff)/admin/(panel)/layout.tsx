import Link from "next/link";
import type { ReactNode } from "react";
import { company } from "@/config/company";
import { Button } from "@/components/ui/button";
import { canAccess, roleLabels, sections } from "@/features/admin/access";
import { requireAdminSession } from "@/features/admin/session";
import { adminLogout } from "@/features/admin/auth-actions";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const session = await requireAdminSession();
  return <div className="admin-frame">
    <a className="sg-skip" href="#admin-main">Ana içeriğe geç</a>
    <aside className="admin-sidebar">
      <Link className="admin-wordmark" href="/admin">{company.brandName}</Link>
      <p>{roleLabels[session.role]}</p>
      <nav aria-label="Yönetim menüsü">
        <Link href="/admin">Genel bakış</Link>
        {sections.filter((section) => canAccess(section, session.role)).map((section) => <Link key={section.slug} href={`/admin/${section.slug}`}>{section.title}</Link>)}
      </nav>
      <form action={adminLogout}><Button type="submit">Oturumu kapat</Button></form>
    </aside>
    <main id="admin-main" tabIndex={-1} className="admin-main">{children}</main>
  </div>;
}
