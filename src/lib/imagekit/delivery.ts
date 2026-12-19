const publicPath = /^\/public\/properties\/[a-f0-9-]{36}\/[a-zA-Z0-9/_-]+\.[A-Za-z0-9]+$/;

export function imagekitAsset(path: string, endpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT) {
  if (!endpoint || !publicPath.test(path) || path.includes("//")) return undefined;
  const base = URL.parse(endpoint);
  if (!base || base.protocol !== "https:" || base.username || base.password || base.search || base.hash) return undefined;
  base.pathname = base.pathname.replace(/\/$/, "") + path;
  return base.href;
}

export function imagekitResponsive(src: string, endpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT) {
  const base = endpoint ? URL.parse(endpoint) : null;
  const url = URL.parse(src);
  if (!base || !url || base.origin !== url.origin ||
      !publicPath.test(url.pathname.slice(base.pathname.replace(/\/$/, "").length)) ||
      !url.pathname.startsWith(base.pathname.replace(/\/$/, "") + "/public/properties/")) return undefined;

  function transform(width: number) {
    const variant = new URL(src);
    variant.searchParams.set("tr", `w-${width},q-86,f-auto`);
    return variant.href;
  }
  return { src: transform(960), srcSet: [240, 480, 768, 960, 1280, 1600, 1920, 2200].map((width) => `${transform(width)} ${width}w`).join(", ") };
}
