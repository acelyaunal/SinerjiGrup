import { z } from "zod";

const publicConfig = z.object({
  url: z.url().refine((value) => {
    const url = new URL(value);
    return !url.username && !url.password && !url.search && !url.hash && url.pathname === "/" &&
      (url.protocol === "https:" || (url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)));
  }),
  key: z.string().min(20),
});

export function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url && !key) return undefined;

  const config = publicConfig.safeParse({ url, key });
  if (!config.success || !isPublishableKey(config.data.key)) {
    throw new Error("Supabase URL ve yayımlanabilir anahtar birlikte yapılandırılmalıdır.");
  }
  return config.data;
}

function isPublishableKey(key: string) {
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true;
  try {
    const parts = key.split(".");
    if (parts.length !== 3 || parts.some((part) => !/^[A-Za-z0-9_-]+$/.test(part))) return false;
    // Supabase CLI's legacy anon JWT. Refuse privileged JWTs even if supplied by mistake.
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return payload?.role === "anon";
  } catch {
    return false;
  }
}
