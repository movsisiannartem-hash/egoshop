/* The storefront serves sized originals from its static export. */
/* eslint-disable @next/next/no-img-element */
import type { FounderPhoto as Photo } from "../data/founder";
import { storefrontHome } from "../data/products";

export function FounderPhoto({ photo, className }: { photo: Photo; className: string }) {
  return (
    <img className={className} src={`${storefrontHome}${photo.src}`} alt={photo.alt}
      width={photo.width} height={photo.height} loading="lazy" decoding="async" />
  );
}
