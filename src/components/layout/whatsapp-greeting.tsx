"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function WhatsAppGreeting({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const widget = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const show = window.setTimeout(() => setVisible(true), 650);
    const hide = window.setTimeout(() => {
      if (document.activeElement !== closeButton.current) setVisible(false);
    }, 6650);

    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  return <div className="sg-whatsapp-widget" ref={widget}>
    {visible && <div className="sg-whatsapp-greeting">
      <p>Merhaba! Size nasıl yardımcı olabiliriz?</p>
      <button type="button" ref={closeButton} aria-label="Karşılama mesajını kapat" onClick={() => {
        widget.current?.querySelector("a")?.focus();
        setVisible(false);
      }}>×</button>
    </div>}
    {children}
  </div>;
}
