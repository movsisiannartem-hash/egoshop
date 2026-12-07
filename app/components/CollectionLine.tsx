"use client";

/* eslint-disable @next/next/no-img-element -- the cover uses the existing responsive storefront assets. */
import Link from "next/link";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { collectionHref, collectionProducts, collections, storefrontHome } from "../data/products";
import { useCollectionNavigation } from "./collectionNavigation";

export function CollectionLine() {
  const { navigate } = useCollectionNavigation();

  return (
    <section id="catalog" className="collection-line" aria-labelledby="collections-title" tabIndex={-1}>
      <div className="collection-line-inner">
        <h2 id="collections-title">Коллекции</h2>
        <ul className="collection-line-list">
          {collections.map((collection) => {
            const cover = collectionProducts(collection.id).find(({ id }) => id === collection.coverProductId);
            const split = collection.title.lastIndexOf(" ");
            const url = collectionHref(collection.slug);
            return (
              <li key={collection.id}>
                <Link className="collection-row" href={url.slice(storefrontHome.length - 1)} onNavigate={(event) => {
                  event.preventDefault();
                  navigate(url, "forward");
                }}>
                  <strong className="collection-row-title" lang="en">
                    {split < 0 ? collection.title : <>{collection.title.slice(0, split)}<br />{collection.title.slice(split + 1)}</>}
                  </strong>
                  {cover && (
                    <img className="collection-row-cover" src={cover.smallImage}
                      srcSet={`${cover.smallImage} 640w, ${cover.mediumImage} 960w`}
                      sizes="(width < 720px) 36vw, 350px" width={1280} height={1379}
                      loading="lazy" decoding="async" alt="" />
                  )}
                  <ArrowUpRightIcon className="collection-row-arrow" weight="light" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
