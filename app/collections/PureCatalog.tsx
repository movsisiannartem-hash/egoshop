"use client";

import Link from "next/link";
import { ArrowLeftIcon } from "@phosphor-icons/react";
import { CatalogGrid } from "../catalog/CatalogGrid";
import type { Product } from "../data/products";
import { storefrontHome } from "../data/products";
import { Header } from "../components/Header";
import { useCollectionNavigation, useStorefrontArrival } from "../components/collectionNavigation";

export function PureCatalog({ title, products }: { title: string; products: readonly Product[] }) {
  const { navigate } = useCollectionNavigation();
  useStorefrontArrival();

  return (
    <div className="collection-page">
      <Header collectionPage />
      <main aria-labelledby="collection-title">
        <div className="collection-page-heading">
          <Link className="collection-return" href="/#catalog" scroll={false} onNavigate={(event) => {
            event.preventDefault();
            navigate(`${storefrontHome}#catalog`, "back");
          }}>
            <ArrowLeftIcon size={20} weight="light" aria-hidden="true" />
            Все коллекции
          </Link>
          <h1 id="collection-title" lang="en" tabIndex={-1}>{title}</h1>
        </div>
        <section className="catalog" aria-label="Товары коллекции">
          <CatalogGrid products={products} />
        </section>
      </main>
    </div>
  );
}
