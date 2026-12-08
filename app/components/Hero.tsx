"use client";

import { useState } from "react";
import { carouselProducts, collections, initialProductIndex, productHref } from "../data/products";
import { AboutEgo } from "./AboutEgo";
import { CollectionCTA } from "./CollectionCTA";
import { CollectionLine } from "./CollectionLine";
import { useStorefrontArrival } from "./collectionNavigation";
import { Header } from "./Header";
import { ProductCarousel } from "./ProductCarousel";
import { SignatureFooter } from "./SignatureFooter";
import { heroIntroScript } from "./heroIntro";
import { rememberStorefrontEntry } from "./storefrontHistory";

export function Hero() {
  useStorefrontArrival();
  const [collectionId, setCollectionId] = useState(carouselProducts[initialProductIndex]?.collectionId);
  const collection = collections.find(({ id }) => id === collectionId);

  return (
    <div className="signature" id="top" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: heroIntroScript }} />
      <Header />
      <main className="hero-stage">
        <section className="hero" aria-labelledby="signature-title" onFocusCapture={(event) => {
          const target = event.target;
          if (!(target instanceof HTMLElement) || target.tabIndex < 0 || !target.matches(":focus-visible")) return;
          // Shift-Tab from the catalog can focus a control behind its white surface.
          const edge = event.currentTarget.nextElementSibling?.getBoundingClientRect().top;
          const focusBottom = target.getBoundingClientRect().bottom + 8;
          if (edge !== undefined && edge < focusBottom) {
            window.scrollBy({ top: edge - focusBottom, behavior: "instant" });
          }
        }}>
          <div className="hero-composition">
            <ProductCarousel onActiveChange={({ collectionId }) => setCollectionId(collectionId)} onSelect={({ slug }) => {
              rememberStorefrontEntry();
              window.location.assign(productHref(slug));
            }} />
            <div className="hero-footer">
              <h1 id="signature-title" lang="en" tabIndex={-1}>{collection?.title}</h1>
              {collection && <CollectionCTA slug={collection.slug} />}
            </div>
          </div>
        </section>
        <CollectionLine />
        <AboutEgo />
      </main>
      <SignatureFooter />
    </div>
  );
}
