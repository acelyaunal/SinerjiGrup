import { readFile } from "node:fs/promises";
import { z } from "zod";
import { reconcilePrivateMedia } from "../src/lib/imagekit/reconcile.ts";

const [providerFile, localFile] = process.argv.slice(2);
if (!providerFile || !localFile) throw new Error("İzinli ImageKit özel dosya listesi ve media kayıt listesi gerekli.");
const [provider, local] = await Promise.all([providerFile, localFile].map(async file => JSON.parse(await readFile(file, "utf8"))));
const objects = z.array(z.object({ fileId: z.string().min(1), filePath: z.string().min(1) })).parse(provider);
const records = z.array(z.object({ provider_id: z.string().min(1), storage_path: z.string().min(1) })).parse(local);
console.log(JSON.stringify(reconcilePrivateMedia(objects, records), null, 2));
