import Image from "next/image";

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return <span className="sg-brand-logo">
    <Image src={compact ? "/media/brand/sinop-sinerji-yildirim.webp" : "/media/brand/sinop-sinerji-transparent.webp"} alt="Sinop Sinerji Danışmanlık"
      width={480} height={compact ? 172 : 240} unoptimized />
  </span>;
}
