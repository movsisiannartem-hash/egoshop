import type { Viewport } from "next";
import { ImageIcon } from "@phosphor-icons/react/dist/ssr";
import { FounderPhoto } from "../components/FounderPhoto";
import { Header } from "../components/Header";
import { SignatureFooter } from "../components/SignatureFooter";
import { founderHeadline, founderPhotos, founderSubtitle } from "../data/founder";
import { siteMetadata } from "../data/siteMetadata";
import { chapters } from "./chapters";
import { FounderCollectionsLink } from "./FounderCollectionsLink";
import "./founder.css";

export const metadata = siteMetadata("История EGO | О бренде", founderSubtitle, "about/");
export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

const emphasized = new Map([
  ["Меня зовут Иван, мне 19 лет, и я создатель EGO.", "founder-lead"],
  ["Я выбрал второе.", "founder-emphasis"],
  ["Так появилась новая идея EGO.", "founder-lead"],
  ["И всё это — только начало.", "founder-lead"],
  ["Но я не собираюсь останавливаться.", "founder-emphasis"],
]);
const noSales = "Ни одной продажи. Ни одного покупателя.";
const chapterPhotos = [null, founderPhotos.chapterTwo, founderPhotos.chapterThree];

export default function AboutPage() {
  return (
    <div className="founder-page">
      <Header founderPage />
      <main className="founder-content" aria-labelledby="founder-title">
        <header className="founder-intro">
          <div className="founder-intro-copy">
            <p className="founder-eyebrow">История EGO</p>
            <h1 id="founder-title" tabIndex={-1}>{founderHeadline}</h1>
            <p className="founder-subtitle">{founderSubtitle}</p>
          </div>
          {founderPhotos.hero ? <FounderPhoto photo={founderPhotos.hero} className="founder-hero-photo" /> :
            founderPhotos.showHeroPlaceholder && (
              <div className="founder-hero-photo founder-placeholder">
                <ImageIcon size={24} weight="light" aria-hidden="true" />
                <span>Фото основателя</span>
              </div>
            )}
        </header>

        <div className="founder-chapters">
          {chapters.map(({ title, paragraphs }, index) => {
            const photo = chapterPhotos[index];
            return (
              <section className="founder-chapter" key={title}>
                <h2>{title}</h2>
                {paragraphs.map((paragraph) => (
                  <p key={paragraph} className={emphasized.get(paragraph)}>
                    {paragraph.startsWith(noSales)
                      ? <><strong>{noSales}</strong>{paragraph.slice(noSales.length)}</>
                      : paragraph}
                  </p>
                ))}
                {photo && <FounderPhoto photo={photo} className="founder-chapter-photo" />}
              </section>
            );
          })}
        </div>

        <section className="founder-closing" aria-labelledby="founder-closing-title">
          <h2 id="founder-closing-title">Добро пожаловать в EGO.</h2>
          <p>Иван — основатель EGO</p>
          <FounderCollectionsLink />
        </section>
      </main>
      <SignatureFooter />
    </div>
  );
}
