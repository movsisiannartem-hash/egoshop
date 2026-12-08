import { sizeChartImage, storefrontHome } from "../data/products";
import type { Product } from "../data/products";

export const sizeChartIndex = 2;

export type ProductPhoto = {
  src: string;
  srcSet?: string;
  detail: string;
  thumbnail: string;
  label: string;
};

export function productPhotos(product: Product): ProductPhoto[] {
  return [
    {
      src: product.image,
      srcSet: `${product.smallImage} 640w, ${product.mediumImage} 960w, ${product.image} 1280w, ${product.largeImage} 1920w`,
      detail: product.backOriginal,
      thumbnail: product.backThumbnail,
      label: "Вид сзади",
    },
    { src: product.frontImage, detail: product.frontOriginal, thumbnail: product.frontThumbnail, label: "Вид спереди" },
    { src: sizeChartImage, detail: sizeChartImage, thumbnail: `${storefrontHome}signature/size-chart-thumb.webp`, label: "Размерная сетка" },
    ...(product.additionalPhotos ?? []).map((photo) => ({ ...photo, detail: photo.src })),
  ];
}
