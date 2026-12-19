"use client";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { adminLogin } from "@/features/admin/auth-actions";

export function AdminLoginForm() {
  const [message, action, pending] = useActionState(adminLogin, "", "/admin/login");
  return <form action={action} className="admin-form">
    <FormField id="email" name="email" label="E-posta" type="email" autoComplete="username" required />
    <FormField id="password" name="password" label="Parola" type="password" autoComplete="current-password" required />
    <Button type="submit" disabled={pending}>{pending ? "Oturum açılıyor…" : "Oturum aç"}</Button>
    <p role="status">{message}</p>
  </form>;
}
