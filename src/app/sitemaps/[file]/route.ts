import { sitemap } from "@/lib/seo/sitemap";

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const match = /^(0|[1-9]\d{0,5})\.xml$/.exec((await params).file);
  return match ? sitemap(Number(match[1])) : new Response(null, { status: 404 });
}
