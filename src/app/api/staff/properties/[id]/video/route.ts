import type { NextRequest } from "next/server";
import { handlePropertyUpload } from "@/features/admin/property-upload-route";

export const runtime = "nodejs";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handlePropertyUpload(request, (await params).id, "video");
}
