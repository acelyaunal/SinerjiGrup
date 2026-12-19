import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";

export const localListingCookie = "sinerji-local-listing";

export async function localListingEnabled() {
  if (process.env.NODE_ENV !== "development" || !process.env.LOCAL_LISTING_PASSWORD || !process.env.LOCAL_LISTING_SESSION_SECRET) return false;
  const requestHeaders = await headers();
  const loopback = /^(localhost|127\.0\.0\.1)(:\d+)?$/;
  const host = requestHeaders.get("host") ?? "";
  return loopback.test(host) && loopback.test(requestHeaders.get("x-forwarded-host") ?? host);
}

function sign(value: string) {
  return createHmac("sha256", process.env.LOCAL_LISTING_SESSION_SECRET!).update(value).digest("hex");
}

export function localPasswordMatches(password: string) {
  return timingSafeEqual(Buffer.from(sign(password)), Buffer.from(sign(process.env.LOCAL_LISTING_PASSWORD!)));
}

export function createLocalListingSession(expires: number) {
  return `${expires}.${sign(String(expires))}`;
}

export async function hasLocalListingSession() {
  if (!(await localListingEnabled())) return false;
  const value = (await cookies()).get(localListingCookie)?.value ?? "";
  if (!/^\d{13}\.[a-f0-9]{64}$/.test(value)) return false;
  const [expires] = value.split(".");
  if (!/^\d{13}$/.test(expires) || Number(expires) <= Date.now()) return false;
  const expected = createLocalListingSession(Number(expires));
  return value.length === expected.length && timingSafeEqual(Buffer.from(value), Buffer.from(expected));
}
