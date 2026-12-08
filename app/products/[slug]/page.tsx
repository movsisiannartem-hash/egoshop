import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { products, storefrontHome } from "../../data/products";
import { siteMetadata } from "../../data/siteMetadata";
import { Header } from "../../components/Header";
import { ProductDetails } from "../ProductDetails";
import "../product.css";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

async function resolveProduct({ params }: PageProps) {
  const { slug } = await params;
  const product = products.find((entry) => entry.slug === slug);
  if (!product) notFound();
  return product;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { title, player, slug } = await resolveProduct(props);
  return siteMetadata(
    `${title} — ${player} | EGO`,
    `Футболка EGO ${title} с принтом ${player} из коллекции Counter-Strike.`,
    `products/${slug}/`,
  );
}

export default async function ProductPage(props: PageProps) {
  const product = await resolveProduct(props);
  // The navigation snapshot can happen before the responsive image is decoded.
  const thumbnail = await readFile(join(process.cwd(), "public", product.backThumbnail.slice(storefrontHome.length)));
  const preview = `data:image/webp;base64,${thumbnail.toString("base64")}`;

  return (
    <div className="product-page" suppressHydrationWarning>
      <Header productPage />
      <ProductDetails key={product.id} product={product} preview={preview} />
    </div>
  );
}
