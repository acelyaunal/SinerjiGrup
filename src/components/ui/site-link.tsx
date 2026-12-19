import Link from "next/link";
import type { ComponentProps, ComponentPropsWithoutRef } from "react";

export type SiteLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  href: ComponentProps<typeof Link>["href"];
};

export function SiteLink({ href, ...props }: SiteLinkProps) {
  if (typeof href === "string" && (href.startsWith("#") || href.startsWith("/#"))) {
    return <a href={href} {...props} />;
  }

  return <Link href={href} {...props} />;
}
