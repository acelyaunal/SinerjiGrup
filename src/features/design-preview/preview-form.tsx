"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";

export function PreviewForm() {
  const [status, setStatus] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("Örnek form doğrulandı. Veriler tarayıcıda kaldı.");
  }

  return (
    <>
      <form className="preview-form" onSubmit={submit} onChange={() => setStatus("")}>
        <FormField id="preview-email" label="E-posta" type="email" autoComplete="off" required hint="Örnek adres kullanın." />
        <FormField id="preview-message" label="Mesaj" multiline required />
        <Button type="submit">Formu doğrula</Button>
        <p role="status">{status}</p>
      </form>
      <div className="preview-invalid">
        <FormField id="preview-invalid-email" label="Hatalı alan örneği" type="email" defaultValue="geçersiz-adres" error="Geçerli bir e-posta adresi girin." />
      </div>
    </>
  );
}
