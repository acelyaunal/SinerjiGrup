import "server-only";

import { createHmac, randomUUID } from "node:crypto";
import sharp from "sharp";
import { z } from "zod";
import { isPropertyMp4 } from "./mp4";

const limit = 4_000_000;
const mimeTypes = { "image/jpeg": "jpeg", "image/png": "png", "image/webp": "webp" } as const;
const uploadResponse = z.object({ fileId: z.string().min(1).max(128), filePath: z.string(), size: z.number().int().positive().max(limit), isPrivateFile: z.literal(true) });

type UploadResult =
  | { status: 201; providerId: string; path: string; bytes: number }
  | { status: 400 | 413 | 415 | 502 | 503 };

export function imagekitUploadConfig() {
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  return publicKey && privateKey ? { publicKey, privateKey } : undefined;
}

async function limitedBody(request: Request) {
  const length = request.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length) > limit)) return undefined;
  const reader = request.body?.getReader();
  if (!reader) return undefined;
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) {
        await reader.cancel();
        return undefined;
      }
      chunks.push(value);
    }
    return Buffer.concat(chunks, total);
  } finally {
    reader.releaseLock();
  }
}

function sign(parameters: Record<string, string | boolean>, config: NonNullable<ReturnType<typeof imagekitUploadConfig>>) {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const issuedAt = Math.floor(Date.now() / 1000);
  const unsigned = `${encode({ alg: "HS256", typ: "JWT", kid: config.publicKey })}.${encode({ ...parameters, iat: issuedAt, exp: issuedAt + 120 })}`;
  return `${unsigned}.${createHmac("sha256", config.privateKey).update(unsigned).digest("base64url")}`;
}

export async function uploadPropertyMedia(request: Request, id: string, kind: "image" | "video"): Promise<UploadResult> {
  const config = imagekitUploadConfig();
  if (!config) return { status: 503 };
  const mime = request.headers.get("content-type")?.split(";")[0];
  if (!mime || (kind === "video" ? mime !== "video/mp4" : !Object.hasOwn(mimeTypes, mime))) return { status: 415 };
  let source: Buffer | undefined;
  try {
    source = await limitedBody(request);
  } catch {
    return { status: 400 };
  }
  if (!source) return { status: 413 };
  let bytes = source;
  const extension = kind === "video" ? "mp4" : "webp";
  const contentType = kind === "video" ? "video/mp4" : "image/webp";
  if (kind === "video" && !isPropertyMp4(bytes)) return { status: 415 };
  if (kind === "image") try {
    const image = sharp(source, { limitInputPixels: 24_000_000, failOn: "warning" });
    const meta = await image.metadata();
    if (meta.format !== mimeTypes[mime as keyof typeof mimeTypes] || (meta.pages ?? 1) > 1) return { status: 415 };
    const resized = image.rotate().resize({ width: 2200, height: 2200, fit: "inside", withoutEnlargement: true });
    bytes = await resized.clone().webp({ quality: 88 }).toBuffer();
    if (bytes.byteLength > limit) bytes = await resized.webp({ quality: 82 }).toBuffer();
    if (bytes.byteLength > limit) return { status: 413 };
  } catch {
    return { status: 415 };
  }

  const folder = `/staging/properties/${id}`;
  const fileName = `${randomUUID()}.${extension}`;
  const parameters = { fileName, folder, isPrivateFile: true, useUniqueFileName: false, overwriteFile: false,
    responseFields: "isPrivateFile", checks: `"file.mime" IN ["${contentType}"] AND "file.size" <= ${limit}` };
  const form = new FormData();
  for (const [field, value] of Object.entries(parameters)) form.set(field, String(value));
  form.set("token", sign(parameters, config));
  form.set("file", new Blob([new Uint8Array(bytes)], { type: contentType }), fileName);

  try {
    const response = await fetch("https://upload.imagekit.io/api/v2/files/upload", {
      method: "POST", body: form, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) return { status: 502 };
    const result = uploadResponse.safeParse(await response.json());
    if (!result.success || result.data.filePath !== `${folder}/${fileName}`) return { status: 502 };
    return { status: 201, providerId: result.data.fileId, path: result.data.filePath, bytes: result.data.size };
  } catch {
    return { status: 502 };
  }
}

export async function discardUnregisteredMedia(providerId: string) {
  const config = imagekitUploadConfig();
  if (!config) return;
  try {
    await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(providerId)}`, {
      method: "DELETE", redirect: "error", signal: AbortSignal.timeout(5000),
      headers: { Authorization: `Basic ${Buffer.from(config.privateKey + ":").toString("base64")}` },
    });
  } catch {
    // Reconcile private staging objects separately if provider cleanup fails.
  }
}
