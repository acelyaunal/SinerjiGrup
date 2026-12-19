import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";
import { hasLocalListingSession, localListingEnabled } from "@/features/admin/local-listings";
import { signInLocally } from "../actions";
import "@/features/admin/admin.css";

export const metadata = { title: "İlan paneline giriş", robots: { index: false, follow: false } };

export default async function StaffLogin({ searchParams }: { searchParams: Promise<{ hata?: string }> }) {
  if (!(await localListingEnabled())) redirect("/admin/login");
  if (await hasLocalListingSession()) redirect("/personel");
  const { hata } = await searchParams;

  return <main className="admin admin-login"><div className="admin-login-inner">
    <p className="admin-wordmark">Sinerji Group</p>
    <h1>İlan paneline giriş</h1>
    <form action={signInLocally} className="admin-form local-listing-form">
      <label htmlFor="local-password">Panel şifresi</label>
      <input id="local-password" name="password" type="password" autoComplete="current-password" required maxLength={256} />
      {hata && <p role="alert">Şifre yanlış. Tekrar deneyin.</p>}
      <Button type="submit">Giriş yap</Button>
    </form>
  </div></main>;
}
