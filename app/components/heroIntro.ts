// Run only on a document load, before React hydrates the first screen.
export const heroIntroScript = `
(() => {
  const hero = document.currentScript?.parentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const navigation = performance.getEntriesByType("navigation")[0];
  const internalReferrer = ["products/", "collections/", "catalog/", "about/"].some((section) =>
    document.referrer.startsWith(location.origin + location.pathname + section));
  const sectionLink = ["#top", "#catalog", "#about", "#contacts"].includes(location.hash) || location.hash.startsWith("#collection-");
  if (!hero || sectionLink || internalReferrer || motion.matches || navigator.connection?.saveData || navigation?.type === "back_forward") return;

  const start = performance.now();
  const mobile = matchMedia("(max-width: 800px)").matches;
  const listeners = new AbortController();
  const options = { capture: true, passive: true, signal: listeners.signal };
  const reveals = new Map();
  const timeout = setTimeout(finish, 1050);

  function finish() {
    delete hero.dataset.heroIntro;
    clearTimeout(timeout);
    listeners.abort();
    for (const animation of reveals.values()) animation?.cancel();
  }

  async function reveal(image) {
    const slide = image.closest('.product-slide');
    if (!slide || slide.inert || reveals.has(image) || !image.naturalWidth) return;
    reveals.set(image, null);
    try {
      await image.decode();
    } catch {
      reveals.delete(image);
      return;
    }
    if (listeners.signal.aborted) return;

    const elapsed = performance.now() - start;
    const delay = Math.max(0, (slide.dataset.position === "active" ? 100 : 145) - elapsed);
    const duration = Math.min(mobile ? 510 : 575, (mobile ? 710 : 785) - elapsed - delay);
    const animation = image.animate(
      [{ filter: "brightness(.07)" }, { filter: "brightness(1)" }],
      { delay, duration: duration < 120 ? 0 : duration, easing: "cubic-bezier(.32, .12, .38, 1)", fill: "both" }
    );
    reveals.set(image, animation);
  }

  for (const event of ["pointerdown", "keydown", "focusin", "click", "wheel"]) {
    document.addEventListener(event, finish, options);
  }
  window.addEventListener("pagehide", finish, options);
  motion.addEventListener("change", finish, options);
  hero.addEventListener("load", (event) => {
    if (event.target instanceof HTMLImageElement) void reveal(event.target);
  }, options);
  document.addEventListener("DOMContentLoaded", () => {
    hero.querySelectorAll(".product-slide img").forEach(reveal);
  }, options);
  hero.addEventListener("animationend", (event) => {
    if (event.target.matches(".collection-cta") && event.animationName === "ego-intro-rise") finish();
  }, options);
  hero.dataset.heroIntro = "";
})();
`;
