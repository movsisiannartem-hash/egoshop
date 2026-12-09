"use client";

import Link from "next/link";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { useEffect, useRef } from "react";
import { aboutHref, aboutRoute, brandIntroduction, founderHeadline, founderPhotos, founderSubtitle } from "../data/founder";
import { useCollectionNavigation } from "./collectionNavigation";
import { FounderPhoto } from "./FounderPhoto";
import "./about-ego.css";

export function AboutEgo() {
  const composition = useRef<HTMLDivElement>(null);
  const { navigate } = useCollectionNavigation();

  useEffect(() => {
    const block = composition.current;
    const heading = block?.querySelector("h2");
    if (!block || !heading || block.dataset.reveal || !("IntersectionObserver" in window) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const top = block.getBoundingClientRect().top;
    if (top < (window.visualViewport?.height ?? window.innerHeight)) return;

    // Let the heading reach the viewport before it starts rising, even when it sits below the frame's top.
    const lead = Math.ceil(heading.getBoundingClientRect().top - top) + 24;
    block.dataset.reveal = "pending";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      block.dataset.reveal = "shown";
      observer.disconnect();
    }, { rootMargin: `0px 0px -${lead}px` });
    observer.observe(block);
    return () => {
      observer.disconnect();
      if (block.dataset.reveal === "pending") delete block.dataset.reveal;
    };
  }, []);

  return (
    <section id="about" className="about-ego" tabIndex={-1} aria-labelledby="about-ego-title">
      <div className="about-ego-inner" ref={composition}>
        <div className="about-ego-copy">
          <p className="about-ego-label">О бренде</p>
          <h2 id="about-ego-title">{founderHeadline}</h2>
          <p>{brandIntroduction}</p>
          <p>{founderSubtitle}</p>
          <Link className="about-ego-link" href={aboutRoute} scroll={false} onNavigate={(event) => {
            event.preventDefault();
            navigate(aboutHref, "forward");
          }}>
            История EGO <ArrowUpRightIcon size={18} weight="light" aria-hidden="true" />
          </Link>
        </div>
        {founderPhotos.home ? <FounderPhoto photo={founderPhotos.home} className="about-ego-photo" /> :
          <div className="about-ego-photo about-ego-placeholder">Здесь будет фото</div>}
      </div>
    </section>
  );
}
