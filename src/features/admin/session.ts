import "server-only";
import { cache } from "react";
import { redirect, notFound } from "next/navigation";
import { authorizeStaff } from "@/lib/supabase/staff";
import type { StaffRole } from "@/lib/supabase/database.types";

const currentSession = cache(() => authorizeStaff());

export async function requireAdminSession(roles?: readonly StaffRole[]) {
  const result = await currentSession();
  if (result.status === 401 || result.status === 503) redirect("/admin/login");
  if (result.status === 403 || (roles && !roles.includes(result.role))) notFound();
  return result;
}
