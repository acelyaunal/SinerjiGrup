import type { ReactNode } from "react";
import "@/styles/design-system.css";
import "@/features/home/home.css";

export default function StaffLayout({ children }: { children: ReactNode }) {
  return <div className="sg-theme home-site">{children}</div>;
}
