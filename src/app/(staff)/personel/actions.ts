"use server";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { z } from "zod";
import { createLocalListingSession, hasLocalListingSession, localListingCookie, localListingEnabled, localPasswordMatches } from "@/features/admin/local-listings";

const draftsDirectory = path.join(process.cwd(), ".local", "personel-taslaklari");
const draftSchema = z.object({
  title: z.string().trim().min(3).max(120),
  transaction: z.enum(["Satılık", "Kiralık"]),
  price: z.string().regex(/^[1-9]\d{0,11}$/),
  location: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(4000),
});

export async function signInLocally(form: FormData) {
  if (!(await localListingEnabled())) redirect("/admin/login");
  const password = form.get("password");
  if (typeof password !== "string" || password.length > 256 || !localPasswordMatches(password)) {
    redirect("/personel/giris?hata=1");
  }
  const maxAge = 60 * 60 * 4;
  (await cookies()).set(localListingCookie, createLocalListingSession(Date.now() + maxAge * 1000), {
    httpOnly: true, sameSite: "strict", path: "/personel", maxAge,
  });
  redirect("/personel");
}

export async function signOutLocally() {
  (await cookies()).set(localListingCookie, "", { path: "/personel", maxAge: 0 });
  redirect("/personel/giris");
}

export async function saveLocalListing(form: FormData) {
  if (!(await hasLocalListingSession())) redirect("/personel/giris");
  const draft = draftSchema.safeParse(Object.fromEntries(form));
  if (!draft.success) redirect("/personel?hata=bilgi");

  const photo = form.get("photo");
  let image: Buffer | undefined;
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > 2 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(photo.type)) {
      redirect("/personel?hata=gorsel");
    }
    try {
      const decoder = sharp(Buffer.from(await photo.arrayBuffer()), { limitInputPixels: 24_000_000 });
      const { format } = await decoder.metadata();
      if (format === "jpeg" || format === "png" || format === "webp") {
        image = await decoder.rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp().toBuffer();
      }
    } catch {
      redirect("/personel?hata=gorsel");
    }
    if (!image) redirect("/personel?hata=gorsel");
  }

  const id = randomUUID();
  const pending = path.join(draftsDirectory, `.${id}`);
  try {
    await mkdir(pending, { recursive: true, mode: 0o700 });
    if (image) await writeFile(path.join(pending, "fotograf.webp"), image, { mode: 0o600 });
    await writeFile(path.join(pending, "ilan.json"), JSON.stringify({
      ...draft.data, id, status: "draft", createdAt: new Date().toISOString(), photo: image ? "fotograf.webp" : null,
    }, null, 2), { mode: 0o600 });
    await rename(pending, path.join(draftsDirectory, id));
  } catch {
    await rm(pending, { recursive: true, force: true }).catch(() => undefined);
    redirect("/personel?hata=kayit");
  }
  redirect("/personel?kaydedildi=1");
}

export async function listLocalListings() {
  if (!(await hasLocalListingSession())) return [];
  try {
    const entries = await readdir(draftsDirectory, { withFileTypes: true });
    const folders = entries.filter((entry) => entry.isDirectory() && /^[a-f0-9-]{36}$/.test(entry.name));
    const drafts = await Promise.all(folders.map(async ({ name }) => {
      const raw = await readFile(path.join(draftsDirectory, name, "ilan.json"), "utf8");
      return draftSchema.extend({ id: z.string().uuid(), createdAt: z.string(), photo: z.string().nullable() }).parse(JSON.parse(raw));
    }));
    return drafts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}
