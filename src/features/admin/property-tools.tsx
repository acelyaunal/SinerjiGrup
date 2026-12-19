"use client";
import { useActionState, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { importProperties } from "./property-actions";
import { AdminTable } from "./ui";

export function CsvImport() {
  const [state, submit, pending] = useActionState(importProperties,{});
  const [csv,setCsv] = useState("");
  const [previewCsv,setPreviewCsv] = useState("");
  const token = previewCsv === csv ? state.token : undefined;
  return <form className="admin-form" action={submit} onSubmit={() => setPreviewCsv(csv)}>
    <label>CSV dosyası<input type="file" accept=".csv,text/csv" onChange={async(event)=>{
      const file=event.currentTarget.files?.[0];
      if (file) setCsv(file.size > 150000 ? " ".repeat(150001) : await file.text());
    }} /></label>
    <FormField id="csv" name="csv" label="CSV içeriği" value={csv} onChange={(event)=>setCsv(event.target.value)} multiline required />
    {token && <input type="hidden" name="confirm_token" value={token} />}
    {state.message && <p role="status" className={state.ok?"admin-toast":"admin-notice"}>{state.message}</p>}
    {token && state.rows && <AdminTable headers={["Başlık","Referans","Slug","Fiyat"]} rows={state.rows} />}
    <Button type="submit" disabled={pending}>{pending?"İşleniyor…":token?"Taslakları oluştur":"CSV’yi önizle"}</Button>
  </form>;
}

export function PropertyUpload({ id, title, kind = "image" }: { id: string; title: string; kind?: "image" | "video" }) {
  const router = useRouter();
  const mediaLabel = kind === "video" ? "Video" : "Fotoğraf";
  const [message,setMessage] = useState("");
  const [pending,setPending] = useState(false);
  const [progress,setProgress] = useState<number | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const image = data.get("image");
    if (!(image instanceof File) || image.size === 0 || image.size > 4_000_000) {setMessage("4 MB’ı aşmayan bir dosya seçin.");return;}
    setPending(true);
    setProgress(null);
    setMessage("");
    try {
      const status = await new Promise<number>((resolve, reject) => {
        const upload = new XMLHttpRequest();
        upload.open("POST", `/api/staff/properties/${id}/${kind}`);
        upload.timeout = 40_000;
        upload.setRequestHeader("Content-Type", image.type);
        upload.setRequestHeader("X-Image-Alt", encodeURIComponent(String(data.get("alt") ?? "").trim() || title));
        upload.upload.onprogress = event => { if (event.lengthComputable) setProgress(Math.round(event.loaded / event.total * 100)); };
        upload.onload = () => resolve(upload.status);
        upload.onerror = upload.ontimeout = upload.onabort = () => reject(new Error("Upload unavailable"));
        upload.send(image);
      });
      const ok = status >= 200 && status < 300;
      setMessage(ok ? `${mediaLabel} özel olarak yüklendi.` : status === 503 ? "ImageKit yapılandırılmadı." : "Dosya yüklenemedi. Türü, boyutu ve erişiminizi kontrol edin.");
      if (ok) { form.reset(); router.refresh(); }
    } catch {setMessage("Yükleme bağlantısı kesildi.");}
    finally{setPending(false);}
  }
  return <form className="admin-form" onSubmit={submit} encType="multipart/form-data" method="post">
    <label>{mediaLabel}<input name="image" type="file" accept={kind === "video" ? "video/mp4" : "image/jpeg,image/png,image/webp"} required /></label>
    <FormField id={`${kind}-alt`} name="alt" label={`${mediaLabel} açıklaması (isteğe bağlı)`} maxLength={300} />
    <Button type="submit" disabled={pending}>{pending ? "Yükleniyor…" : `${mediaLabel} yükle`}</Button>
    {pending && <progress aria-label="Dosya aktarımı" value={progress ?? undefined} max={100} />}
    {pending && progress === 100 && <p>Dosya sunucuda doğrulanıyor.</p>}
    <p role="status">{message}</p>
  </form>;
}
