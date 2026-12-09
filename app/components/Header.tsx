"use client";

import { MagnifyingGlassIcon, ToteSimpleIcon, UserIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { useCartQuantity } from "../data/cart";
import { aboutHref } from "../data/founder";
import { catalogHref, storefrontHome } from "../data/products";
import { HeroBrandLogo } from "./HeroBrandLogo";
import { CartPanel, SearchPanel } from "./ShopPanels";
import { StorefrontNavigation } from "./StorefrontNavigation";
import { isSameTabClick, scrollToSection, scrollToSectionAfterMenu, scrollToTop } from "./storefrontScroll";
import type { StorefrontDestination, StorefrontSection } from "./storefrontScroll";
import { useStorefrontDialog } from "./useStorefrontDialog";
import { useCollectionNavigation } from "./collectionNavigation";

type HeaderSection = "hero" | StorefrontSection;

const sectionHash = (section: StorefrontSection) => `#${section}`;
const homeSection = (section: StorefrontSection) => `${storefrontHome}${sectionHash(section)}`;
export function Header({ productPage = false, collectionPage = false, allProducts = false, founderPage = false }: {
  productPage?: boolean;
  collectionPage?: boolean;
  allProducts?: boolean;
  founderPage?: boolean;
}) {
  const innerPage = productPage || collectionPage || founderPage;
  const { navigate } = useCollectionNavigation();
  const header = useRef<HTMLElement>(null);
  const [section, setSection] = useState<HeaderSection | null>(null);
  const quantity = useCartQuantity();
  const search = useStorefrontDialog();
  const cart = useStorefrontDialog();
  const searchInput = useRef<HTMLInputElement>(null);
  const showWordmark = innerPage || (section !== null && section !== "hero");

  useEffect(() => {
    if (innerPage) return;
    const bar = header.current;
    const catalog = document.getElementById("catalog");
    const stage = catalog?.closest(".hero-stage");
    const about = document.getElementById("about");
    const contacts = document.getElementById("contacts");
    if (!bar || !catalog || !about || !contacts || !stage) return;

    let catalogStart = Infinity;
    let aboutStart = Infinity;
    let contactsStart = Infinity;

    let visible = false;
    let atAbout = false;
    let atContacts = false;
    let currentSection: HeaderSection | null = null;
    let frame = 0;
    const reachesCatalog = (y: number) => y >= catalogStart - (visible ? 6 : 1);
    const reachesContacts = (y: number) => y >= contactsStart - (atContacts ? 6 : 1);
    const reachesAbout = (y: number) => y >= aboutStart - (atAbout ? 6 : 1);
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (document.body.hasAttribute("data-nav-locked")) return;

        const y = window.scrollY;
        visible = reachesCatalog(y);
        atAbout = reachesAbout(y);
        atContacts = reachesContacts(y);
        const nextSection = atContacts ? "contacts" : atAbout ? "about" : visible ? "catalog" : "hero";
        if (nextSection !== currentSection) {
          currentSection = nextSection;
          setSection(nextSection);
        }
      });
    };

    const measure = () => {
      if (document.body.hasAttribute("data-nav-locked")) return;
      const offset = window.scrollY - bar.offsetHeight;
      catalogStart = catalog.getBoundingClientRect().top + offset;
      aboutStart = about.getBoundingClientRect().top + offset;
      // When the footer fits in less than a viewport, use its last reachable alignment.
      contactsStart = Math.min(contacts.getBoundingClientRect().top + offset,
        document.documentElement.scrollHeight - window.innerHeight);
      schedule();
    };

    const sizes = new ResizeObserver(measure);
    sizes.observe(stage);
    sizes.observe(bar);
    sizes.observe(catalog);
    sizes.observe(about);
    sizes.observe(contacts);
    measure();
    const onScroll = () => {
      const y = window.scrollY;
      if (reachesCatalog(y) !== visible || reachesAbout(y) !== atAbout ||
        reachesContacts(y) !== atContacts) schedule();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("pageshow", measure);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pageshow", measure);
    };
  }, [innerPage]);

  function destination(target: StorefrontDestination) {
    if (target === "catalog") return allProducts ? "#catalog-products" : catalogHref;
    if (target === "about") return aboutHref;
    if (target === "contacts" && (collectionPage || founderPage)) return "#contacts";
    const section = target === "collections" ? "catalog" : target;
    return innerPage ? homeSection(section) : sectionHash(section);
  }

  function goToCatalog() {
    if (allProducts) scrollToSection("catalog-products");
    else navigate(catalogHref, "forward");
  }

  function onSection(target: StorefrontDestination) {
    if (target === "catalog") {
      goToCatalog();
    } else if (target === "about") {
      if (founderPage) scrollToTop("founder-title");
      else navigate(aboutHref, "forward");
    } else {
      const section = target === "collections" ? "catalog" : target;
      const href = destination(target);
      if (href.startsWith("#")) scrollToSectionAfterMenu(section);
      else navigate(href);
    }
  }

  return (
    <header ref={header} className="header" data-catalog-visible={section === "catalog"} data-about-visible={section === "about"}
      data-hero-visible={!innerPage && (section === null || section === "hero")}
      data-section-ready={innerPage || section !== null}>
      <StorefrontNavigation sectionHref={destination} onSection={onSection} />
      <a className="header-home" href={innerPage ? storefrontHome : "#top"} inert={!showWordmark} data-visible={showWordmark}
        aria-label="EGO — в начало страницы" onClick={(event) => {
          if (!isSameTabClick(event)) return;
          event.preventDefault();
          if (innerPage) navigate(homeSection("top"));
          else scrollToTop();
        }}>
        <HeroBrandLogo className="header-wordmark" />
      </a>
      <div className="header-tools">
        <button className="icon-button" type="button" aria-label="Поиск" aria-haspopup="dialog" aria-controls="storefront-search"
          onClick={(event) => search.open(event.currentTarget, searchInput.current, true)}>
          <MagnifyingGlassIcon weight="light" aria-hidden="true" />
        </button>
        <button className="icon-button account" type="button" aria-label="Личный кабинет" disabled>
          <UserIcon weight="light" aria-hidden="true" />
        </button>
        <button className="icon-button cart" type="button" aria-label={`Корзина. Количество товаров: ${quantity}`}
          aria-haspopup="dialog" aria-controls="storefront-cart" onClick={(event) => cart.open(event.currentTarget)}>
          <ToteSimpleIcon weight="light" aria-hidden="true" />
          <span aria-hidden="true">({quantity})</span>
        </button>
      </div>
      <SearchPanel dialog={search} input={searchInput} />
      <CartPanel dialog={cart} catalogHref={destination("catalog")} onCatalog={goToCatalog} />
    </header>
  );
}
