"use client";

import { usePathname } from "next/navigation";
import { SiteLink } from "@/components/ui/site-link";
import type { NavItem } from "./navigation";

export function NavLinks({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();
  return <ul className="sg-nav-links">
    {items.map(({ href, label, current }) => {
      const exact = current || pathname === href;
      const section = typeof href === "string" && href !== "/" &&
        (pathname.startsWith(href + "/") || (href === "/gayrimenkul" && pathname.startsWith("/portfoy/")) ||
          (href === "/bilgi-merkezi" && /^\/(rehber|piyasa-analizleri)(\/|$)/.test(pathname)));
      return <li key={label}><SiteLink href={href} aria-current={exact ? "page" : section ? "location" : undefined}>{label}</SiteLink></li>;
    })}
  </ul>;
}
