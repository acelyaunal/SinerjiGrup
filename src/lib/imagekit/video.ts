import "server-only";

import { createHmac } from "node:crypto";

export function privateVideoUrl(propertyId: string, path: string) {
  const endpoint = URL.parse(process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT ?? "");
  const key = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!endpoint || endpoint.protocol !== "https:" || endpoint.username || endpoint.password || endpoint.search || endpoint.hash || !key) return undefined;
  const folder = `/staging/properties/${propertyId}/`;
  if (!path.startsWith(folder) || !/^[a-f0-9-]{36}\.mp4$/.test(path.slice(folder.length))) return undefined;

  const asset = new URL(endpoint);
  asset.pathname = endpoint.pathname.replace(/\/$/, "") + path;
  const expires = String(Math.floor(Date.now() / 1000) + 300);
  asset.searchParams.set("ik-t", expires);
  asset.searchParams.set("ik-s", createHmac("sha1", key).update(path.slice(1) + expires).digest("hex"));
  return asset.href;
}
