import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { z } from "zod";
import { publicDatabase } from "@/lib/supabase/public-client";

const schema = z.object({ version:z.string(),notice:z.string(),marketingLabel:z.string().optional(),marketingText:z.string().optional() });
export type CrmNotice = z.output<typeof schema>;

export const publicPolicy = cache(async () => {
  const secret = process.env.CRM_INTAKE_SECRET;
  if(!secret||secret.length<32)return undefined;
  const client = publicDatabase();
  if(!client)return undefined;
  await connection();
  const result = await client.rpc("crm_public_notice");
  if(result.error)return undefined;
  const parsed = schema.safeParse(result.data);
  return parsed.success ? parsed.data : undefined;
});
