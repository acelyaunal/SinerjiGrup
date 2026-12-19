import type { SiteLinkProps } from "@/components/ui/site-link";
import { NavLinks } from "./nav-links";

export type NavItem = { href: SiteLinkProps["href"]; label: string; current?: boolean };

export function DesktopNavigation({ items }: { items: readonly NavItem[] }) {
  return <nav className="sg-desktop-nav" aria-label="Ana menü"><NavLinks items={items} /></nav>;
}
