import type { Viewport } from "next";
import { notFound } from "next/navigation";
import { collectionAnchor, collectionHref, collections } from "../../data/products";
import { siteMetadata } from "../../data/siteMetadata";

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
    `#${collectionAnchor(slug)}`);
}

export default async function CollectionRedirect(props: PageProps) {
  const { slug, title } = await resolveCollection(props);
  const href = collectionHref(slug);
  return (
    <main>
      <meta httpEquiv="refresh" content={`0; url=${href}`} />
      <a href={href}>{title}</a>
    </main>
  );
}
