"use client";

import Link from "next/link";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { useEffect, useRef } from "react";
import { footerContent } from "../data/footer";
import type { FooterDestination } from "../data/footer";
import { HeroBrandLogo } from "./HeroBrandLogo";
import { catalogHref, storefrontHome } from "../data/products";
import { useCollectionNavigation } from "./collectionNavigation";
import { scrollToSection } from "./storefrontScroll";
import "./signature-footer.css";

function FooterLink({ label, href, arrow }: FooterDestination) {
  const contents = <>{label}{arrow && <ArrowUpRightIcon size={17} weight="light" aria-hidden="true" />}</>;
  return href
    ? <a className="signature-footer-link" href={href}>{contents}</a>
    : <span className="signature-footer-link">{contents}</span>;
}

export function SignatureFooter({ allProducts = false }: { allProducts?: boolean }) {
  const { navigate } = useCollectionNavigation();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const groups = ref.current?.querySelectorAll<HTMLElement>("[data-signature-reveal]");
    if (!groups) return;

    const viewportBottom = window.visualViewport?.height ?? window.innerHeight;
    const pending = Array.from(groups).filter((group) =>
      group.dataset.signatureReveal !== "shown" && group.getBoundingClientRect().top >= viewportBottom);
    for (const group of pending) group.dataset.signatureReveal = "pending";

    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        (target as HTMLElement).dataset.signatureReveal = "shown";
        observer.unobserve(target);
      }
    });
    for (const group of pending) observer.observe(group);
    return () => observer.disconnect();
  }, []);

  return (
    <footer ref={ref} id="contacts" className="signature-footer" tabIndex={-1} aria-labelledby="contacts-title">
      <div className="signature-footer-inner">
        <div className="signature-footer-top">
          <div className="signature-footer-contacts" data-signature-reveal>
            <h2 id="contacts-title" data-signature-item>Контакты</h2>
            <ul className="signature-footer-links">
              {footerContent.contacts.map((entry) => (
                <li key={entry.label} data-signature-item><FooterLink {...entry} /></li>
              ))}
            </ul>
          </div>
          <nav className="signature-footer-nav" aria-label="Навигация в футере" data-signature-reveal>
            <ul className="signature-footer-links" data-signature-item>
              <li>
                <Link className="signature-footer-link" href={allProducts ? "#catalog-products" : catalogHref.slice(storefrontHome.length - 1)}
                  onNavigate={(event) => {
                    event.preventDefault();
                    if (allProducts) scrollToSection("catalog-products");
                    else navigate(catalogHref, "forward");
                  }}>Каталог</Link>
              </li>
              <li><FooterLink {...footerContent.delivery} /></li>
              <li><FooterLink {...footerContent.contactAction} /></li>
            </ul>
          </nav>
        </div>

        <div className="signature-footer-mark" data-signature-reveal>
          <div data-signature-item><HeroBrandLogo className="signature-footer-wordmark" /></div>
        </div>

        <div className="signature-footer-meta" data-signature-reveal>
          <ul className="signature-footer-legal" aria-label="Юридическая информация" data-signature-item>
            {footerContent.legal.map((entry) => (
              <li key={entry.label}><FooterLink {...entry} /></li>
            ))}
          </ul>
          <small className="signature-footer-copyright" data-signature-item>{footerContent.copyright}</small>
        </div>
      </div>
    </footer>
  );
}
