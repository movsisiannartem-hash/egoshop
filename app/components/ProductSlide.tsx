/* eslint-disable @next/next/no-img-element -- transparent responsive assets are pre-generated. */
import type { Product } from "../data/products";

export type SlidePosition = "offstage-left" | "previous" | "active" | "next" | "offstage-right";

// Size for the center throughout the carousel so moving a shirt never swaps its source.
const imageSizes = [
  "(min-width: 601px) and (max-height: 500px) and (orientation: landscape) min(33.9vw, 48.816svh)",
  "(min-width: 601px) and (max-width: 1100px) min(clamp(372.9px, calc(559.6px - 16.97vw), 457.6px), 60svh)",
  "(max-width: 600px) min(88vw, 457.6px)",
  "min(33.9vw, 60svh)",
].join(", ");

export function ProductSlide({
  product, position, offset, initial, onActivate,
}: {
  product: Product;
  position: SlidePosition;
  offset: number;
  initial: boolean;
  onActivate: () => void;
}) {
  const active = position === "active";
  const visible = position === "previous" || active || position === "next";
  const srcSet = `${product.smallImage} 640w, ${product.mediumImage} 960w, ${product.image} 1280w, ${product.largeImage} 1920w`;

  return (
    <button
      className="product-slide"
      type="button"
      data-position={position}
      data-offset={offset}
      data-product={product.slug}
      aria-label={active ? `Открыть футболку ${product.title}` : `Показать футболку ${product.title}`}
      aria-current={active ? "true" : undefined}
      aria-hidden={visible ? undefined : true}
      inert={!visible}
      onClick={onActivate}
    >
      <span className="product-visual">
        <img
          sizes={imageSizes}
          srcSet={initial ? srcSet : undefined}
          src={initial ? product.image : undefined}
          data-srcset={initial ? undefined : srcSet}
          data-src={initial ? undefined : product.image}
          width={1280}
          height={1280}
          alt=""
          draggable={false}
          fetchPriority={initial ? "high" : "low"}
        />
      </span>
    </button>
  );
}
