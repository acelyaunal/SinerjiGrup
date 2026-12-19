import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";
import { hasLocalListingSession, localListingEnabled } from "@/features/admin/local-listings";
import { listLocalListings, saveLocalListing, signOutLocally } from "./actions";
import "@/features/admin/admin.css";

export const metadata = { title: "Yeni ilan", robots: { index: false, follow: false } };

const errors = {
  bilgi: "Başlık, konum, fiyat ve açıklamayı kontrol edin.",
  gorsel: "En fazla 2 MB boyutunda geçerli bir JPEG, PNG veya WebP seçin.",
  kayit: "Taslak kaydedilemedi. Tekrar deneyin.",
};

export default async function StaffListings({ searchParams }: { searchParams: Promise<{ hata?: string; kaydedildi?: string }> }) {
  if (!(await localListingEnabled())) redirect("/admin");
  if (!(await hasLocalListingSession())) redirect("/personel/giris");
  const [{ hata, kaydedildi }, drafts] = await Promise.all([searchParams, listLocalListings()]);
  const error = hata && Object.hasOwn(errors, hata) ? errors[hata as keyof typeof errors] : undefined;

  return <main className="admin admin-login"><div className="admin-login-inner">
    <form action={signOutLocally}><Button variant="outline" type="submit">Çıkış yap</Button></form>
    <h1>Yeni ilan ekle</h1>
    <p>İlanı bu bilgisayarda taslak olarak kaydedin. Yerel taslaklar yalnızca bu panelde tutulur.</p>
    <p role="status">{kaydedildi && "İlan taslağı kaydedildi. "}Toplam {drafts.length} yerel taslak.</p>
    <form action={saveLocalListing} className="admin-form local-listing-form">
      {error && <p role="alert">{error}</p>}
      <label htmlFor="listing-title">İlan başlığı</label>
      <input id="listing-title" name="title" required minLength={3} maxLength={120} />
      <label htmlFor="listing-transaction">İşlem türü</label>
      <select id="listing-transaction" name="transaction"><option>Satılık</option><option>Kiralık</option></select>
      <label htmlFor="listing-price">Fiyat (TL)</label>
      <input id="listing-price" name="price" inputMode="numeric" pattern="[1-9][0-9]{0,11}" required />
      <label htmlFor="listing-location">İlçe veya mahalle</label>
      <input id="listing-location" name="location" required minLength={2} maxLength={120} />
      <label htmlFor="listing-description">Açıklama</label>
      <textarea id="listing-description" name="description" rows={5} required minLength={10} maxLength={4000} />
      <label htmlFor="listing-photo">Fotoğraf (isteğe bağlı, en fazla 2 MB)</label>
      <input id="listing-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" />
      <Button type="submit">Taslağı kaydet</Button>
    </form>
    {drafts.length > 0 && <section>
      <h2>Kaydedilen taslaklar</h2>
      <ul>{drafts.map((draft) => <li key={draft.id}>
        <details><summary>{draft.title} · {draft.transaction}</summary>
          <p>{draft.location} · {Number(draft.price).toLocaleString("tr-TR")} TL</p>
          <p>{draft.description}</p>
          {draft.photo && <p>1 fotoğraf kaydedildi.</p>}
        </details>
      </li>)}</ul>
    </section>}
  </div></main>;
}
