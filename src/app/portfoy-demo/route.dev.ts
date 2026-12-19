import { readFile } from "node:fs/promises";
import path from "node:path";

export async function GET() {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });
  const bytes = await readFile(path.join(process.cwd(), "src/features/design-preview/coastal-residence.webp"));
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": "image/webp", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
