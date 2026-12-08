export const shirtSizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL", "6XL"] as const;
export type ShirtSize = (typeof shirtSizes)[number];

export type Product = Readonly<{
  id: string;
  collectionId: string;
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

function shirt(collectionId: string, id: string, title: string, slug: string, player: string): Product {
  return {
    id,
    collectionId,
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
  shirt(counterStrikeId, "fut9", "BORN TO WIN", "born-to-win", "s1mple"),
  shirt(counterStrikeId, "fut4", "PROVE BY ACTIONS", "prove-by-actions", "kyousuke"),
  shirt(counterStrikeId, "fut3", "BUT ONE DAY", "but-one-day", "m0NESY"),
  shirt(counterStrikeId, "fut6", "NO COMMENTS", "no-comments", "zont1x"),
  shirt(counterStrikeId, "fut7", "WATCH DEMO", "watch-demo", "deko"),
  shirt(counterStrikeId, "fut5", "I JUST F**KING DESTROYED THEM", "destroyed-them", "donk"),
  shirt(counterStrikeId, "fut8", "LIMITLESS POTENTIAL", "limitless-potential", "molodoy"),
  shirt(counterStrikeId, "fut1", "WORDS / ACTIONS", "words-actions", "kyousuke"),
  shirt(counterStrikeId, "fut2", "BORN TO SHINE", "born-to-shine", "m0NESY"),
] as const;

type Collection = Readonly<{
  id: string;
  slug: string;
  title: string;
  coverProductId: string;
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
    published: true,
    order: 1,
  },
];

export const collections = collectionRegistry.filter(({ published }) => published).sort((a, b) => a.order - b.order);
export const products = inventory.filter(({ collectionId }) => collections.some(({ id }) => id === collectionId));
export const collectionProducts = (id: string) => products.filter(({ collectionId }) => collectionId === id);
export const collectionAnchor = (slug: string) => `collection-${slug}`;
export const collectionHref = (slug: string) => `${storefrontHome}#${collectionAnchor(slug)}`;

export const initialProductIndex = Math.max(0, products.findIndex(({ slug }) => slug === "prove-by-actions"));
