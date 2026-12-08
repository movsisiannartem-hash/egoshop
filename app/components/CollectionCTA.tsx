import Link from "next/link";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { collectionHref, storefrontHome } from "../data/products";
import { useCollectionNavigation } from "./collectionNavigation";

export function CollectionCTA({ slug }: { slug: string }) {
  const { navigate } = useCollectionNavigation();
  const url = collectionHref(slug);
  return (
    <Link className="collection-cta" href={url.slice(storefrontHome.length - 1)} onNavigate={(event) => {
      event.preventDefault();
      navigate(url, "forward");
    }}>
      Вся коллекция
      <ArrowUpRightIcon weight="light" aria-hidden="true" />
    </Link>
  );
}
