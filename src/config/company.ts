type Verified<T> = { value: T; source: string; approvedOn: string };

type Company = {
  brandName: string;
  founderLinkedIn?: Verified<string>;
  legalName?: Verified<string>;
  officeAddress?: Verified<string>;
  businessSchemaType?: Verified<"LocalBusiness" | "RealEstateAgent">;
  telephone?: Verified<string>;
  secondaryTelephone?: Verified<string>;
  officeTelephone?: Verified<string>;
  whatsapp?: Verified<string>;
  email?: Verified<string>;
  hours?: Verified<readonly string[]>;
  googleBusinessProfile?: Verified<string>;
  officePlaceId?: Verified<string>;
  serviceAreas?: Verified<readonly string[]>;
  professionalExperience?: Verified<string>;
  registration?: Verified<string>;
  licenses: readonly Verified<{ title: string; number: string; authority: string }>[];
  social: readonly { label: string; href: string; provenance: "provided" | "verified" }[];
  history: { founder: string; year: number; href: string };
};

export const instagram = "https://www.instagram.com/sinerjigrupsinop/";

export const company: Company = {
  brandName: "Sinerji Group",
  founderLinkedIn: { value: "https://www.linkedin.com/in/numan-og%C3%BCn-%C3%B6zt%C3%BCrk-56666a66/", source: "Kullanıcının ilettiği LinkedIn profili ve özgeçmiş", approvedOn: "2026-12-19" },
  telephone: { value: "+905438335757", source: "Kullanıcının ilettiği şirket bilgi dosyası", approvedOn: "2026-12-18" },
  secondaryTelephone: { value: "+905322116239", source: "Kullanıcının ilettiği şirket bilgi dosyası", approvedOn: "2026-12-18" },
  officeTelephone: { value: "+905458131557", source: "Kullanıcının ilettiği şirket kartviziti", approvedOn: "2026-12-19" },
  email: { value: "numan.ozturk@sinopsinerji.com", source: "Kullanıcının ilettiği şirket kartviziti", approvedOn: "2026-12-19" },
  licenses: [],
  social: [{ label: "Instagram", href: instagram, provenance: "provided" }],
  history: {
    founder: "Numan Ogün Öztürk",
    year: 2024,
    href: "https://tr.linkedin.com/posts/numan-og%C3%BCn-%C3%B6zt%C3%BCrk-56666a66_sevgili-dostlar%C4%B1m%C4%B1z-g%C3%B6kt%C3%BCrk-dan%C4%B1%C5%9Fmanl%C4%B1k-activity-7201759810168565760-eHWV",
  },
};

