"use client";

/* eslint-disable @next/next/no-img-element -- the cover uses the existing responsive storefront assets. */
import Link from "next/link";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { useEffect, useRef } from "react";
import { collectionAnchor, collectionHref, collectionProducts, collections, storefrontHome } from "../data/products";
import { useCollectionNavigation } from "./collectionNavigation";

const collectionEntries = collections.map((collection) => {
  const products = collectionProducts(collection.id);
  const preview = collection.previewProductIds.flatMap((id) => {
    const product = products.find((entry) => entry.id === id);
    return product ? [product] : [];
  });
  return { collection, preview };
});

export function CollectionLine() {
  const section = useRef<HTMLElement>(null);
  const { navigate } = useCollectionNavigation();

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
          {collectionEntries.map(({ collection, preview }) => {
            const split = collection.title.lastIndexOf(" ");
            const url = collectionHref(collection.slug);
            return (
              <li key={collection.id}>
                <Link id={collectionAnchor(collection.slug)} className="collection-row" href={url.slice(storefrontHome.length - 1)}
                  onNavigate={(event) => {
                    event.preventDefault();
                    navigate(url, "forward");
                  }}>
                  <span className="collection-row-media">
                    <span className="collection-preview">
                      {preview.map((product) => (
                        <img key={product.id} className="collection-preview-photo" src={product.smallImage}
                          srcSet={`${product.smallImage} 640w, ${product.mediumImage} 960w`}
                          sizes="(width < 720px) 48vw, 320px" width={640} height={640}
                          loading="lazy" decoding="async" alt="" />
                      ))}
                    </span>
                  </span>
                  <strong className="collection-row-title" lang="en">
                    {split < 0 ? collection.title : <>{collection.title.slice(0, split)}<br />{collection.title.slice(split + 1)}</>}
                  </strong>
                  <ArrowUpRightIcon className="collection-row-arrow" weight="light" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
