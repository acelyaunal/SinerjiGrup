import type { StaffRole } from "@/lib/supabase/database.types";

export const administrators = ["super_admin", "admin"] as const;
export const operators = ["super_admin", "admin", "consultant"] as const;
export const editors = ["super_admin", "admin", "content_editor"] as const;
export const roleLabels: Record<StaffRole, string> = {
  super_admin: "Süper yönetici", admin: "Yönetici", consultant: "Danışman", content_editor: "İçerik editörü",
};

export const sections = [
  { slug: "portfoyler", title: "Portföyler", roles: operators },
  { slug: "musteriler", title: "Müşteriler", roles: operators },
  { slug: "talepler", title: "Talepler", roles: operators },
  { slug: "randevular", title: "Randevular", roles: operators },
  { slug: "danismanlar", title: "Danışmanlar", roles: administrators },
  { slug: "kadro", title: "Kadro", roles: editors },
  { slug: "icerikler", title: "İçerikler", roles: editors },
  { slug: "bolgeler", title: "Bölge rehberleri", roles: editors },
  { slug: "piyasa-raporlari", title: "Piyasa raporları", roles: editors },
  { slug: "medya", title: "Medya", roles: operators },
  { slug: "seo", title: "SEO", roles: administrators },
  { slug: "yonlendirmeler", title: "Yönlendirmeler", roles: administrators },
  { slug: "raporlar", title: "Raporlar", roles: operators },
  { slug: "kullanicilar", title: "Kullanıcılar", roles: administrators },
  { slug: "ayarlar", title: "Ayarlar", roles: administrators },
  { slug: "islem-gecmisi", title: "İşlem geçmişi", roles: administrators },
] as const satisfies readonly { slug: string; title: string; roles: readonly StaffRole[] }[];

export type AdminSection = typeof sections[number];
export function canAccess(section: AdminSection, role: StaffRole) {
  return (section.roles as readonly StaffRole[]).includes(role);
}
