import Image, { type ImageProps } from "next/image";
import { imagekitResponsive } from "@/lib/imagekit/delivery";

export function PropertyPhoto(props: Omit<ImageProps, "src"> & { src: string }) {
  if (props.src.startsWith("/api/yerel-portfoy/")) return <Image {...props} alt={props.alt} unoptimized />;
  const remote = imagekitResponsive(props.src);
  if (!remote) return <Image quality={85} {...props} alt={props.alt} />;

  return <picture style={props.fill ? { position: "absolute", inset: 0 } : undefined}>
    <source sizes={props.sizes ?? "100vw"} srcSet={remote.srcSet} />
    <Image {...props} src={remote.src} alt={props.alt} unoptimized />
  </picture>;
}
