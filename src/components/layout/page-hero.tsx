import Image from "next/image";
import type { ReactNode } from "react";

export function PageHero({ className = "", image, children }: {
  className?: string;
  image?: "architecture";
  children: ReactNode;
}) {
  return <header className={`sg-page-hero ${image === "architecture" ? "sg-architecture-hero " : ""}${className}`}>
    {image === "architecture" && <Image src="/media/iletisim-mimari.webp" alt="" fill loading="eager"
      fetchPriority="high" sizes="(min-width: 48rem) 71vw, 100vw" />}
    {children}
  </header>;
}
