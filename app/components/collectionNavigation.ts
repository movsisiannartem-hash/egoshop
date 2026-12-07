"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect } from "react";
import { storefrontHome } from "../data/products";
import { readStorefrontEntry, rememberStorefrontEntry } from "./storefrontHistory";

type Arrival = {
  pathname: string;
  fromHome: boolean;
  finish: () => void;
};

let arrival: Arrival | undefined;

export function useCollectionNavigation() {
  const router = useRouter();

  return {
    navigate(href: string, direction?: "forward" | "back") {
      const url = new URL(href, location.origin);
      if (arrival || (url.pathname === location.pathname && url.hash === location.hash)) return;
      const back = direction === "back" && history.state?.egoCollectionFromHome === true;
      const list = direction === "forward" && location.pathname === storefrontHome
        ? document.querySelector(".collection-line")?.getBoundingClientRect()
        : undefined;
      const fromHome = !!list && list.top < window.innerHeight && list.bottom > 0;
      rememberStorefrontEntry();
      // The entry already has its scroll position. Native fragment restoration
      // would scroll to the hash again after the route has restored that position.
      history.scrollRestoration = "manual";

      let reveal: ViewTransition | undefined;
      let resolveArrival: () => void = () => {};
      const committed = new Promise<void>((resolve) => { resolveArrival = resolve; });
      const root = document.documentElement;
      const route = () => {
        if (back) router.back();
        else router.push(href.slice(storefrontHome.length - 1), { scroll: false });
        return committed;
      };
      const finished = () => {
        if (arrival?.finish === finishArrival) arrival = undefined;
        root.removeAttribute("data-collection-transition");
        root.removeAttribute("data-collection-header");
      };
      const timeout = window.setTimeout(() => {
        reveal?.skipTransition();
        finishArrival();
      }, 1200);
      const finishArrival = () => {
        window.clearTimeout(timeout);
        resolveArrival();
        if (!reveal) finished();
      };
      arrival = { pathname: url.pathname, fromHome, finish: finishArrival };

      if (direction && document.startViewTransition && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
        root.dataset.collectionTransition = direction;
        reveal = document.startViewTransition(route);
        void reveal.ready.catch(() => {});
        void reveal.finished.then(finished, finished);
      } else {
        void route();
      }
    },
  };
}

export function useStorefrontArrival() {
  useLayoutEffect(() => {
    const pathname = location.pathname;
    const target = arrival?.pathname === pathname ? arrival : undefined;
    const restoreScroll = (focus: boolean) => {
      const saved = readStorefrontEntry();
      const anchor = document.getElementById(location.hash.slice(1));
      const header = document.querySelector<HTMLElement>(".header");
      const top = saved?.y ?? (anchor ? window.scrollY + anchor.getBoundingClientRect().top - (header?.offsetHeight ?? 0) : 0);
      window.scrollTo({ top, behavior: "instant" });
      if (focus) (anchor ?? document.getElementById("collection-title"))?.focus({ preventScroll: true });
    };
    const restoreSectionOnPop = () => {
      if (pathname === location.pathname && history.scrollRestoration === "manual") restoreScroll(false);
    };
    window.addEventListener("popstate", restoreSectionOnPop);
    if (target || readStorefrontEntry()) restoreScroll(!!target);
    if (target) {
      history.scrollRestoration = "manual";
      if (target.fromHome) history.replaceState({ ...history.state, egoCollectionFromHome: true }, "");
      const root = document.documentElement;
      if (root.dataset.collectionTransition === "back") {
        const catalog = document.querySelector(".collection-line");
        const header = document.querySelector(".header");
        if (catalog && header && catalog.getBoundingClientRect().top <= header.clientHeight + 1) {
          root.dataset.collectionHeader = "catalog";
        }
      }
      // View transitions hold painting until the update callback resolves.
      // A frame callback would wait for that same paint.
      queueMicrotask(target.finish);
    }
    return () => window.removeEventListener("popstate", restoreSectionOnPop);
  }, []);
}
