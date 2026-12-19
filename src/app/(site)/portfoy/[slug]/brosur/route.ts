import { generateBrochure } from "@/features/property/brochure";
import { propertyRepository } from "@/features/property/repository";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const property = await propertyRepository.bySlug(slug);
  if (!property || property.origin === "intake") return new Response(null, { status: 404 });

  const pdf = await generateBrochure(property);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${property.slug.replace(/[^a-z0-9-]/g, "")}-sinerji.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
