import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import sharp from "sharp";
import { company } from "@/config/company";
import { formatPrice, propertyLocation, propertySpecs, type Property } from "./model";

import { brochurePalette as palette } from "@/config/brochure";
import { approvedBrochureImage, downloadBrochureImage } from "@/lib/imagekit/brochure-source";
import { parseSiteUrl } from "@/lib/validation/site-url";
import { propertyPath } from "./model";

async function brochurePhotos(property: Property) {
  const budget = { remaining: 5_000_000 };
  const signal = AbortSignal.timeout(4500);
  const images: { data: Buffer; caption?: string }[] = [];
  for (const photo of property.images.slice(0, 4)) {
    try {
      const remote = property.origin === "verified" && approvedBrochureImage(photo.src, process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT);
      const source = remote && budget.remaining > 0 ? await downloadBrochureImage(remote, budget, signal)
        : photo.src === "/portfoy-demo" && property.origin === "fixture" && process.env.NODE_ENV === "development"
          ? path.join(process.cwd(), "src/features/design-preview/coastal-residence.webp")
          : /^\/media\/[a-zA-Z0-9_-]+\.(webp|jpe?g|png|avif)$/.test(photo.src)
            ? path.join(process.cwd(), "public", photo.src)
            : undefined;
      if (source) images.push({
        data: await sharp(source, { limitInputPixels: 12_000_000 }).rotate().resize(1050, 435, { fit: "cover" }).jpeg({ quality: 80 }).toBuffer(),
        caption: photo.caption,
      });
    } catch {
      // Retain the property description when a photo is unavailable.
    }
  }
  return images;
}

export async function generateBrochure(property: Property, options?: { staffPreview?: boolean }) {
  const [bodyFont, titleFont, images] = await Promise.all([
    readFile(path.join(process.cwd(), "src/styles/fonts/manrope-pdf.ttf")),
    readFile(path.join(process.cwd(), "src/styles/fonts/cormorant-garamond-pdf.ttf")),
    brochurePhotos(property),
  ]);
  const doc = new PDFDocument({
    size: "A4",
    margin: 44,
    info: { Title: `${property.title} | ${company.brandName}`, Author: company.brandName },
  });
  const output: Buffer[] = [];
  const complete = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (data: Buffer) => output.push(data));
    doc.on("end", () => resolve(Buffer.concat(output)));
    doc.on("error", reject);
  });

  const width = doc.page.width - 88;
  doc.registerFont("body", bodyFont).registerFont("title", titleFont);
  doc.rect(0, 0, doc.page.width, 96).fill(palette.navy);
  doc.rect(44, 73, 48, 2).fill(palette.gold);
  doc.font("title").fontSize(28).fillColor(palette.cream).text(company.brandName, 44, 30);
  doc.font("body").fontSize(10).fillColor(palette.gold).text(options?.staffPreview ? "ÖZEL ÖNİZLEME" : property.origin === "fixture" ? "DEMO İLAN" : property.deal.toLocaleUpperCase("tr-TR"), 44, 43, { width, align: "right" });

  doc.font("title").fontSize(35).fillColor(palette.navy).text(property.title, 44, 118, { width });
  doc.moveDown(0.25).font("body").fontSize(11).fillColor(palette.ink).text(`${propertyLocation(property)} · Referans ${property.reference}`);
  doc.moveDown(0.45).font("title").fontSize(25).fillColor(palette.navy).text(`${formatPrice.format(property.price)}${property.deal === "Kiralık" ? " / ay" : ""}`);
  doc.moveDown(0.4);

  const [image, ...gallery] = images;
  const coverFits = doc.y < 350;
  if (image && coverFits) {
    const imageY = doc.y;
    const imageHeight = width * 435 / 1050;
    doc.image(image.data, 44, imageY, { width });
    doc.y = imageY + imageHeight + 8;
    if (image.caption) doc.font("body").fontSize(9).fillColor(palette.ink).text(image.caption);
    doc.moveDown(0.65);
  }

  doc.font("title").fontSize(22).fillColor(palette.navy).text("İlan bilgileri");
  doc.font("body").fontSize(10).fillColor(palette.ink);
  for (const [label, value] of propertySpecs(property)) doc.text(`${label}: ${value}`, { lineGap: 2 });

  doc.moveDown(0.9).font("title").fontSize(22).fillColor(palette.navy).text("Gayrimenkul hakkında");
  doc.font("body").fontSize(10.5).fillColor(palette.ink).text(property.description, { lineGap: 3 });
  if (property.features.length) {
    doc.moveDown(0.7).font("body").fontSize(10).text(property.features.join(" · "), { lineGap: 2 });
  }
  if (!options?.staffPreview && property.origin === "verified") {
    if (property.consultant?.name) doc.moveDown(0.6).font("body").text(`Danışman · ${property.consultant.name}`);
    const phone = property.consultant?.businessPhone ?? company.telephone?.value;
    if (phone) doc.text(`Telefon · ${phone}`);
    const site = parseSiteUrl(process.env.SITE_URL);
    if (site) {
      const url = new URL(propertyPath(property.slug), site).href;
      doc.moveDown(0.6).text(url, { link: url, underline: true });
      if (url.length <= 400) {
        const qr = await QRCode.toBuffer(url, { width: 160, margin: 3, errorCorrectionLevel: "M" });
        if (doc.y + 96 > doc.page.height - doc.page.margins.bottom) doc.addPage();
        doc.image(qr, 44, doc.y + 6, { width: 84, link: url });
        doc.y += 90;
      }
    }
  }
  for (const photo of coverFits ? gallery : images) {
    const height = width * 435 / 1050;
    if (doc.y + height + 65 > doc.page.height - doc.page.margins.bottom) doc.addPage();
    doc.moveDown(0.7);
    const y = doc.y;
    doc.image(photo.data, 44, y, { width });
    doc.y = y + height + 8;
    if (photo.caption) doc.font("body").fontSize(9).text(photo.caption);
  }
  doc.end();
  return complete;
}
