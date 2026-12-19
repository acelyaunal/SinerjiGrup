import { indexingEnabled, basicPages, collectionPath, hubs, seoPath } from "@/lib/seo/policy";
import { isPublicSeoPath, redirectTarget } from "@/lib/seo/repository";
import { visibleServices } from "@/features/corporate/services";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfig } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/database.types";

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (!/^\/(admin|personel)(\/|$)/.test(path)) {
    const key = process.env.SEO_INDEXNOW_KEY;
    const indexableHost = indexingEnabled() && request.headers.get("host")?.toLowerCase() === new URL(process.env.SITE_URL!).host;
    if ((request.method === "GET" || request.method === "HEAD") &&
      collectionPath.includes(path.toLowerCase()) && request.nextUrl.searchParams.get("secim")?.trim() === "karsilastir") {
      const target = new URL(path.toLowerCase(), indexableHost ? process.env.SITE_URL! : request.url);
      const response = NextResponse.redirect(target, 308);
      if (!indexableHost) response.headers.set("X-Robots-Tag", "noindex, nofollow");
      return response;
    }
    if (!indexableHost && path === "/robots.txt") {
      return new NextResponse("User-agent: *\nDisallow: /\n", { headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" } });
    }
    if (!indexableHost && (path === "/sitemap.xml" || path.startsWith("/sitemaps/"))) {
      return new NextResponse(null, { status: 404, headers: { "X-Robots-Tag": "noindex" } });
    }
    if (indexableHost && key && /^[a-zA-Z0-9-]{8,128}$/.test(key) && path === `/${key}.txt`) {
      return new NextResponse(key, { headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" } });
    }
    const fixed = [...basicPages, ...collectionPath, ...hubs, "/kurumsal/ekibimiz", "/kurumsal/yetki-belgeleri",
      "/danismanlik-talebi", "/portfoy-basvurusu", "/site-bilgileri",
      ...visibleServices(false).map(service => `/hizmetler/${service.slug}`)];
    const lowercase = path.toLowerCase();
    if ((request.method === "GET" || request.method === "HEAD") && path !== lowercase && seoPath.test(lowercase) &&
      (fixed.includes(lowercase) || await isPublicSeoPath(lowercase))) {
      const target = new URL(lowercase, indexableHost ? process.env.SITE_URL! : request.url);
      target.search = request.nextUrl.search;
      const response = NextResponse.redirect(target, 308);
      if (!indexableHost) response.headers.set("X-Robots-Tag", "noindex, nofollow");
      return response;
    }
    const allowed = seoPath.test(path) && !fixed.includes(path) && !/^\/(api|design-system|portfoy-demo|sitemaps)(\/|$)/.test(path);
    const destination = allowed && (request.method === "GET" || request.method === "HEAD") ? await redirectTarget(path) : undefined;
    const response = destination ? NextResponse.redirect(new URL(destination, indexableHost ? process.env.SITE_URL! : request.url), 308) : NextResponse.next();
    if (!indexableHost || /^\/(api|design-system|portfoy-demo)(\/|$)/.test(path)) {
      response.headers.set("X-Robots-Tag", "noindex, nofollow");
    }
    return response;
  }
  const config = supabaseConfig();
  if (!config) {
    const response = NextResponse.next();
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }
  let response = NextResponse.next({ request });
  const client = createServerClient<Database>(config.url, config.key, {
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(entries) {
        entries.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        entries.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  if (request.cookies.getAll().some(({ name }) => /^sb-.+-auth-token(?:\.\d+)?$/.test(name))) {
    await client.auth.getClaims();
  }
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = { matcher: ["/((?!_next/|media/|favicon.ico).*)"] };
