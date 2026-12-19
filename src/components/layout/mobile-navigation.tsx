"use client";

import { useRef } from "react";
import { ButtonLink } from "@/components/ui/button";
import type { NavItem } from "./navigation";
import { NavLinks } from "./nav-links";

export function MobileNavigation({ items, action }: { items: readonly NavItem[]; action?: NavItem }) {
  const details = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);

  function close() {
    if (details.current?.open) {
      details.current.open = false;
      summary.current?.focus();
    }
  }

  return (
    <details className="sg-mobile-nav" ref={details} onKeyDown={(event) => {
      if (event.key === "Escape" && details.current?.open) {
        event.preventDefault();
        close();
      }
    }}>
      <summary ref={summary}>Menü <span className="sg-menu-icon" aria-hidden="true" /></summary>
      <nav aria-label="Ana menü" onClick={(event) => {
        if (details.current && event.target instanceof Element && event.target.closest("a")) {
          details.current.open = false;
        }
      }}>
        <NavLinks items={items} />
        {action && <ButtonLink className="sg-mobile-action" href={action.href}>{action.label}</ButtonLink>}
      </nav>
    </details>
  );
}
