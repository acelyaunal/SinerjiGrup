import { z } from "zod";

const noticeVersion = /^[A-Za-z0-9._-]{1,64}$/;
const input=z.object({
  name:z.string().trim().min(2).max(120),email:z.union([z.email().max(254),z.literal("")]),
  phone:z.union([z.string().regex(/^\+[1-9]\d{7,14}$/),z.literal("")]),
  message:z.string().trim().min(4).max(1600),version:z.string().regex(noticeVersion),
}).refine(data=>data.email!==""||data.phone!=="");
export function parseInquiryForm(form: FormData) {
  if (form.get("website")) return "spam" as const;
  const phone = String(form.get("phone") ?? "").trim().replace(/[ ().-]/g, "");
  return input.safeParse({
    name: form.get("name"), email: String(form.get("email") ?? "").trim(), phone,
    message: form.get("message"), version: form.get("version"),
  });
}
