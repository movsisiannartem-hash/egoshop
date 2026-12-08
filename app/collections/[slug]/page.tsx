import type { Viewport } from "next";
import { notFound } from "next/navigation";
import { collectionProducts, collections } from "../../data/products";
import { siteMetadata } from "../../data/siteMetadata";
import { PureCatalog } from "../PureCatalog";

type PageProps = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export function generateStaticParams() {
  return collections.map(({ slug }) => ({ slug }));
}

async function resolveCollection({ params }: PageProps) {
  const { slug } = await params;
  const collection = collections.find((entry) => entry.slug === slug);
  if (!collection) notFound();
  return collection;
}

export async function generateMetadata(props: PageProps) {
  const { title, description, seo, slug } = await resolveCollection(props);
  return siteMetadata(seo?.title ?? `${title} | EGO`, seo?.description ?? description ?? `${title} — коллекция EGO.`,
    `collections/${slug}/`);
}

export default async function CollectionPage(props: PageProps) {
  const collection = await resolveCollection(props);
  return <PureCatalog key={collection.slug} title={collection.title} products={collectionProducts(collection.id)} />;
}
