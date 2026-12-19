import type { NextRequest } from "next/server";
import { z } from "zod";
import { discardUnregisteredMedia, uploadPropertyMedia } from "@/lib/imagekit/upload";
import { authorizeStaff } from "@/lib/supabase/staff";
import { parseSiteUrl } from "@/lib/validation/site-url";

const headers = { "Cache-Control": "private, no-store" };
const reply = (status: number) => Response.json({ error: "Dosya yüklenemedi." }, { status, headers });

export async function handlePropertyUpload(request: NextRequest, rawId: string, asset: "image" | "video") {
  const host = request.headers.get("host");
  const origin = parseSiteUrl(process.env.SITE_URL)?.origin ?? (host && `${request.nextUrl.protocol}//${host}`);
  if (!origin || request.headers.get("origin") !== origin) return reply(403);
  const id = z.uuid().safeParse(rawId);
  if (!id.success) return reply(400);
  let alt: string;
  try {
    alt = decodeURIComponent(request.headers.get("x-image-alt") ?? "").trim();
  } catch {
    return reply(400);
  }
  if (!alt || alt.length > 300) return reply(400);

  const session = await authorizeStaff(["super_admin", "admin", "consultant"]);
  if (session.status !== 200) return reply(session.status);
  const propertyId = id.data.toLowerCase();
  const authorization = await session.client.rpc(asset === "video" ? "can_upload_property_video" : "can_upload_property_image", { p_id: propertyId });
  if (authorization.error) return reply(503);
  if (!authorization.data) return reply(403);

  const media = await uploadPropertyMedia(request, propertyId, asset);
  if (media.status !== 201) return reply(media.status);
  const parameters = { p_id: propertyId, p_provider: media.providerId, p_path: media.path, p_bytes: media.bytes, p_alt: alt };
  const { data, error } = asset === "video"
    ? await session.client.rpc("register_property_video", parameters)
    : await session.client.rpc("register_property_image", { ...parameters, p_mime: "image/webp" });
  if (error || !data) {
    if (error && ["42501", "23514", "23505"].includes(error.code)) await discardUnregisteredMedia(media.providerId);
    return reply(error?.code === "42501" ? 403 : 502);
  }
  return Response.json({ id: data }, { status: 201, headers });
}
