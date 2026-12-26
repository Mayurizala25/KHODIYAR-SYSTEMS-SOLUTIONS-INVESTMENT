"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ShoppingCart } from "lucide-react";
import type { HardwareProduct } from "@/features/hardware/types";
import { getGstBreakdown } from "@/config/pricing";
import { useCart, useStoreGst } from "@/components/cart/CartContext";
import { SafeImage } from "@/components/ui/SafeImage";
import { cn, formatINR } from "@/lib/utils";

interface ProductCardProps {
  product: HardwareProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const gstSettings = useStoreGst();
  const [justAdded, setJustAdded] = useState(false);

  const isOutOfStock = product.stockStatus === "out_of_stock";
  const gst = getGstBreakdown(
    product.price,
    gstSettings.ratePercent,
    gstSettings.isPriceInclusive
  );

  const handleAdd = () => {
    if (isOutOfStock) return;
    addItem(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border-subtle bg-brand-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-gold/70 hover:shadow-md sm:rounded-2xl">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-gradient-to-b from-surface-muted/80 to-white"
      >
        {product.discountPercent > 0 && (
          <span className="absolute top-2 left-2 z-10 rounded-xs bg-brand-red px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-brand-white shadow-xs sm:top-2.5 sm:left-2.5 sm:px-2 sm:text-[10px]">
            {product.discountPercent}% OFF
          </span>
        )}

        <span
          className={cn(
            "absolute top-2 right-2 z-10 rounded-full px-1.5 py-0.5 text-[9px] font-semibold backdrop-blur-xs sm:top-2.5 sm:right-2.5 sm:px-2 sm:text-[10px]",
            product.stockStatus === "in_stock" &&
              "bg-emerald-50/95 text-emerald-700 ring-1 ring-emerald-200",
            product.stockStatus === "low_stock" &&
              "bg-amber-50/95 text-amber-700 ring-1 ring-amber-200",
            product.stockStatus === "out_of_stock" &&
              "bg-red-50/95 text-brand-red ring-1 ring-red-200"
          )}
        >
          {product.stockStatus === "in_stock"
            ? "In Stock"
            : product.stockStatus === "low_stock"
              ? "Low Stock"
              : "Out of Stock"}
        </span>

        <SafeImage
          src={product.image}
          alt={product.name}
          fallbackLabel={product.brand}
          fill
          sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 240px"
          className="object-contain p-2.5 transition-transform duration-300 group-hover:scale-[1.04] sm:p-4"
        />
      </Link>

      <div className="flex flex-1 flex-col border-t border-border-subtle/70 p-2.5 sm:p-4">
        <span className="text-[9px] font-semibold uppercase tracking-wider text-brand-charcoal/50 sm:text-[10px]">
          {product.category}
        </span>
        <Link href={`/products/${product.slug}`} className="mt-0.5 block">
          <h3 className="line-clamp-2 min-h-[2.25rem] text-xs font-semibold leading-snug text-brand-charcoal transition-colors group-hover:text-brand-red sm:min-h-10 sm:text-sm sm:leading-5">
            {product.name}
          </h3>
        </Link>
        {product.shortSpecs && (
          <p className="mt-0.5 line-clamp-1 text-[10px] text-brand-charcoal/60 sm:text-[11px]">
            {product.shortSpecs}
          </p>
        )}

        <div className="mt-auto pt-2 sm:pt-3">
          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
            <span className="text-sm font-extrabold text-brand-red sm:text-base">
              {formatINR(gst.finalPrice)}
            </span>
            {product.mrp > gst.finalPrice && (
              <span className="text-[11px] text-brand-charcoal/45 line-through sm:text-xs">
                {formatINR(product.mrp)}
              </span>
            )}
          </div>

          <p className="mt-0.5 text-[9px] font-semibold text-emerald-700 sm:text-[10px]">
            {gst.isPriceInclusive
              ? `Including ${gst.ratePercent}% GST`
              : `+ ${gst.ratePercent}% GST`}
          </p>
          <button
            type="button"
            onClick={handleAdd}
            disabled={isOutOfStock}
            className={cn(
              "mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg px-2.5 text-[11px] font-semibold transition-colors sm:mt-3 sm:h-10 sm:px-3 sm:text-xs cursor-pointer",
              isOutOfStock
                ? "cursor-not-allowed bg-surface-muted text-brand-charcoal/40"
                : justAdded
                  ? "bg-emerald-600 text-brand-white"
                  : "bg-brand-red text-brand-white hover:bg-brand-red-dark"
            )}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added to Cart
              </>
            ) : (
              <>
                <ShoppingCart className="h-3.5 w-3.5" />
                Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
