import type { ComponentPropsWithoutRef } from "react";

type HeadingProps = ComponentPropsWithoutRef<"h2"> & {
  as?: "h1" | "h2" | "h3" | "h4";
  size?: "display" | "section" | "title";
};

export function Heading({ as: Tag = "h2", size = "section", className = "", ...props }: HeadingProps) {
  return <Tag className={`sg-heading ${className}`} data-size={size} {...props} />;
}

export function Text({ className = "", ...props }: ComponentPropsWithoutRef<"p">) {
  return <p className={`sg-text ${className}`} {...props} />;
}
