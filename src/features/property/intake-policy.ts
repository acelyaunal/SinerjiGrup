import "server-only";
import { supabaseConfig } from "@/lib/supabase/config";

// Keep the gallery and detail routes aligned with the standalone catalog.
export function canPreviewIntake() {
  return process.env.SEO_INDEXING !== "true" && !supabaseConfig();
}
