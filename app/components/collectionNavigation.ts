"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect } from "react";
import { collections, collectionAnchor, storefrontHome } from "../data/products";
import { readStorefrontEntry, rememberStorefrontEntry } from "./storefrontHistory";
import { scrollToSection } from "./storefrontScroll";

export const collectionLocationEvent = "ego:collection-location";

export function collectionAtHash() {
  return collections.find(({ slug }) => location.hash === `#${collectionAnchor(slug)}`)?.slug;
}

export function useCollectionNavigation() {
  const router = useRouter();

  return {
    navigate(href: string) {
      const url = new URL(href, location.origin);
      if (location.pathname === storefrontHome) {
        const collection = collections.find(({ slug }) => url.hash === `#${collectionAnchor(slug)}`);
        if (!collection) return;
        scrollToSection(collectionAnchor(collection.slug));
        history.replaceState({ ...history.state, egoOpenCollection: collection.slug }, "");
        window.dispatchEvent(new Event(collectionLocationEvent));
        return;
      }

      rememberStorefrontEntry();
      history.scrollRestoration = "manual";
      router.push(href.slice(storefrontHome.length - 1), { scroll: false });
    },
  };
}

export function useStorefrontArrival() {
  useLayoutEffect(() => {
    let frame = 0;

    const restoreScroll = () => {
      const saved = readStorefrontEntry();
      const anchor = document.getElementById(location.hash.slice(1));
      const header = document.querySelector<HTMLElement>(".header");
      const top = saved?.y ?? (anchor ? window.scrollY + anchor.getBoundingClientRect().top - (header?.offsetHeight ?? 0) : 0);
      window.scrollTo({ top, behavior: "instant" });
    };
    const restoreSectionOnPop = () => {
      if (location.pathname !== storefrontHome || history.scrollRestoration !== "manual") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(restoreScroll);
    };

    window.addEventListener("popstate", restoreSectionOnPop);
    if (location.hash || readStorefrontEntry()) {
      // Restore after the open collection and its cards have reserved their space.
      frame = requestAnimationFrame(restoreScroll);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", restoreSectionOnPop);
    };
  }, []);
}
