"use client";

/* eslint-disable @next/next/no-img-element -- the cover uses the existing responsive storefront assets. */
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CatalogGrid } from "../catalog/CatalogGrid";
import { collectionAnchor, collectionProducts, collections } from "../data/products";
import { collectionAtHash, collectionLocationEvent } from "./collectionNavigation";

const collectionEntries = collections.map((collection) => {
  const products = collectionProducts(collection.id);
  return { collection, products, cover: products.find(({ id }) => id === collection.coverProductId) };
});

export function CollectionLine() {
  const section = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [mounted, setMounted] = useState<string[]>([]);
  const [animate, setAnimate] = useState(false);

  function show(slug: string | null, withMotion: boolean) {
    setOpen(slug);
    setAnimate(withMotion);
    if (slug) setMounted((previous) => previous.includes(slug) ? previous : [...previous, slug]);
  }

  useLayoutEffect(() => {
    const restore = () => {
      const slug = history.state?.egoOpenCollection;
      show(slug === undefined ? collectionAtHash() ?? null : slug, false);
    };
    const openFromNavigation = () => show(collectionAtHash() ?? null, true);
    restore();
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    window.addEventListener(collectionLocationEvent, openFromNavigation);
    return () => {
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
      window.removeEventListener(collectionLocationEvent, openFromNavigation);
    };
  }, []);

  useEffect(() => {
    if (!("IntersectionObserver" in window) || !matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const covers = Array.from(section.current?.querySelectorAll<HTMLElement>(".collection-row-media") ?? []);
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        (target as HTMLElement).dataset.coverReveal = "shown";
        observer.unobserve(target);
      }
    }, { threshold: 0.12 });
    for (const cover of covers) {
      if (cover.getBoundingClientRect().top < window.innerHeight) continue;
      cover.dataset.coverReveal = "pending";
      observer.observe(cover);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} id="catalog" className="collection-line" aria-labelledby="collections-title" tabIndex={-1}>
      <div className="collection-line-inner">
        <h2 id="collections-title">Коллекции</h2>
        <ul className="collection-line-list">
          {collectionEntries.map(({ collection, products, cover }) => {
            const split = collection.title.lastIndexOf(" ");
            const id = collectionAnchor(collection.slug);
            const expanded = open === collection.slug;
            return (
              <li key={collection.id}>
                <button id={id} type="button" className="collection-row" aria-expanded={expanded}
                  aria-controls={`${id}-products`} onClick={() => {
                    const slug = expanded ? null : collection.slug;
                    history.replaceState({ ...history.state, egoOpenCollection: slug }, "");
                    show(slug, true);
                  }}>
                  {cover && (
                    <span className="collection-row-media">
                      <img className="collection-row-cover" src={cover.mediumImage}
                        srcSet={`${cover.smallImage} 640w, ${cover.mediumImage} 960w, ${cover.image} 1280w, ${cover.largeImage} 1920w`}
                        sizes="(width < 720px) 185vw, (width < 1280px) 110vw, 1280px" width={1280} height={1280}
                        loading="lazy" decoding="async" alt="" />
                    </span>
                  )}
                  <strong className="collection-row-title" lang="en">
                    {split < 0 ? collection.title : <>{collection.title.slice(0, split)}<br />{collection.title.slice(split + 1)}</>}
                  </strong>
                  <ArrowUpRightIcon className="collection-row-arrow" weight="light" aria-hidden="true" />
                </button>
                <div id={`${id}-products`} className="collection-products-panel"
                  data-expanded={expanded} data-animate={animate} inert={!expanded}>
                  <div className="collection-products-clip">
                    {mounted.includes(collection.slug) && (
                      <section className="catalog" aria-label={collection.title}>
                        <CatalogGrid products={products} />
                      </section>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
