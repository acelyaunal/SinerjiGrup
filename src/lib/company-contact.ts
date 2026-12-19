import "server-only";
import { company } from "@/config/company";
import { cache } from "react";
import { connection } from "next/server";
import { z } from "zod";
import { publicDatabase } from "./supabase/public-client";

export const publicCompanyContact = cache(async () => {
  const client = publicDatabase();
  if (!client) return undefined;
  await connection();
  const { data } = await client.rpc("company_contact_public");
  return z.object({
    phone: z.string().regex(/^\+[1-9]\d{7,14}$/).nullable(),
    email: z.email().nullable(),
  }).safeParse(data).data;
});

export function companyPhones(primary?: string | null) {
  return [...new Set([primary ?? company.telephone?.value, company.officeTelephone?.value, company.secondaryTelephone?.value])]
    .filter((phone): phone is string => !!phone);
}

export function displayCompanyPhone(phone: string) {
  return phone.replace(/^(\+90)(\d{3})(\d{3})(\d{2})(\d{2})$/, "$1 $2 $3 $4 $5");
}
