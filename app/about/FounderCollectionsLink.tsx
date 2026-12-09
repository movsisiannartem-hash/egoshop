"use client";

import Link from "next/link";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { useCollectionNavigation, useStorefrontArrival } from "../components/collectionNavigation";
import { storefrontHome } from "../data/products";

export function FounderCollectionsLink() {
  const { navigate } = useCollectionNavigation();
  useStorefrontArrival("founder-title");

  return (
    <Link className="founder-collections" href="/#catalog" scroll={false} onNavigate={(event) => {
      event.preventDefault();
      navigate(`${storefrontHome}#catalog`, "forward");
    }}>
      Смотреть коллекции <ArrowUpRightIcon size={20} weight="light" aria-hidden="true" />
    </Link>
  );
}
