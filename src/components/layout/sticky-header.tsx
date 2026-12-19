"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function StickyHeader({ children }: { children: ReactNode }) {
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = header.current;
    if (!element) return;

    let compact = false;
    function update() {
      // Separate thresholds absorb the height change as the page scrolls.
      const next = window.scrollY > (compact ? 48 : 120);
      if (next !== compact) {
        compact = next;
        element?.toggleAttribute("data-compact", compact);
      }
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("pageshow", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("pageshow", update);
    };
  }, []);

  return <header className="sg-header sg-sticky-header" ref={header}>{children}</header>;
}
