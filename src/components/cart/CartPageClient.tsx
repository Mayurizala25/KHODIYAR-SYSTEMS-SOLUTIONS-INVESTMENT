"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { getGstBreakdown } from "@/config/pricing";
import { useCart, useStoreGst } from "@/components/cart/CartContext";
import { OrderSummaryCard } from "@/components/cart/OrderSummaryCard";
import { Container } from "@/components/ui/Container";
import { SafeImage } from "@/components/ui/SafeImage";
import { formatINR } from "@/lib/utils";

export function CartPageClient() {
  const {
    items,
    totalItems,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const gstSettings = useStoreGst();

  return (
    <div className="bg-brand-white py-6 sm:py-9">
      <Container>
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-1.5 text-xs text-brand-charcoal/65"
        >
          <Link href="/" className="hover:text-brand-red">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-brand-charcoal">
            Shopping Cart
          </span>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-brand-charcoal">
              Your Shopping Cart
            </h1>
            <p className="mt-0.5 text-xs text-brand-charcoal/65">
              Review your hardware items before proceeding to Cash on Delivery
              checkout.
            </p>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-brand-charcoal/65 hover:text-brand-red cursor-pointer"
            >
              Clear Cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="mt-8 rounded-xl border border-border-subtle bg-surface-muted/60 p-12 text-center">
            <ShoppingBag className="mx-auto h-12 w-12 text-brand-charcoal/25" />
            <h2 className="mt-3 text-base font-bold text-brand-charcoal">
              Your cart is empty
            </h2>
            <p className="mt-1 text-xs text-brand-charcoal/65">
              Explore the KHODIYAR store to add products.
            </p>
            <Link
              href="/cables"
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-brand-red px-5 py-2.5 text-xs font-semibold text-brand-white hover:bg-brand-red-dark"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Browse Store
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-8">
              {items.map(({ product, quantity }) => {
                const lineTotal = product.price * quantity;
                const gst = getGstBreakdown(
                  product.price,
                  gstSettings.ratePercent,
                  gstSettings.isPriceInclusive
                );
                const productHref = product.id.startsWith("cable-")
                  ? "/cables"
                  : `/products/${product.slug}`;

                return (
                  <article
                    key={product.id}
                    className="flex flex-col gap-4 rounded-xl border border-border-subtle bg-brand-white p-4 shadow-2xs sm:flex-row sm:items-center"
                  >
                    <Link
                      href={productHref}
                      className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-lg border border-border-subtle bg-surface-muted sm:h-24 sm:w-28"
                    >
                      <SafeImage
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="112px"
                        className="object-contain p-2"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-charcoal/50">
                        {product.category} &middot; {product.brand}
                      </span>
                      <Link href={productHref}>
                        <h2 className="mt-0.5 truncate text-sm font-bold text-brand-charcoal hover:text-brand-red">
                          {product.name}
                        </h2>
                      </Link>
                      <p className="mt-0.5 text-xs font-semibold text-brand-red">
                        {formatINR(gst.finalPrice)}{" "}
                        <span className="text-[10px] font-medium text-emerald-700">
                          ({gst.isPriceInclusive ? "Incl." : "+"} {gst.ratePercent}% GST)
                        </span>
                      </p>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-md border border-border-subtle bg-brand-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(product.id, quantity - 1)
                            }
                            aria-label={`Decrease ${product.name} quantity`}
                            className="px-2.5 py-1.5 text-brand-charcoal hover:text-brand-red cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[2rem] text-center text-xs font-bold text-brand-charcoal">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(product.id, quantity + 1)
                            }
                            aria-label={`Increase ${product.name} quantity`}
                            className="px-2.5 py-1.5 text-brand-charcoal hover:text-brand-red cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="text-sm font-extrabold text-brand-charcoal">
                            {formatINR(lineTotal)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeItem(product.id)}
                            aria-label={`Remove ${product.name}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-brand-charcoal/55 hover:text-brand-red cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="hidden sm:inline">Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="lg:col-span-4">
              <OrderSummaryCard
                totalItems={totalItems}
                subtotalInclusive={subtotal}
                title="Cart Summary"
              >
                <Link
                  href="/checkout"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand-red px-4 py-2.5 text-xs font-semibold text-brand-white shadow-xs transition-colors hover:bg-brand-red-dark"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/products"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-border-subtle bg-brand-white px-4 py-2 text-xs font-semibold text-brand-charcoal hover:border-brand-gold"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Continue Shopping
                </Link>
              </OrderSummaryCard>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
