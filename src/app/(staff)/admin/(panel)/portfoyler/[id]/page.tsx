import { notFound } from "next/navigation";
import { z } from "zod";
import { ButtonLink } from "@/components/ui/button";
import { Heading } from "@/components/ui/typography";
import { operators } from "@/features/admin/access";
import { ActionForm } from "@/features/admin/action-form";
import { assignConsultant, changePropertyStatus, reorderImage, uploadAuthorization } from "@/features/admin/property-actions";
import { PropertyForm } from "@/features/admin/property-form";
import { PropertyUpload } from "@/features/admin/property-tools";
import { requireAdminSession } from "@/features/admin/session";
import { AdminTable, AdminTitle } from "@/features/admin/ui";
import { privateVideoUrl } from "@/lib/imagekit/video";
import { imagekitUploadConfig } from "@/lib/imagekit/upload";
import { formatPrice } from "@/features/property/model";

export default async function EditProperty({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  if(!z.uuid().safeParse(id).success) notFound();
  const {client,role}=await requireAdminSession(operators);
  const admin=role!=="consultant";
  const property=await client.from("properties").select("*").eq("id",id).maybeSingle();
  if(property.error) return <p role="alert">İlan yüklenemedi.</p>;
  if(!property.data) notFound();
  const row=property.data;
  const [types,districts,history,images,consultants,documents,video]=await Promise.all([
    client.from("property_types").select("id,name").order("name"),
    client.from("districts").select("id,name").order("name"),
    client.from("property_price_history").select("previous_price,next_price,created_at").eq("property_id",id).order("created_at",{ascending:false}).limit(20),
    client.from("property_images").select("id,position,alt").eq("property_id",id).eq("purpose","gallery").order("position"),
    admin?client.from("consultants").select("id,public_name").order("public_name"):null,
    admin?client.from("property_documents").select("id,created_at").eq("property_id",id).eq("kind","authorization"):null,
    client.from("property_images").select("alt,media_id").eq("property_id",id).eq("purpose","video").eq("position",0).maybeSingle(),
  ]);
  const edit=admin||row.status==="draft";
  const videoMedia = video.data ? await client.from("media").select("storage_path").eq("id", video.data.media_id).maybeSingle() : null;
  const videoUrl = videoMedia?.data ? privateVideoUrl(id, videoMedia.data.storage_path) : undefined;
  return <><AdminTitle title={row.title}>
    <ButtonLink href="/admin/portfoyler" variant="outline">Portföyler</ButtonLink>
    <a href={`/admin/portfoyler/${id}/brosur`} className="sg-button" data-variant="outline">Önizleme PDF’ini indir</a>
  </AdminTitle>
  <p className="admin-notice">Halka açık ilan yayını kapalı. Resmî EİDS doğrulaması ve işletme yetkilendirmesi henüz tamamlanmadı. <a href="https://eids.ticaret.gov.tr/">Resmî EİDS portalı</a></p>
  <div className="admin-listing-editor">
    <div className="admin-card"><Heading size="title">İlan bilgileri</Heading>
      {edit&&!types.error&&!districts.error?<PropertyForm row={row} types={types.data??[]} districts={districts.data??[]} />:<p>{edit?"İlan seçenekleri alınamadı.":"Bu durumdaki ilan salt okunur."}</p>}
    </div>
  <section className="admin-card" id="fotograflar" tabIndex={-1}><Heading size="title">İlan fotoğrafları</Heading>
    {row.status === "draft" && (imagekitUploadConfig()
      ? <><p>JPEG, PNG veya WebP biçiminde, en fazla 4 MB boyutunda fotoğraf ekleyin. İlk fotoğraf kapak olarak kullanılır.</p><PropertyUpload id={id} title={row.title} /></>
      : <p role="status">Fotoğraf yüklemek için ImageKit bağlantısı yapılandırılmalıdır.</p>)}
    {!images.error && !images.data?.length && <p>Henüz fotoğraf eklenmedi.</p>}
    <div className="admin-wide">{images.error?<p role="alert">Görseller yüklenemedi.</p>:images.data?.length ? <AdminTable headers={["Sıra","Açıklama","İşlem"]} rows={(images.data??[]).map((image,index,all)=>[image.position+1,image.alt,row.status==="draft"?<div className="admin-toolbar" key={image.id}>
      {index>0&&<ActionForm action={reorderImage.bind(null,id,image.id,-1)} submit="Yukarı taşı" />}
      {index<all.length-1&&<ActionForm action={reorderImage.bind(null,id,image.id,1)} submit="Aşağı taşı" />}
    </div>:"—"])} /> : null}</div>
  </section>
  </div>
  <section className="admin-card" aria-labelledby="property-video-title">
    <Heading id="property-video-title" size="title">İlan videosu</Heading>
    {video.error ? <p role="alert">Video kaydı yüklenemedi.</p> : video.data ? <>
      <p>{video.data.alt}</p>
      {videoUrl ? <video aria-label={video.data.alt} controls preload="none" playsInline className="admin-property-video" src={videoUrl} />
        : <p>Özel önizleme şu anda kullanılamıyor.</p>}
    </> : row.status !== "draft" ? <p>Bu ilanda video bulunmuyor.</p>
      : imagekitUploadConfig() ? <>
        <p>Kısa bir MP4 video ekleyin. Taslak başına bir video, en fazla 4 MB. Konuşma içeren videolarda gömülü altyazı kullanın.</p>
        <PropertyUpload id={id} title={row.title} kind="video" />
      </> : <p>Video yüklemek için ImageKit yapılandırılmalıdır.</p>}
  </section>
  <div className="admin-grid">
    <div className="admin-card"><Heading size="title">Özel önizleme</Heading><p>{row.reference} · {row.deal} · {row.status}</p><p>{formatPrice.format(row.price)} · {row.gross_area} m²</p><p>{row.description}</p></div>
    <div className="admin-card"><Heading size="title">Durum ve atama</Heading><p>{row.status}</p>
      {row.status==="draft"&&<ActionForm action={changePropertyStatus.bind(null,id,"pending-verification")} submit="İncelemeye gönder" />}
      {admin&&row.status==="pending-verification"&&<ActionForm action={changePropertyStatus.bind(null,id,"draft")} submit="Taslağa döndür" />}
      {admin&&row.status==="archived"&&<ActionForm action={changePropertyStatus.bind(null,id,"draft")} submit="Arşivden çıkar" />}
      {admin&&row.status!=="archived"&&<ActionForm action={changePropertyStatus.bind(null,id,"archived")} submit="Arşivle" confirm="İlanı arşive taşımak istiyor musunuz?" />}
      {admin&&["published","reserved"].includes(row.status)&&<ActionForm action={changePropertyStatus.bind(null,id,row.deal==="Satılık"?"sold":"rented")} submit={row.deal==="Satılık"?"Satıldı olarak işaretle":"Kiralandı olarak işaretle"} confirm="İşlem durumunu değiştirmek istiyor musunuz?" />}
      {admin&&!consultants?.error&&<ActionForm action={assignConsultant.bind(null,id)} submit="Danışmanı ata"><label>Danışman<select name="consultant" defaultValue={row.consultant_id??""}><option value="">Atanmamış</option>{consultants?.data?.map(item=><option key={item.id} value={item.id}>{item.public_name}</option>)}</select></label></ActionForm>}
    </div>
    {admin&&<section className="admin-card"><Heading size="title">Özel yetki belgesi</Heading>
      <p>Yükleme, belgenin sisteme alınmasını sağlar. Resmî onay vermez.</p>
      <ActionForm action={uploadAuthorization.bind(null,id)} submit="Belgeyi özel depoya yükle">
        <label>PDF yetki belgesi<input type="file" name="document" accept="application/pdf" required /></label>
      </ActionForm>
      {documents?.error?<p role="alert">Belge kayıtları yüklenemedi.</p>:(documents?.data?.length ? <ul className="admin-list">{documents.data.map((document)=><li key={document.id}>
        <a href={`/admin/portfoyler/${id}/belge/${document.id}`}>Yetki belgesini indir · {new Date(document.created_at).toLocaleDateString("tr-TR",{timeZone:"Europe/Istanbul"})}</a>
      </li>)}</ul> : <p>Özel belge kaydı bulunmuyor.</p>)}
    </section>}
  </div>
  <Heading size="title">Fiyat geçmişi</Heading>
  {history.error?<p role="alert">Fiyat geçmişi yüklenemedi.</p>:<AdminTable headers={["Önceki fiyat","Yeni fiyat","Tarih"]} rows={(history.data??[]).map(entry=>[formatPrice.format(entry.previous_price),formatPrice.format(entry.next_price),new Date(entry.created_at).toLocaleString("tr-TR",{timeZone:"Europe/Istanbul"})])} />}
  </>;
}
