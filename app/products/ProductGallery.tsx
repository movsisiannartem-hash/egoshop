"use client";

/* The original transparent photos have shared, pre-sized WebP versions. */
import { useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, Ref } from "react";
import type { Product } from "../data/products";

import { GalleryArrows, GalleryThumbnails } from "./GalleryControls";
import { ProductLightbox } from "./ProductLightbox";
import type { LightboxHandle } from "./ProductLightbox";
import { productPhotos, sizeChartIndex } from "./productPhotos";
import { SizeChartDescription } from "./SizeChartDescription";

export type GalleryHandle = { openSizeChart: (source: HTMLElement) => void };

export function ProductGallery({ product, preview, ref }: { product: Product; preview: string; ref: Ref<GalleryHandle> }) {
  const photos = productPhotos(product);
  const lightbox = useRef<LightboxHandle>(null);
  const ignoreClick = useRef(false);

  useImperativeHandle(ref, () => ({
    openSizeChart(source) { lightbox.current?.open(sizeChartIndex, source, false); },
  }), []);

  const [active, setActive] = useState(0);
  const [backDecoded, setBackDecoded] = useState(false);
  const desired = useRef(0);
  const images = useRef<(HTMLImageElement | null)[]>([]);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);

  function decodeBack() {
    void images.current[0]?.decode().then(() => setBackDecoded(true), () => {});
  }

  useLayoutEffect(() => {
    // The browser may finish a preloaded response during hydration, before its load handler is attached.
    decodeBack();
  }, []);

  function select(index: number) {
    const next = (index + photos.length) % photos.length;
    const image = images.current[next];
    desired.current = next;
    if (!image) return;
    if (image.complete && image.naturalWidth) {
      setActive(next);
      return;
    }
    void image.decode().then(() => {
      if (desired.current === next) setActive(next);
    }, () => {
      if (desired.current === next) desired.current = active;
    });
  }

  function step(direction: -1 | 1) {
    select(desired.current + direction);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  }

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    ignoreClick.current = !event.isPrimary;
    if (!event.isPrimary || event.pointerType === "mouse") {
      gesture.current = null;
      return;
    }
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function onPointerUp(event: PointerEvent<HTMLButtonElement>) {
    const start = gesture.current;
    gesture.current = null;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= 8) ignoreClick.current = true;
    if (Math.abs(dx) >= 38 && Math.abs(dx) > Math.abs(dy) * 1.35) step(dx < 0 ? 1 : -1);
  }

  return (
    <>
      <section className="product-gallery" aria-label="Фотографии футболки" aria-roledescription="галерея" onKeyDown={onKeyDown}>
        <div className="product-gallery-stage">
          <button type="button" className="product-photos" aria-haspopup="dialog" aria-controls="product-lightbox"
            aria-label={`Открыть на весь экран: ${photos[active].label.toLowerCase()}`}
            onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => {
              gesture.current = null;
              ignoreClick.current = true;
            }}
            onClick={(event) => {
              if (event.detail === 0 || !ignoreClick.current) lightbox.current?.open(active, event.currentTarget, true);
              ignoreClick.current = false;
            }}>
            {!backDecoded && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="product-preview" data-active={active === 0} src={preview}
                width={1280} height={1280} alt="" aria-hidden="true" draggable={false} />
            )}
            {photos.map((photo, index) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={photo.src} ref={(image) => { images.current[index] = image; }}
                className={index === 0 ? "product-photo product-photo-back" : "product-photo"}
                data-active={index === active} data-garment={index < sizeChartIndex} aria-hidden={index !== active}
                src={photo.src} srcSet={photo.srcSet} sizes="(width < 720px) min(76vw, 414px), min(48vw, 530px)"
                width={1280} height={1280} draggable={false}
                fetchPriority={index === 0 ? "high" : "low"} decoding="async"
                onLoad={index === 0 ? decodeBack : undefined}
                alt={`${product.title}, ${photo.label.toLocaleLowerCase("ru")}`} />
            ))}
          </button>
          <GalleryArrows step={step} />
        </div>
        <GalleryThumbnails photos={photos} active={active} select={select} />
        {active === sizeChartIndex && <SizeChartDescription />}
        <p className="visually-hidden" aria-live="polite">{photos[active].label} · {active + 1} из {photos.length}</p>
      </section>
      <ProductLightbox ref={lightbox} photos={photos} onSelect={select} />
    </>
  );
}
