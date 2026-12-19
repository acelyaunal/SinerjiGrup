import { SiteLink } from "@/components/ui/site-link";

export function TabNav({ label, items, current, className = "" }: {
  label: string;
  items: readonly { href: string; label: string }[];
  current?: string;
  className?: string;
}) {
  return <nav className={`sg-tab-nav ${className}`} aria-label={label}>
    <ul>{items.map(({ href, label }) => <li key={href}>
      <SiteLink href={href} aria-current={current === href ? "page" : current?.startsWith(href + "/") ? "location" : undefined}>
        {label}
      </SiteLink>
    </li>)}</ul>
  </nav>;
}
