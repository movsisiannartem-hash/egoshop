import type { MouseEvent } from "react";
import { rememberStorefrontEntry } from "./storefrontHistory";

export const primaryNavigation = [
  { title: "Главная", action: "top" },
  { title: "Каталог", action: "catalog" },
  { title: "О бренде", action: "about" },
  { title: "Контакты", action: "contacts" },
] as const;

export type StorefrontSection = (typeof primaryNavigation)[number]["action"];

let pendingSectionScroll = 0;
let finishSmoothScroll: (() => void) | undefined;

const scrollKeys = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);

export function lockPage() {
  const { scrollX, scrollY } = window;
  const body = document.body;
  if (body.hasAttribute("data-nav-locked")) return;
  const root = document.documentElement;
  const scrollbar = window.innerWidth - root.clientWidth;
  if (scrollbar > 0) root.dataset.storefrontScrollbar = "";
  body.style.setProperty("--nav-scroll-y", `${-scrollY}px`);
  body.dataset.navLocked = "";
  return () => {
    delete body.dataset.navLocked;
    delete root.dataset.storefrontScrollbar;
    body.style.removeProperty("--nav-scroll-y");
    window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" });
  };
}

export function isSameTabClick(event: MouseEvent<HTMLAnchorElement>) {
  return !event.defaultPrevented && event.button === 0
    && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function scrollWindow(top: number) {
  finishSmoothScroll?.();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(top - window.scrollY) < 1) {
    window.scrollTo({ top, behavior: "instant" });
    return;
  }

  const controller = new AbortController();
  const { signal } = controller;
  const finish = () => {
    window.clearTimeout(timeout);
    controller.abort();
    finishSmoothScroll = undefined;
  };
  const interrupt = () => {
    finish();
    // Cancel the native scroll while allowing the new wheel, touch or key input through.
    window.scrollTo({ top: window.scrollY, behavior: "instant" });
  };
  const timeout = window.setTimeout(finish, 1800);
  finishSmoothScroll = finish;
  window.addEventListener("wheel", interrupt, { passive: true, signal });
  window.addEventListener("pointerdown", interrupt, { passive: true, signal });
  window.addEventListener("keydown", (event) => {
    if (scrollKeys.has(event.key)) interrupt();
  }, { signal });
  document.addEventListener("scrollend", finish, { once: true, signal });
  window.scrollTo({ top, behavior: "smooth" });
}

function scrollToSection(id: StorefrontSection) {
  cancelAnimationFrame(pendingSectionScroll);
  const section = document.getElementById(id);
  if (!section) return;

  const hash = `#${id}`;
  if (location.hash !== hash) pushSection(hash);
  section.focus({ preventScroll: true });
  const headerHeight = document.querySelector<HTMLElement>(".header")?.offsetHeight ?? 0;
  scrollWindow(window.scrollY + section.getBoundingClientRect().top - headerHeight);
}

function pushSection(href: string) {
  rememberStorefrontEntry();
  history.pushState({ ...history.state, egoStorefront: undefined }, "", href);
}

export function scrollToSectionAfterMenu(id: StorefrontSection) {
  cancelAnimationFrame(pendingSectionScroll);
  // Give the dialog time to restore focus and release the scroll lock.
  pendingSectionScroll = requestAnimationFrame(() => {
    pendingSectionScroll = requestAnimationFrame(() => {
      if (id === "top") scrollToTop();
      else scrollToSection(id);
    });
  });
}

export const scrollToCatalog = () => scrollToSection("catalog");
export const scrollToCatalogAfterMenu = () => scrollToSectionAfterMenu("catalog");

export function scrollToTop() {
  cancelAnimationFrame(pendingSectionScroll);
  if (location.hash) pushSection(location.pathname + location.search);
  document.getElementById("signature-title")?.focus({ preventScroll: true });
  scrollWindow(0);
}
