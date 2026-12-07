// Run before the first screen is painted. The lower Safari toolbar can show page
// content outside the height reported by the layout viewport.
export const storefrontViewportScript = `
(() => {
  const page = document.documentElement;
  const handset = matchMedia("(max-width: 800px) and (orientation: portrait) and (pointer: coarse)");
  let width = 0;

  function measure(force) {
    if (!force && width === innerWidth) return;
    width = innerWidth;
    if (!handset.matches) {
      page.style.removeProperty("--storefront-viewport-floor");
      return;
    }
    const viewport = window.visualViewport;
    const layoutHeight = document.documentElement.clientHeight;
    const visibleBottom = viewport?.scale === 1 ? viewport.offsetTop + viewport.height : 0;
    const fullWidth = window === window.top && Math.abs(screen.width - width) <= 1;
    const portraitScreen = screen.height > screen.width && layoutHeight >= screen.height * .75;
    const displayHeight = fullWidth && portraitScreen ? screen.height : 0;
    const floor = Math.ceil(Math.max(layoutHeight, innerHeight, visibleBottom, displayHeight));
    page.style.setProperty("--storefront-viewport-floor", floor + "px");
  }

  measure(true);
  window.addEventListener("resize", () => measure(false), { passive: true });
  handset.addEventListener("change", () => measure(true));
  window.addEventListener("pageshow", () => measure(true));
})();
`;
