import type { Metadata } from "next";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";
import {
  getActiveCategories,
  getAllActiveSearchProducts,
} from "@/features/hardware/queries";

export const metadata: Metadata = {
  title: "Hardware Store",
  description:
    "Shop genuine computer processors, motherboards, RAM, NVMe SSDs, HDDs, graphics cards, monitors, cabinets, and accessories at KHODIYAR.",
};

export const dynamic = "force-dynamic";

interface ProductsPageProps {
  searchParams: Promise<{ q?: string; category?: string }>;
}

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const [params, categories, products] = await Promise.all([
    searchParams,
    getActiveCategories(),
    getAllActiveSearchProducts(),
  ]);

  return (
    <ShopCatalogClient
      key={`${params.q ?? ""}|${params.category ?? ""}`}
      initialQuery={params.q ?? ""}
      initialCategory={params.category ?? ""}
      categories={categories}
      products={products}
    />
  );
}
