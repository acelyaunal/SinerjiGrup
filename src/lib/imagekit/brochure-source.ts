import { Resolver } from "node:dns/promises";
import { get } from "node:https";
import { BlockList } from "node:net";

const imagePath = /^(?:\/[A-Za-z0-9_-]+)+\/public\/properties\/[a-f0-9-]{36}\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.(?:jpe?g|png|webp|avif)$/i;

export function approvedBrochureImage(source: string, endpoint: string | undefined) {
  const base = endpoint && URL.parse(endpoint);
  const url = URL.parse(source);
  // Restrict server downloads to the provider's fixed public CDN hostname and configured tenant.
  if (!base || !url || [base,url].some(value => value.protocol !== "https:" ||
    value.hostname !== "ik.imagekit.io" || value.port || value.username || value.password || value.hash || value.search)) return undefined;
  const tenant = base.pathname.replace(/\/$/, "");
  if (!/^\/[A-Za-z0-9_-]+$/.test(tenant) || !imagePath.test(url.pathname) ||
    !url.pathname.startsWith(`${tenant}/public/properties/`)) return undefined;
  return url;
}

const nonPublic = new BlockList();
for (const [network, prefix] of [
  ["0.0.0.0",8],["10.0.0.0",8],["100.64.0.0",10],["127.0.0.0",8],["169.254.0.0",16],
  ["172.16.0.0",12],["192.0.0.0",24],["192.0.2.0",24],["192.168.0.0",16],["198.18.0.0",15],
  ["198.51.100.0",24],["203.0.113.0",24],["224.0.0.0",4],["240.0.0.0",4],
] as const) nonPublic.addSubnet(network, prefix);

export async function downloadBrochureImage(url: URL, budget: { remaining: number }, signal: AbortSignal) {
  if (!approvedBrochureImage(url.href, process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT)) return undefined;
  const addresses = await new Resolver({ timeout: 900, tries: 1 }).resolve4(url.hostname);
  if (!addresses.length || addresses.some(address => nonPublic.check(address))) return undefined;
  signal.throwIfAborted();
  const response = await new Promise<import("node:http").IncomingMessage>((resolve, reject) => {
    get({ hostname: addresses[0], servername: url.hostname, headers: { Host: url.hostname },
      path: url.pathname, signal, agent: false }, resolve).once("error", reject);
  });
  const type = response.headers["content-type"]?.split(";")[0];
  const limit = Math.min(2_000_000, budget.remaining);
  if (response.statusCode !== 200 || !type || !["image/jpeg","image/png","image/webp","image/avif"].includes(type) ||
      Number(response.headers["content-length"]) > limit) {
    response.destroy();
    return undefined;
  }
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of response) {
    const data = Buffer.from(chunk);
    size += data.byteLength;
    budget.remaining -= data.byteLength;
    if (size > limit || budget.remaining < 0) {
      response.destroy();
      return undefined;
    }
    chunks.push(data);
  }
  return Buffer.concat(chunks, size);
}
