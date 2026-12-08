"use client";

import Link from "next/link";
import { ArrowLeftIcon } from "@phosphor-icons/react";
import { CatalogGrid } from "../catalog/CatalogGrid";
import type { Product } from "../data/products";
import { storefrontHome } from "../data/products";
import { SignatureFooter } from "../components/SignatureFooter";
import { Header } from "../components/Header";
import { useCollectionNavigation, useStorefrontArrival } from "../components/collectionNavigation";

export function PureCatalog({ title, products, allProducts = false }: {
  title: string;
  products: readonly Product[];
  allProducts?: boolean;
}) {
  const { navigate } = useCollectionNavigation();
  useStorefrontArrival();

  const returnLink = (
    <Link className="collection-return" href="/#catalog" scroll={false} onNavigate={(event) => {
      event.preventDefault();
      navigate(`${storefrontHome}#catalog`, "back");
    }}>
      <ArrowLeftIcon size={20} weight="light" aria-hidden="true" />
      Все коллекции
    </Link>
  );

  return (
    <div className={allProducts ? "collection-page" : "collection-page collection-page--detail"}>
      {allProducts ? <Header collectionPage allProducts /> : (
        <nav className="collection-return-bar" aria-label="Навигация по коллекциям">
          <div className="collection-return-bar-inner">{returnLink}</div>
        </nav>
      )}
      <main aria-labelledby="collection-title">
        <div className="collection-page-heading">
          {allProducts && returnLink}
          <h1 id="collection-title" lang={allProducts ? undefined : "en"} tabIndex={-1}>{title}</h1>
        </div>
        <section id="catalog-products" className="catalog" tabIndex={-1} aria-label={allProducts ? "Все товары" : "Товары коллекции"}>
          <CatalogGrid products={products} />
        </section>
      </main>
      <SignatureFooter allProducts={allProducts} />
    </div>
  );
}
