import type { CrmStage } from "@/lib/supabase/database.types";

export const stages: readonly [CrmStage,string][] = [
  ["new","Yeni Talep"],["contacted","İletişime Geçildi"],["needs","İhtiyaç Analizi"],
  ["presented","Portföy Sunuldu"],["appointment","Randevu Oluşturuldu"],["met","Görüşme Yapıldı"],
  ["negotiation","Müzakere"],["completed","Tamamlandı"],["lost","Olumsuz"],
];

export const channels = {
  contact:"İletişim formu",inquiry:"İlan bilgi talebi",viewing:"Yerinde görme talebi",consultation:"Danışmanlık talebi",
  owner:"Portföy başvurusu",manual:"Manuel giriş",external:"Doğrulanmış yönlendirme",
} as const;

export type PublicChannel = keyof Omit<typeof channels,"manual"|"external">;

export const customerTypes = { buyer:"Alıcı",tenant:"Kiracı",owner:"Mülk sahibi",investor:"Yatırımcı",other:"Diğer" };
export const leadKinds = { consultation:"Danışmanlık",service:"Hizmet",property_owner:"Mülk sahibi",viewing:"Gösterim",property_information:"İlan bilgisi" } as const;
export const activityLabels: Record<string,string> = {note:"İç not",call:"Telefon görüşmesi",email:"E-posta",meeting:"Görüşme"};

export function istanbulDate(value: FormDataEntryValue | null) {
  if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))return undefined;
  const utc=new Date(value+":00+03:00");
  if(Number.isNaN(utc.valueOf()))return undefined;
  const local=new Date(utc.valueOf()+3*60*60*1000).toISOString().slice(0,16);
  return local===value?utc.toISOString():undefined;
}

export const localDate=new Intl.DateTimeFormat("tr-TR",{dateStyle:"short",timeStyle:"short",timeZone:"Europe/Istanbul"});
export const formatTime=(value:string)=>localDate.format(new Date(value));

export function appointmentCalendar(record:{id:string;starts_at:string;ends_at:string;state:string}, now = new Date()) {
  const iso=(input:Date)=>input.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Sinerji Group//CRM//TR","CALSCALE:GREGORIAN","BEGIN:VEVENT",
    `UID:${record.id}@sinerji-crm`,`DTSTAMP:${iso(now)}`,`DTSTART:${iso(new Date(record.starts_at))}`,
    `DTEND:${iso(new Date(record.ends_at))}`,`STATUS:${record.state==="cancelled"?"CANCELLED":"CONFIRMED"}`,
    "SUMMARY:Sinerji Group CRM randevusu","END:VEVENT","END:VCALENDAR",""].join("\r\n");
}
