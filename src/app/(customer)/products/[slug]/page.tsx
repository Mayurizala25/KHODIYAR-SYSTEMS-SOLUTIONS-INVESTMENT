import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HOT_SELLING_PRODUCTS } from "@/features/hardware/data";
import {
  getActiveProductBySlug,
  getActiveRelatedProducts,
} from "@/features/hardware/queries";
import { ProductDetailClient } from "@/components/shop/ProductDetailClient";

export const revalidate = 300;

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return HOT_SELLING_PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getActiveProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;
  const product = await getActiveProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getActiveRelatedProducts(product, 4);

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}
