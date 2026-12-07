import type { Direction } from "./carouselMotion";

const decoding = new WeakMap<HTMLImageElement, Promise<boolean>>();
const decodedSources = new WeakMap<HTMLImageElement, string>();

function imageAt(stage: HTMLDivElement, offset: number) {
  return stage.querySelector<HTMLImageElement>(`[data-offset="${offset}"] img`)!;
}

function ready(image: HTMLImageElement) {
  return image.complete && image.naturalWidth > 0;
}

function load(image: HTMLImageElement, priority: "auto" | "low") {
  if (ready(image) && decodedSources.get(image) === image.currentSrc) return Promise.resolve(true);
  if (image.dataset.src && priority === "auto" && !ready(image)) image.fetchPriority = "auto";
  const pending = decoding.get(image);
  if (pending) return pending;
  if (image.dataset.src && !image.hasAttribute("src")) {
    image.srcset = image.dataset.srcset!;
    image.src = image.dataset.src;
  }
  const request = image.decode().then(() => {
    decodedSources.set(image, image.currentSrc);
    return true;
  }, () => {
    if (image.dataset.src && image.complete && !ready(image)) {
      image.removeAttribute("srcset");
      image.removeAttribute("src");
    }
    return ready(image);
  }).finally(() => decoding.delete(image));
  decoding.set(image, request);
  return request;
}

function stepImages(stage: HTMLDivElement, direction: Direction) {
  return [-1, 0, 1, 2 * direction].map((offset) => imageAt(stage, offset));
}

export function stepImagesReady(stage: HTMLDivElement, direction: Direction) {
  return stepImages(stage, direction).every(ready);
}

export async function prepareStepImages(stage: HTMLDivElement, direction: Direction) {
  const images = stepImages(stage, direction);
  await load(images[1], "auto");
  if (!stage.isConnected) return false;
  const results = await Promise.all(images.map((image) => load(image, "auto")));
  return results.every(Boolean);
}

export function warmCarouselImages(stage: HTMLDivElement) {
  const images = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((offset) => imageAt(stage, offset));
  let cancelled = false;

  void (async () => {
    await load(images[4], "auto");
    if (cancelled) return;
    await Promise.all([load(images[3], "auto"), load(images[5], "auto")]);
    if (cancelled) return;
    // Keep both swipe directions ready, one low-priority pair at a time.
    for (const distance of [2, 3, 4]) {
      if (cancelled) return;
      await Promise.all([load(images[4 - distance], "low"), load(images[4 + distance], "low")]);
    }
  })();

  return () => { cancelled = true; };
}
