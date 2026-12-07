/* eslint-disable @next/next/no-img-element -- the static export uses shared, pre-sized WebP files. */
"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { isSameTabClick } from "../components/storefrontScroll";
import { readStorefrontEntry, rememberStorefrontEntry } from "../components/storefrontHistory";
import { priceFormat, productHref } from "../data/products";
import type { Product } from "../data/products";

const whiteSizes = [
  "(width < 720px) calc(min(clamp(230px, calc(446px - 30vw), 290px), calc(.74 * (100vw - 2 * clamp(20px, 5.75vw, 28px)))) * 1.12)",
  "calc(clamp(230px, 19.5vw, 280px) * 1.12)",
].join(", ");

export function CatalogGrid({ products }: { products: readonly Product[] }) {
  const grid = useRef<HTMLUListElement>(null);
  const [visibleImages, setVisibleImages] = useState<ReadonlySet<string>>(() => new Set(products.slice(0, 2).map(({ id }) => id)));
  const [frontReady, setFrontReady] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const frontImage = products[0]?.frontImage;

  useLayoutEffect(() => {
    const saved = readStorefrontEntry();
    if (!saved?.seen.length) return;
    const seen = new Set(saved.seen);
    setVisibleImages((previous) => new Set([...previous, ...seen]));
    grid.current?.querySelectorAll<HTMLElement>("[data-catalog-image]").forEach((photo) => {
      if (!seen.has(photo.dataset.catalogImage!)) return;
      const card = photo.closest<HTMLElement>(".catalog-card");
      if (card) card.dataset.catalogReveal = "shown";
    });
  }, []);

  useEffect(() => {
    const photos = grid.current?.querySelectorAll<HTMLElement>("[data-catalog-image]");
    if (!photos?.length) return;
    if (!("IntersectionObserver" in window)) {
      setVisibleImages(new Set(products.map(({ id }) => id)));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const visible: string[] = [];
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        const id = (target as HTMLElement).dataset.catalogImage;
        if (id) visible.push(id);
        observer.unobserve(target);
      }
      if (visible.length) setVisibleImages((previous) => new Set([...previous, ...visible]));
    }, { rootMargin: "240px 0px 360px" });
    photos.forEach((photo) => observer.observe(photo));
    return () => observer.disconnect();
  }, [products]);

  useEffect(() => {
    const list = grid.current;
    if (!list || !("IntersectionObserver" in window)) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const cards = Array.from(list.querySelectorAll<HTMLElement>(".catalog-card:not([data-catalog-reveal])"));
    const inView = new Map<HTMLElement, number>();
    const ready = new Set<HTMLElement>();
    let revealTimer: number | undefined;
    let nextRevealAt = 0;
    let disposed = false;

    function revealNext() {
      window.clearTimeout(revealTimer);
      const now = performance.now();
      for (const card of cards) {
        const entered = inView.get(card);
        if (entered === undefined) continue;
        const photoReady = ready.has(card);
        if (!motion.matches) {
          // A stalled image must not keep the product and the rest of the row hidden.
          const delay = Math.max(nextRevealAt, photoReady ? 0 : entered + 1100) - now;
          if (delay > 0) {
            revealTimer = window.setTimeout(revealNext, delay);
            return;
          }
          if (!photoReady) card.dataset.catalogPhotoLate = "";
          nextRevealAt = now + 100;
        }
        inView.delete(card);
        observer.unobserve(card);
        card.dataset.catalogReveal = motion.matches ? "shown" : "running";
      }
    }

    function preparePhoto(target: EventTarget | null) {
      if (!(target instanceof HTMLImageElement) || !target.matches(".catalog-back")) return;
      const card = target.closest<HTMLElement>(
        '.catalog-card:is([data-catalog-reveal="pending"], [data-catalog-photo-late])',
      );
      if (!card || ready.has(card)) return;

      // Start the reveal once the image can paint. A failed image still exposes the product link.
      void target.decode().catch(() => undefined).then(() => {
        if (disposed || !target.complete) return;
        ready.add(card);
        delete card.dataset.catalogPhotoLate;
        revealNext();
      });
    }

    // Observe the stationary list item. Only its contents move during the reveal.
    const observer = new IntersectionObserver((entries) => {
      for (const { intersectionRatio, target } of entries) {
        const card = target as HTMLElement;
        if (card.dataset.catalogReveal !== "pending") continue;
        if (intersectionRatio >= 0.14) inView.set(card, performance.now());
        else inView.delete(card);
      }
      revealNext();
    }, { threshold: 0.14 });

    for (const card of cards) {
      card.dataset.catalogReveal = "pending";
      observer.observe(card);
      preparePhoto(card.querySelector(".catalog-back"));
    }

    const onPhoto = (event: Event) => preparePhoto(event.target);
    const finishReveal = (event: AnimationEvent) => {
      if (event.animationName !== "catalog-reveal" || !(event.target instanceof HTMLElement)) return;
      const card = event.target.closest<HTMLElement>(".catalog-card");
      if (card) card.dataset.catalogReveal = "shown";
    };
    const showFocusedCard = (event: FocusEvent) => {
      if (!(event.target instanceof HTMLElement)) return;
      const card = event.target.closest<HTMLElement>(".catalog-card");
      if (!card) return;
      card.dataset.catalogReveal = "shown";
      observer.unobserve(card);
      inView.delete(card);
      revealNext();
    };
    const finishRunningReveals = () => {
      window.clearTimeout(revealTimer);
      nextRevealAt = 0;
      for (const card of cards) {
        if (card.dataset.catalogReveal === "running") card.dataset.catalogReveal = "shown";
      }
    };
    const onMotionChange = () => {
      finishRunningReveals();
      revealNext();
    };
    list.addEventListener("load", onPhoto, true);
    list.addEventListener("error", onPhoto, true);
    list.addEventListener("focusin", showFocusedCard);
    list.addEventListener("animationend", finishReveal);
    motion.addEventListener("change", onMotionChange);
    return () => {
      disposed = true;
      observer.disconnect();
      list.removeEventListener("load", onPhoto, true);
      list.removeEventListener("error", onPhoto, true);
      list.removeEventListener("focusin", showFocusedCard);
      list.removeEventListener("animationend", finishReveal);
      motion.removeEventListener("change", onMotionChange);
      finishRunningReveals();
      for (const card of cards) {
        if (card.dataset.catalogReveal === "pending") delete card.dataset.catalogReveal;
        delete card.dataset.catalogPhotoLate;
      }
    };
  }, [products]);

  useEffect(() => {
    const list = grid.current;
    if (!frontImage || !list) return;
    const source = frontImage;
    const catalog = list;

    const pointer = matchMedia("(hover: hover) and (pointer: fine)");
    const front = new Image();
    front.fetchPriority = "low";
    let disposed = false;
    let requested = false;

    async function prepareFront() {
      if (!pointer.matches) {
        setHoveredId(null);
        return;
      }
      if (requested) return;
      const loaded = Array.from(catalog.querySelectorAll<HTMLImageElement>(".catalog-back"))
        .some((back) => back.complete && back.naturalWidth > 0);
      if (!loaded) return;
      requested = true;
      front.src = source;
      try {
        await front.decode();
      } catch {
        requested = false;
        return;
      }
      if (!disposed) setFrontReady(true);
    }

    list.addEventListener("load", prepareFront, true);
    pointer.addEventListener("change", prepareFront);
    void prepareFront();

    return () => {
      disposed = true;
      list.removeEventListener("load", prepareFront, true);
      pointer.removeEventListener("change", prepareFront);
    };
  }, [frontImage]);

  return (
    <ul ref={grid} className="catalog-grid" role="list">
      {products.map((product) => {
        const shouldLoad = visibleImages.has(product.id);
        const image = (
          <img
            className="catalog-back"
            src={product.image}
            srcSet={`${product.smallImage} 640w, ${product.mediumImage} 960w, ${product.image} 1280w, ${product.largeImage} 1920w`}
            sizes={whiteSizes}
            width={1280}
            height={1379}
            decoding="async"
            fetchPriority="low"
            alt={`Футболка ${product.title}, вид сзади, принт с ${product.player}`}
            draggable={false}
          />
        );
        return (
          <li key={product.id} className="catalog-card">
            <article
              onPointerEnter={(event) => {
                const back = event.currentTarget.querySelector<HTMLImageElement>(".catalog-back");
                if (event.pointerType === "mouse" && back?.complete && back.naturalWidth) setHoveredId(product.id);
              }}
              onPointerLeave={() => setHoveredId((id) => id === product.id ? null : id)}
            >
              <a className="catalog-link" href={productHref(product.slug)} onClick={(event) => {
                if (!isSameTabClick(event)) return;
                rememberStorefrontEntry();
                if (!matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
                const photos = event.currentTarget.querySelector(".catalog-photos");
                const activeImage = photos?.querySelector<HTMLImageElement>(
                  photos.getAttribute("data-front") === "true" ? ".catalog-front" : ".catalog-back",
                );
                if (!activeImage?.complete || !activeImage.naturalWidth) return;
                activeImage.style.viewTransitionName = "ego-garment";
                window.addEventListener("pageshow", () => { activeImage.style.viewTransitionName = ""; }, { once: true });
              }}>
              <div className="catalog-photos" data-catalog-image={product.id}
                data-front={frontReady && hoveredId === product.id}>
                {shouldLoad ? image : <noscript>{image}</noscript>}
                {shouldLoad && frontReady && (
                  <img
                    className="catalog-front"
                    src={product.frontImage}
                    width={960}
                    height={1034}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                  />
                )}
              </div>
              <div className="catalog-details">
                <h2 lang="en">{product.title}</h2>
                <p className="catalog-player">{product.player}</p>
                <p className="catalog-price">{priceFormat.format(product.price)}</p>
              </div>
              </a>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
