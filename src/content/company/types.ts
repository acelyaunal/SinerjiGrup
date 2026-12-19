export type VerificationStatus = "unknown" | "source_supported" | "needs_confirmation" | "approved" | "rejected";
export type PublicationStatus = "draft" | "published" | "archived";
export type ContentVerification = {
  sourceUrls: readonly string[];
  researchedAt: string;
  lastVerifiedAt: string | null;
  verificationStatus: VerificationStatus;
  approvedBy: string | null;
  approvedAt: string | null;
  publicationStatus: PublicationStatus;
};
export type Evidence<T> = ContentVerification & { value: T };
export type SourceReference = { url: string; label: string; access: "reviewed" | "unavailable" | "provided"; note: string };
export type BusinessLocation = { country: string; province: string; district: string; address: Evidence<string>; coordinates: { latitude: number; longitude: number } | null };
export type SocialProfile = { label: string; url: string; owner: "company" | "founder"; verification: ContentVerification };
export type CompanyProfile = {
  brandName: string; aliases: readonly string[]; legalName: Evidence<string>; established: Evidence<number>;
  structure: Evidence<string>; location: BusinessLocation; phone: Evidence<string>;
  secondaryPhone: Evidence<string>; whatsapp: Evidence<string>; languages: Evidence<readonly string[]>;
  domain: string | null; email: string | null; hours: readonly string[] | null; taxOffice: string | null;
  taxNumber: string | null; mersisNumber: string | null; googleBusinessProfile: string | null;
};
export type FounderProfile = {
  fullName: string; title: string; biography: string; portrait: string | null; message: string | null;
  linkedinUrl: string; timeline: Evidence<readonly { period: string; description: string }[]>;
  education: Evidence<readonly string[]>; experience: Evidence<string>; verification: ContentVerification;
};
export type TeamMember = ContentVerification & {
  id: string; fullName: string; title: string | null; biography: string | null; professionalExperience: string | null;
  specialties: readonly string[]; photo: string | null; linkedinUrl: string | null; displayOrder: number;
};
export type Service = ContentVerification & { id: string; title: string; proposedScope: readonly string[]; constraints: string };
export type Certificate = ContentVerification & {
  id: string; title: string; issuer: string | null; holder: string | null; certificateNumber: string | null;
  issueDate: string | null; expiryDate: string | null; verificationUrl: string | null;
  privateDocumentPath: string | null; approvedPublicImage: string | null;
};
export type MediaAsset = ContentVerification & {
  fileName: string; cdnPath: string | null; sourceUrl: string; photographer: string; license: string; attribution: string;
  commercialUseApproved: boolean; altText: string; title: string; width: number; height: number; fileSize: number;
  publicationStatus: PublicationStatus;
};
