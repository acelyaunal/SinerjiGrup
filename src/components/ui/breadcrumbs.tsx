import { entityUrl, JsonLd, PageEntity } from "@/lib/seo/schema";
import { SiteLink } from "@/components/ui/site-link";
import type { NavItem } from "@/components/layout/navigation";

export function Breadcrumbs({ ancestors, current, path, showNavigation = false }: { ancestors: readonly NavItem[]; current: string; path?: string; showNavigation?: boolean }) {
  const url = path && entityUrl(path);
  return (<>
    {showNavigation && <nav className="sg-breadcrumbs" aria-label="Konum yolu">
      <ol>
        {ancestors.map(({ href, label }) => (
          <li key={label}><SiteLink href={href}>{label}</SiteLink><span aria-hidden="true">/</span></li>
        ))}
        <li aria-current="page">{current}</li>
      </ol>
    </nav>}
    {url && path && <><PageEntity path={path} name={current} /><JsonLd data={{ "@type": "BreadcrumbList", "@id": url + "#breadcrumbs",
      itemListElement: [...ancestors.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.label, item: typeof item.href === "string" ? entityUrl(item.href) : undefined })),
        { "@type": "ListItem", position: ancestors.length + 1, name: current, item: url }] }} /></>}
    </>
  );
}
