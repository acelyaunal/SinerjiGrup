import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { intakeProperties, isLocalIntakeHost } from "@/features/property/local-intake";

export async function GET(request: Request, context: { params: Promise<{ record: string; photo: string }> }) {
  if (!isLocalIntakeHost(request.headers.get("host") ?? "")) return new Response(null, { status: 404 });
  const { record, photo } = await context.params;
  if (![record, photo].every((value) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value))) return new Response(null, { status: 404 });
  const path = `/api/yerel-portfoy/${record}/${photo}`;
  if (!intakeProperties.some(({ images }) => images.some(({ src }) => src === path))) return new Response(null, { status: 404 });
  try {
    const file = await readFile(join(process.cwd(), ".local", "ilanlar", record, `${photo}.webp`));
    return new Response(new Uint8Array(file), {
      headers: { "Content-Type": "image/webp", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return new Response(null, { status: 404 });
  }
}
