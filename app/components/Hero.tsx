"use client";

import { productHref } from "../data/products";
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
            <ProductCarousel onSelect={({ slug }) => {
              rememberStorefrontEntry();
              window.location.assign(productHref(slug));
            }} />
            <div className="hero-footer">
              <h1 id="signature-title" lang="en" tabIndex={-1}>Counter-Strike Collection</h1>
              <CollectionCTA />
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
