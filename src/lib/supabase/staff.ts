import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseConfig } from "./config";
import type { Database, StaffRole } from "./database.types";

export async function staffClient() {
  const config = supabaseConfig();
  if (!config) return undefined;
  const jar = await cookies();
  return createServerClient<Database>(config.url, config.key, {
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (entries) => {
        try {
          entries.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // Server Components are read-only. Proxy refreshes staff cookies.
        }
      },
    },
  });
}

export async function authorizeStaff(allowed?: readonly StaffRole[]) {
  const client = await staffClient();
  if (!client) return { status: 503 as const };
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return { status: 401 as const };
  const { data: role, error: roleError } = await client.rpc("current_staff_role");
  if (roleError) return { status: 503 as const };
  if (!role || (allowed && !allowed.includes(role))) return { status: 403 as const };
  return { status: 200 as const, client, role, userId: data.user.id };
}
