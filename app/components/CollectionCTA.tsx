import { ArrowUpRightIcon } from "@phosphor-icons/react";

import { isSameTabClick, scrollToCatalog } from "./storefrontScroll";

export function CollectionCTA() {
  return (
    <a className="collection-cta" href="#catalog" onClick={(event) => {
      if (!isSameTabClick(event)) return;
      event.preventDefault();
      scrollToCatalog();
    }}>
      Все коллекции
      <ArrowUpRightIcon weight="light" aria-hidden="true" />
    </a>
  );
}
