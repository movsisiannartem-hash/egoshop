export const shirtSizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL", "6XL"] as const;
export type ShirtSize = (typeof shirtSizes)[number];

export type HeroTone = "black" | "graphite" | "green";

export type Product = Readonly<{
  id: string;
  collectionId: string;
  heroTone: HeroTone;
  title: string;
  image: string;
  smallImage: string;
  mediumImage: string;
  largeImage: string;
  backOriginal: string;
  slug: string;
  player: string;
  price: number;
  frontImage: string;
  frontOriginal: string;
  backThumbnail: string;
  frontThumbnail: string;
  sizes: readonly ShirtSize[];
  description?: string;
  care?: string;
  delivery?: string;
  additionalPhotos?: readonly { src: string; thumbnail: string; label: string }[];
}>;

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const garmentPath = `${basePath}/signature/garments`;

export const storefrontHome = `${basePath}/`;
export const sizeChartImage = `${basePath}/signature/size-chart.png`;
export const priceFormat = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

export function productHref(slug: string) {
  return `${storefrontHome}products/${slug}/`;
}

const counterStrikeId = "counter-strike";

function shirt(collectionId: string, id: string, title: string, slug: string, player: string, heroTone: HeroTone): Product {
  return {
    id,
    collectionId,
    heroTone,
    title,
    player,
    price: 2000,
    frontImage: `${garmentPath}/ego-front-960.webp`,
    frontOriginal: `${garmentPath}/ego-front.png`,
    frontThumbnail: `${garmentPath}/ego-front-thumb.webp`,
    backThumbnail: `${garmentPath}/${slug}-thumb.webp`,
    backOriginal: `${garmentPath}/${slug}.png`,
    sizes: shirtSizes,
    image: `${garmentPath}/${slug}-1280.webp`,
    smallImage: `${garmentPath}/${slug}-640.webp`,
    mediumImage: `${garmentPath}/${slug}-960.webp`,
    largeImage: `${garmentPath}/${slug}-1920.webp`,
    slug,
  };
}

const inventory = [
  shirt(counterStrikeId, "fut9", "BORN TO WIN", "born-to-win", "s1mple", "black"),
  shirt(counterStrikeId, "fut4", "PROVE BY ACTIONS", "prove-by-actions", "kyousuke", "green"),
  shirt(counterStrikeId, "fut3", "BUT ONE DAY", "but-one-day", "m0NESY", "green"),
  shirt(counterStrikeId, "fut6", "NO COMMENTS", "no-comments", "zont1x", "graphite"),
  shirt(counterStrikeId, "fut7", "WATCH DEMO", "watch-demo", "deko", "black"),
  shirt(counterStrikeId, "fut5", "I JUST F**KING DESTROYED THEM", "destroyed-them", "donk", "graphite"),
  shirt(counterStrikeId, "fut8", "LIMITLESS POTENTIAL", "limitless-potential", "molodoy", "black"),
  shirt(counterStrikeId, "fut1", "WORDS / ACTIONS", "words-actions", "kyousuke", "green"),
  shirt(counterStrikeId, "fut2", "BORN TO SHINE", "born-to-shine", "m0NESY", "green"),
] as const;

type Collection = Readonly<{
  id: string;
  slug: string;
  title: string;
  coverProductId: string;
  previewProductIds: readonly string[];
  published: boolean;
  order: number;
  description?: string;
  seo?: { title?: string; description?: string };
}>;

const collectionRegistry: readonly Collection[] = [
  {
    id: counterStrikeId,
    slug: "counter-strike",
    title: "Counter-Strike Collection",
    coverProductId: "fut9",
    previewProductIds: ["fut9", "fut7", "fut8"],
    published: true,
    order: 1,
  },
];

export const collections = collectionRegistry.filter(({ published }) => published).sort((a, b) => a.order - b.order);
export const products = inventory.filter(({ collectionId }) => collections.some(({ id }) => id === collectionId));
const carouselToneOrder: readonly HeroTone[] = ["black", "graphite", "green"];
export const carouselProducts = carouselToneOrder.flatMap((tone) => products.filter(({ heroTone }) => heroTone === tone));
export const collectionProducts = (id: string) => products.filter(({ collectionId }) => collectionId === id);
export const collectionAnchor = (slug: string) => `collection-${slug}`;
export const collectionHref = (slug: string) => `${storefrontHome}collections/${slug}/`;
export const catalogHref = `${storefrontHome}catalog/`;

export const initialProductIndex = Math.max(0, carouselProducts.findIndex(({ slug }) => slug === "born-to-win"));
