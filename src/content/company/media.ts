import "server-only";
import { inceburunPhoto, merkezPhoto, photoLicense } from "@/features/home/editorial";
import type { MediaAsset } from "./types";

const files = [
  { fileName: "sinop-inceburun-1440-v1.avif", width: 1440, height: 810, fileSize: 147577 },
  { fileName: "sinop-inceburun-1440.webp", width: 1440, height: 810, fileSize: 202782 },
  { fileName: "sinop-inceburun-1920-v1.avif", width: 1920, height: 1080, fileSize: 271105 },
  { fileName: "sinop-inceburun-1920.webp", width: 1920, height: 1080, fileSize: 346258 },
  { fileName: "sinop-inceburun-640-v1.avif", width: 640, height: 360, fileSize: 29170 },
  { fileName: "sinop-inceburun-640.webp", width: 640, height: 360, fileSize: 44540 },
  { fileName: "sinop-inceburun-960-v1.avif", width: 960, height: 540, fileSize: 63033 },
  { fileName: "sinop-inceburun-960.webp", width: 960, height: 540, fileSize: 99262 },
  { fileName: "sinop-merkez-480.webp", width: 480, height: 360, fileSize: 12678 },
  { fileName: "sinop-merkez-960.webp", width: 960, height: 720, fileSize: 44982 },
];

export const mediaInventory: MediaAsset[] = files.map(file => {
  const asset = file.fileName.startsWith(inceburunPhoto.name) ? inceburunPhoto : merkezPhoto;
  return {
    ...file, cdnPath: null, sourceUrl: asset.source, photographer: asset.author, license: photoLicense,
    attribution: `${asset.author} / Wikimedia Commons · CC BY-SA 4.0 · boyut ve kadraj uyarlaması`,
    commercialUseApproved: true, altText: asset.alt, title: asset === inceburunPhoto ? "Sinop İnceburun" : "Sinop şehir merkezi",
    sourceUrls: [asset.source, photoLicense], researchedAt: "2026-12-01", lastVerifiedAt: null,
    verificationStatus: "source_supported", approvedBy: null, approvedAt: null, publicationStatus: "published",
  };
});
