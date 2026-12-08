import type { Viewport } from "next";
import { PureCatalog } from "../collections/PureCatalog";
import { products } from "../data/products";
import { siteMetadata } from "../data/siteMetadata";

export const metadata = siteMetadata("Каталог | EGO", "Футболки всех доступных коллекций EGO.", "catalog/");
export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export default function CatalogPage() {
  return <PureCatalog title="Каталог" products={products} allProducts />;
}
