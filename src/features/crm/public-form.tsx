"use client";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import type { PublicChannel } from "./model";
import { publicInquiry } from "./public-action";
import type { CrmNotice } from "./public-policy";

export function PublicInquiryForm({policy,channel,property}:{policy:CrmNotice;channel:PublicChannel;property?:string}){
  const [result,action,pending]=useActionState(publicInquiry.bind(null,channel,property),{});
  if(result.ok)return <p role="status">{result.message}</p>;
  return <form className="home-consultation-form" action={action}>
    <input type="hidden" name="version" value={policy.version} />
    <div hidden><label>Web sitesi<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
    <FormField id="crm-name" name="name" label="Adınız" maxLength={120} autoComplete="name" required />
    <FormField id="crm-email" name="email" label="E-posta" type="email" maxLength={254} autoComplete="email" hint="E-posta veya telefon alanından en az birini doldurun." />
    <FormField id="crm-phone" name="phone" label="Telefon" type="tel" maxLength={30} autoComplete="tel" hint="Uluslararası biçim. Örneğin +90 ile başlayın." />
    <FormField id="crm-message" name="message" label="Talebiniz" multiline required minLength={4} maxLength={1600}
      hint="Kimlik, tapu belgesi veya açık adres paylaşmayın." />
    <details><summary>Kişisel verilerin işlenmesine ilişkin aydınlatma metni</summary><p style={{whiteSpace:"pre-wrap"}}>{policy.notice}</p></details>
    {policy.marketingLabel&&policy.marketingText&&<>
      <details><summary>İsteğe bağlı pazarlama izni metni</summary><p style={{whiteSpace:"pre-wrap"}}>{policy.marketingText}</p></details>
      <label><input type="checkbox" name="marketing" /> {policy.marketingLabel} (isteğe bağlı)</label>
    </>}
    <Button type="submit" disabled={pending}>{pending?"Gönderiliyor…":"Talebi gönder"}</Button>
    <p role="status">{result.message}</p>
  </form>;
}
