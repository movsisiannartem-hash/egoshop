"use client";

import { useCallback, useLayoutEffect, useState } from "react";
import { CatalogGrid } from "../catalog/CatalogGrid";
import { productHref, products } from "../data/products";
import "../catalog/catalog.css";
import { AboutEgo } from "./AboutEgo";
import { CollectionCTA } from "./CollectionCTA";
import { Header } from "./Header";
import { ProductCarousel } from "./ProductCarousel";
import { SignatureFooter } from "./SignatureFooter";
import { heroIntroScript } from "./heroIntro";
import { storefrontViewportScript } from "./storefrontViewport";
import { readStorefrontEntry, rememberStorefrontEntry } from "./storefrontHistory";

const catalogThemeScript = `
if (new URLSearchParams(location.search).get("catalog") === "black") {
  document.currentScript.parentElement.dataset.catalogTheme = "black";
}
`;

export function Hero() {
  const [carouselReady, setCarouselReady] = useState(false);
  const markCarouselReady = useCallback(() => setCarouselReady(true), []);

  useLayoutEffect(() => {
    const saved = readStorefrontEntry();
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (saved && navigation?.type === "back_forward") {
      window.scrollTo({ top: saved.y, behavior: "instant" });
    }
  }, []);

  return (
    <div className="signature" id="top" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: catalogThemeScript + storefrontViewportScript + heroIntroScript }} />
      <Header />
      <main>
        <div className="hero-stage">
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
              <ProductCarousel onSelect={({ slug }) => {
                rememberStorefrontEntry();
                window.location.assign(productHref(slug));
              }} onReady={markCarouselReady} />
              <div className="hero-footer">
                <h1 id="signature-title" lang="en" tabIndex={-1}>Counter-Strike Collection</h1>
                <CollectionCTA />
              </div>
            </div>
          </section>
          <section id="catalog" className="catalog" aria-label="Каталог" tabIndex={-1}>
            <CatalogGrid products={products} carouselReady={carouselReady} />
          </section>
        </div>
        <AboutEgo />
      </main>
      <SignatureFooter />
    </div>
  );
}
