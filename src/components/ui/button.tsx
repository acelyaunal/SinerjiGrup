import type { ComponentPropsWithoutRef } from "react";
import { SiteLink, type SiteLinkProps } from "./site-link";

type Variant = "primary" | "outline" | "text";
type ButtonStyle = { variant?: Variant };

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ComponentPropsWithoutRef<"button"> & ButtonStyle) {
  return <button type={type} className={`sg-button ${className}`} data-variant={variant} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: SiteLinkProps & ButtonStyle) {
  return <SiteLink className={`sg-button ${className}`} data-variant={variant} {...props} />;
}
