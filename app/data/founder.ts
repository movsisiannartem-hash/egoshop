import { storefrontHome } from "./products";

export const aboutRoute = "/about/";
export const aboutHref = `${storefrontHome}about/`;
export const founderHeadline = "Моя главная цель — вернуть киберспорт в моду.";
export const founderSubtitle = "Чтобы любовь к киберспорту можно было не только показать в игре, но и надеть на себя.";
export const brandIntroduction = "Я хочу, чтобы Counter-Strike был не только игрой, турнирами и красивыми моментами на экране, но и частью повседневной жизни, самовыражения и настоящей уличной моды.";

export type FounderPhoto = {
  /** Path relative to public/, without a leading slash. */
  src: string;
  width: number;
  height: number;
  alt: string;
};

export const founderPhotos: {
  home: FounderPhoto | null;
  hero: FounderPhoto | null;
  chapterTwo: FounderPhoto | null;
  chapterThree: FounderPhoto | null;
  showHeroPlaceholder: boolean;
} = {
  home: null,
  hero: null,
  chapterTwo: null,
  chapterThree: null,
  showHeroPlaceholder: true,
};
