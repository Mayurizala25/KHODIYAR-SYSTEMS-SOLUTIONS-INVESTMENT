"use client";

import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import type { HardwareProduct } from "@/features/hardware/types";
import { useSiteSettings } from "@/components/cart/CartContext";
import { ProductCard } from "@/components/hardware/ProductCard";
import { Container } from "@/components/ui/Container";

interface HotSellingProductsSectionProps {
  products: HardwareProduct[];
}

export function HotSellingProductsSection({
  products,
}: HotSellingProductsSectionProps) {
  const siteSettings = useSiteSettings();
  const visibleProducts = products.slice(0, 5);
  return (
    <section className="bg-gradient-to-b from-white to-[#faf7f7] py-3 sm:py-4">
      <Container>
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-r-2xl rounded-tl-xl bg-brand-red px-3 py-2 text-brand-white shadow-md shadow-brand-red/15 sm:px-5 sm:py-2.5">
            <Flame aria-hidden="true" className="h-4 w-4 fill-current sm:h-5 sm:w-5" />
            <h2 className="text-sm font-extrabold tracking-tight sm:text-lg">
              {siteSettings.homepageContent.hotSellingTitle}
            </h2>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-red transition-colors hover:text-brand-red-dark"
          >
            <span>{siteSettings.homepageContent.hotSellingViewAllLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="mt-4 rounded-lg border border-border-subtle bg-surface-muted p-8 text-center">
            <p className="text-sm font-semibold text-brand-charcoal">
              No hot selling products are available right now.
            </p>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
