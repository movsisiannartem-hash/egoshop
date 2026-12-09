"use client";

/* The storefront serves pre-sized originals from its static export. */
/* eslint-disable @next/next/no-img-element */
import { ArrowUpRightIcon, MagnifyingGlassIcon, MinusIcon, PlusIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import type { MouseEvent, RefObject } from "react";
import { changeCartLine, useCartLines } from "../data/cart";
import { collectionHref, collectionProducts, collections, priceFormat, products, productHref } from "../data/products";
import { useCollectionNavigation } from "./collectionNavigation";
import { rememberStorefrontEntry } from "./storefrontHistory";
import { isSameTabClick } from "./storefrontScroll";
import type { StorefrontDialog } from "./useStorefrontDialog";
import "./shop-panels.css";

function navigateToProduct(event: MouseEvent<HTMLAnchorElement>, dialog: StorefrontDialog) {
  if (!isSameTabClick(event)) return;
  event.preventDefault();
  const url = event.currentTarget.href;
  dialog.close(() => {
    if (document.querySelector(".signature, .collection-page, .founder-page")) rememberStorefrontEntry();
    window.location.assign(url);
  });
}

export function SearchPanel({ dialog, input }: {
  dialog: StorefrontDialog;
  input: RefObject<HTMLInputElement | null>;
}) {
  const [query, setQuery] = useState("");
  const { navigate } = useCollectionNavigation();
  const { afterClose } = dialog;
  useEffect(() => {
    afterClose.current = () => setQuery("");
    return () => { afterClose.current = null; };
  }, [afterClose]);
  const search = query.trim().toLowerCase();
  const results = search ? products.filter(({ title, player }) =>
    title.toLowerCase().includes(search) || player.toLowerCase().includes(search)) : [];
  const collectionResults = search ? collections.filter(({ title }) => title.toLowerCase().includes(search)) : [];
  const count = results.length + collectionResults.length;

  return (
    <dialog ref={dialog.ref} id="storefront-search" className="ego-dialog search-dialog" aria-label="Поиск"
      onCancel={dialog.onCancel} onPointerDown={dialog.onPointerDown} onClick={dialog.onBackdropClick}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.nativeEvent.isComposing) {
          event.preventDefault();
          dialog.close();
        }
      }}>
      <div className="ego-panel search-panel">
        <div className="search-bar">
          <div className="search-field">
            <MagnifyingGlassIcon size={20} weight="light" aria-hidden="true" />
            <input ref={input} type="search" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false}
              aria-label="Название футболки или ник игрока" placeholder="Название футболки или ник игрока"
              value={query} onChange={(event) => setQuery(event.target.value)} />
            {query && (
              <button type="button" className="icon-button" aria-label="Очистить поиск" onClick={() => {
                setQuery("");
                input.current?.focus();
              }}>
                <XIcon size={17} weight="light" aria-hidden="true" />
              </button>
            )}
          </div>
          <button type="button" className="icon-button" aria-label="Закрыть поиск" onClick={() => dialog.close()}>
            <XIcon size={22} weight="light" aria-hidden="true" />
          </button>
        </div>
        <div className="search-results">
          <p className={search && !count ? "search-empty" : "visually-hidden"} role="status">
            {search && (count ? `Найдено: ${count}` : "Ничего не найдено")}
          </p>
          {count > 0 && (
            <ul aria-label="Результаты поиска">
              {collectionResults.map((collection) => {
                const url = collectionHref(collection.slug);
                const cover = collectionProducts(collection.id).find(({ id }) => id === collection.coverProductId);
                return (
                  <li key={collection.id}>
                    <a className="search-result search-collection-result" href={url} onClick={(event) => {
                      if (!isSameTabClick(event)) return;
                      event.preventDefault();
                      dialog.close(() => navigate(url, "forward"));
                    }}>
                      {cover && <img src={cover.backThumbnail} alt="" width={54} height={54} />}
                      <span className="shop-model">
                        <span className="shop-title">{collection.title}</span>
                        <span className="shop-player">Коллекция</span>
                      </span>
                      <ArrowUpRightIcon size={17} weight="light" aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
              {results.map((product) => (
                <li key={product.id}>
                  <a className="search-result" href={productHref(product.slug)} onClick={(event) => navigateToProduct(event, dialog)}>
                    <img src={product.backThumbnail} alt="" width={54} height={54} />
                    <span className="shop-model">
                      <span className="shop-title">{product.title}</span>
                      <span className="shop-player">{product.player}</span>
                    </span>
                    <span className="shop-price">{priceFormat.format(product.price)}</span>
                    <ArrowUpRightIcon size={17} weight="light" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </dialog>
  );
}

export function CartPanel({ dialog, catalogHref, onCatalog, onCheckout }: {
  dialog: StorefrontDialog;
  catalogHref: string;
  onCatalog: () => void;
  onCheckout?: () => void;
}) {
  const lines = useCartLines();
  const count = lines.reduce((total, line) => total + line.quantity, 0);
  const amount = lines.reduce((total, line) => total + line.price * line.quantity, 0);
  const closeButton = useRef<HTMLButtonElement>(null);

  return (
    <dialog ref={dialog.ref} id="storefront-cart" className="ego-dialog cart-dialog" aria-labelledby="storefront-cart-title"
      onCancel={dialog.onCancel} onPointerDown={dialog.onPointerDown} onClick={dialog.onBackdropClick}>
      <div className="ego-panel cart-panel" data-empty={!lines.length}>
        <div className="ego-panel-heading">
          <h2 id="storefront-cart-title">Корзина ({count})</h2>
          <button ref={closeButton} type="button" className="icon-button" aria-label="Закрыть корзину" onClick={() => dialog.close()}>
            <XIcon size={22} weight="light" aria-hidden="true" />
          </button>
        </div>
        {!lines.length ? (
          <div className="cart-empty">
            <p>Корзина пуста</p>
            <a className="shop-cta" href={catalogHref} onClick={(event) => {
              if (!isSameTabClick(event)) return;
              event.preventDefault();
              dialog.close(onCatalog);
            }}>
              Смотреть коллекцию
              <ArrowUpRightIcon size={20} weight="light" aria-hidden="true" />
            </a>
          </div>
        ) : (
          <>
            <ul className="cart-items" aria-label="Товары в корзине">
              {lines.map((line) => {
                const product = products.find(({ id }) => id === line.id)!;
                const href = productHref(product.slug);
                const name = `${line.title}, ${line.size}`;
                return (
                  <li className="cart-line" key={`${line.id}-${line.size}`}>
                    <a className="cart-photo" href={href} aria-label={name} onClick={(event) => navigateToProduct(event, dialog)}>
                      <img src={line.image} alt="" width={78} height={84} loading="lazy" decoding="async" />
                    </a>
                    <div className="cart-item-details">
                      <a className="shop-title cart-title" href={href} onClick={(event) => navigateToProduct(event, dialog)}>{line.title}</a>
                      <span className="shop-player">{line.player}</span>
                      <span className="cart-size">Размер: {line.size}</span>
                      <div className="cart-line-total">
                        <div className="cart-stepper" role="group" aria-label={`Количество ${name}`}>
                          <button type="button" disabled={line.quantity === 1} aria-label={`Уменьшить количество ${name}`}
                            onClick={() => changeCartLine(line.id, line.size, -1)}><MinusIcon size={15} weight="light" aria-hidden="true" /></button>
                          <span>{line.quantity}</span>
                          <button type="button" aria-label={`Увеличить количество ${name}`}
                            onClick={() => changeCartLine(line.id, line.size, 1)}><PlusIcon size={15} weight="light" aria-hidden="true" /></button>
                        </div>
                        <span className="shop-price">{priceFormat.format(line.price * line.quantity)}</span>
                      </div>
                    </div>
                    <button className="cart-remove" type="button" aria-label={`Удалить ${name}`} onClick={(event) => {
                      const row = event.currentTarget.closest("li");
                      if (!row || row.hasAttribute("data-removing")) return;
                      const finish = () => {
                        if (row.contains(document.activeElement)) {
                          const next = row.nextElementSibling ?? row.previousElementSibling;
                          (next?.querySelector<HTMLButtonElement>(".cart-remove") ?? closeButton.current)?.focus({ preventScroll: true });
                        }
                        changeCartLine(line.id, line.size, "remove");
                      };
                      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
                        finish();
                        return;
                      }
                      row.setAttribute("data-removing", "");
                      const fade = row.animate({ opacity: [1, 0] }, { duration: 150, easing: "ease-out", fill: "forwards" });
                      void fade.finished.then(finish, finish);
                    }}><XIcon size={16} weight="light" aria-hidden="true" /></button>
                  </li>
                );
              })}
            </ul>
            <div className="cart-footer">
              <div className="cart-total" aria-live="polite"><span>Итого</span><strong>{priceFormat.format(amount)}</strong></div>
              <button type="button" className="shop-cta" disabled={!onCheckout} onClick={onCheckout} aria-describedby={onCheckout ? undefined : "checkout-unavailable"}>
                Оформить заказ
                <ArrowUpRightIcon size={20} weight="light" aria-hidden="true" />
              </button>
              {!onCheckout && <span id="checkout-unavailable" className="visually-hidden">Оформление заказа пока недоступно.</span>}
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
