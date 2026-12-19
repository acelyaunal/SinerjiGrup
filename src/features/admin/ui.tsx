import type { ReactNode } from "react";
import { Heading } from "@/components/ui/typography";

export function AdminTitle({ title, children }: { title: string; children?: ReactNode }) {
  return <header className="admin-title"><Heading as="h1">{title}</Heading>{children}</header>;
}

export function AdminTable({ headers, rows }: { headers: string[]; rows: ReactNode[][] }) {
  if (!rows.length) return <p className="admin-notice">Bu görünümde kayıt bulunmuyor.</p>;
  return <div className="admin-table" tabIndex={0} role="region" aria-label="Kayıt tablosu"><table>
    <thead><tr>{headers.map((header, column) => <th key={column} scope="col">{header}</th>)}</tr></thead>
    <tbody>{rows.map((row, index) => <tr key={index}>{row.map((value, column) => <td key={column}>{value}</td>)}</tr>)}</tbody>
  </table></div>;
}
