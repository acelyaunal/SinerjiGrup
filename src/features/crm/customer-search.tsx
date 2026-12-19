"use client";
import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { searchCustomers } from "./actions";

export function PrivateCustomerSearch() {
  const [state,action,pending]=useActionState(searchCustomers,{});
  return <form action={action} className="admin-form">
    <FormField id="crm-private-search" name="term" type="search" label="Ad, e-posta veya telefonla ara" minLength={2} maxLength={80} required />
    <Button type="submit" disabled={pending}>{pending?"Aranıyor…":"Müşteri ara"}</Button>
    {state.message&&<p role="status">{state.message}</p>}
    {!!state.items?.length&&<ul className="admin-list">{state.items.map(item=><li key={item.id}>
      <Link href={`/admin/musteriler/${item.id}`}>{item.name}</Link>
    </li>)}</ul>}
  </form>;
}
