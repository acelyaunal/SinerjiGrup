import Image from "next/image";
import { inceburunPhoto, photoLicense } from "./editorial";

type Photo = typeof inceburunPhoto;

export function EditorialPhoto({ photo, sizes, eager = false }: {
  photo: Photo;
  sizes: string;
  eager?: boolean;
}) {
  const variant = (width: number) => `/media/${photo.name}-${width}.webp`;

  const avif = photo.name === inceburunPhoto.name
    ? photo.variants.map(width => `/media/${photo.name}-${width}-v1.avif ${width}w`).join(", ")
    : undefined;

  return (<>
    {eager && avif && <link rel="preload" as="image" type="image/avif" imageSrcSet={avif} imageSizes={sizes} fetchPriority="high" />}
    <picture>
      {avif && <source type="image/avif" srcSet={avif} sizes={sizes} />}
      <source type="image/webp" srcSet={photo.variants.map((width) => `${variant(width)} ${width}w`).join(", ")} sizes={sizes} />
      <Image src={variant(photo.width)} width={photo.width} height={photo.height} alt={photo.alt}
        unoptimized loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} />
    </picture>
  </>);
}

export function PhotoCredit({ photo }: { photo: Photo }) {
  return <><a href={photo.source}>{photo.author} / Wikimedia Commons</a> · <a href={photoLicense}>CC BY-SA 4.0</a> · Boyut ve kadraj uyarlaması</>;
}
