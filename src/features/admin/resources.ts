import type { Database } from "@/lib/supabase/database.types";

type Field = { name: string; label: string; type?: "uuid"|"email"|"phone"|"datetime"|"textarea"|"slug"|"json"|"boolean"; required?: boolean; values?: Record<string,string>; max?: number };

export const sourceChoices={unspecified:"Belirtilmemiş",website:"Web sitesi",social:"Sosyal medya",referral:"Tavsiye",phone:"Telefon",office:"Ofis",other:"Diğer"};
const articleFields:Field[]=[{name:"title",label:"Başlık",required:true,max:160},{name:"slug",label:"Slug",type:"slug",required:true,max:100},{name:"body",label:"Metin",type:"textarea",required:true,max:100000}];
export type Resource = {
  table: keyof Database["public"]["Tables"];
  columns: Record<string,string>;
  search?: string;
  fields?: Field[];
  createOnly?: boolean;
  fixed?: Record<string,string>;
  note?: string;
  order?: string;
};

export const resources: Record<string,Resource> = {
  musteriler:{table:"customers",columns:{name:"Ad",email:"E-posta",phone:"Telefon",assigned_to:"Sorumlu kimliği"},fields:[
    {name:"name",label:"Ad",required:true,max:120},{name:"email",label:"E-posta",type:"email",max:254},{name:"phone",label:"Telefon",type:"phone"}
  ]},
  talepler:{table:"leads",columns:{customer_id:"Müşteri kimliği",kind:"Talep türü",source:"Kaynak",state:"Durum"},fields:[
    {name:"customer_id",label:"Müşteri kimliği",type:"uuid",required:true},
    {name:"kind",label:"Talep türü",values:{consultation:"Danışmanlık",service:"Hizmet",property_owner:"Mülk sahibi",viewing:"Gösterim",property_information:"İlan bilgisi"},required:true},
    {name:"source",label:"Kaynak",values:sourceChoices,required:true},
    {name:"state",label:"Durum",values:{new:"Yeni",open:"Açık",closed:"Kapalı"},required:true},
    {name:"message",label:"Talep notu",type:"textarea",max:4000},
  ]},
  randevular:{table:"appointments",columns:{lead_id:"Talep kimliği",starts_at:"Başlangıç",ends_at:"Bitiş",state:"Durum"},order:"starts_at",fields:[
    {name:"lead_id",label:"Talep kimliği",type:"uuid",required:true},{name:"starts_at",label:"Başlangıç (Türkiye saati)",type:"datetime",required:true},
    {name:"ends_at",label:"Bitiş (Türkiye saati)",type:"datetime",required:true},{name:"state",label:"Durum",values:{scheduled:"Planlandı",completed:"Tamamlandı",cancelled:"İptal"},required:true}
  ]},
  danismanlar:{table:"consultants",columns:{public_name:"Ad",business_phone:"İş telefonu",public_approved:"Genel profil onayı"},search:"public_name",fields:[
    {name:"profile_id",label:"Personel profil kimliği",type:"uuid",required:true},{name:"public_name",label:"Görünen ad",required:true,max:120},
    {name:"business_phone",label:"İş telefonu",type:"phone"},{name:"business_whatsapp",label:"İş WhatsApp numarası",type:"phone"},
    {name:"public_approved",label:"İş bilgilerinin genel ilanda görünmesini onayla",type:"boolean"},
  ]},
  kadro:{table:"articles",columns:{title:"Ad soyad",slug:"Slug",status:"Durum"},search:"title",fixed:{kind:"team"},fields:articleFields},
  icerikler:{table:"articles",columns:{title:"Başlık",kind:"Tür",status:"Durum",updated_at:"Güncelleme"},search:"title",fields:[
    {name:"kind",label:"İçerik türü",values:{article:"Yazı",service:"Hizmet taslağı",homepage:"Ana sayfa taslağı",team:"Ekip taslağı"},required:true},...articleFields
  ],note:"Rehberlerin yayın incelemesi editoryal dosyada yapılır. Hizmet, ana sayfa ve ekip kayıtları özel taslak olarak kalır."},
  bolgeler:{table:"articles",columns:{title:"Başlık",slug:"Slug",status:"Durum"},search:"title",fixed:{kind:"regional_guide"},fields:articleFields},
  "piyasa-raporlari":{table:"articles",columns:{title:"Başlık",slug:"Slug",status:"Durum"},search:"title",fixed:{kind:"market_report"},fields:articleFields},
  medya:{table:"media",columns:{provider_id:"Dosya kimliği",mime:"Tür",byte_size:"Boyut (bayt)",reviewed_at:"İnceleme tarihi"},search:"provider_id",note:"Fotoğrafları yüklemek ve sıralamak için ilgili ilan taslağını açın."},
  seo:{table:"seo_metadata",columns:{property_id:"İlan kimliği",article_id:"İçerik kimliği",title:"Başlık",description:"Açıklama"},search:"title",fields:[
    {name:"property_id",label:"İlan kimliği",type:"uuid"},{name:"article_id",label:"İçerik kimliği",type:"uuid"},
    {name:"title",label:"SEO başlığı",max:160},{name:"description",label:"SEO açıklaması",type:"textarea",max:320},
  ]},
  yonlendirmeler:{table:"redirects",columns:{source_path:"Eski adres",destination_path:"Hedef adres",enabled:"Yayında"},search:"source_path",
    note:"Küçük harfli site içi yollar girin. Etkin yönlendirmeler yayımdaki hedeflere çalışır ve zincir oluşturamaz.",
    fields:[{name:"source_path",label:"Eski adres",required:true,max:320},{name:"destination_path",label:"Hedef adres",required:true,max:320},
      {name:"enabled",label:"Yönlendirmeyi etkinleştir",type:"boolean"}]},
  kullanicilar:{table:"profiles",columns:{display_name:"Ad",role:"Rol",active:"Durum"},search:"display_name"},
  ayarlar:{table:"site_settings",columns:{key:"Anahtar",value:"Değer"},search:"key",note:"Yönetim ayar kayıtları burada saklanır. Genel siteye uygulama yayın sürecinden ayrıdır.",fields:[
    {name:"key",label:"Ayar anahtarı",type:"slug",required:true,max:64},{name:"value",label:"JSON değeri",type:"json",required:true,max:24000}
  ]},
  "islem-gecmisi":{table:"audit_logs",columns:{entity:"Tablo",operation:"İşlem",entity_id:"Kayıt",actor_id:"Aktör",created_at:"Tarih"},search:"entity"},
};

export const immutableOnUpdate:Record<string,string[]> = { talepler:["customer_id","kind"],randevular:["lead_id"],danismanlar:["profile_id"] };
export const insertDefaults:Record<string,string[]> = { talepler:["state"],randevular:["state"] };
