"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { buildWhatsappBaseUrl } from "@/features/settings/siteSettings";
import { getGstBreakdown } from "@/config/pricing";
import { useCart, useSiteSettings, useStoreGst } from "@/components/cart/CartContext";
import { SafeImage } from "@/components/ui/SafeImage";
import { WhatsAppIcon } from "@/components/ui/SocialIcons";
import { formatINR } from "@/lib/utils";

export function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const gstSettings = useStoreGst();
  const siteSettings = useSiteSettings();

  if (!isDrawerOpen) return null;

  const cartGst = getGstBreakdown(
    subtotal,
    gstSettings.ratePercent,
    gstSettings.isPriceInclusive
  );

  const whatsappSummary = encodeURIComponent(
    [
      "Hello KHODIYAR Team, I would like to inquire about these items:",
      ...items.map(
        (item, idx) =>
          `${idx + 1}. ${item.product.name} x${item.quantity} (${formatINR(
            item.product.price * item.quantity
          )})`
      ),
      `Total (${cartGst.isPriceInclusive ? "Including" : "Plus"} ${cartGst.ratePercent}% GST): ${formatINR(
        cartGst.finalPrice
      )}`,
    ].join("\n")
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-brand-charcoal/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-brand-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-brand-red" />
            <h2 className="text-base font-bold text-brand-charcoal">
              Your Cart ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart"
            className="rounded-md p-1.5 text-brand-charcoal/70 hover:bg-surface-muted hover:text-brand-charcoal cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-12 w-12 text-brand-charcoal/20" />
              <p className="mt-3 text-sm font-semibold text-brand-charcoal">
                Your cart is empty
              </p>
              <p className="mt-1 text-xs text-brand-charcoal/60">
                Add products from the KHODIYAR store to get started.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border-subtle">
              {items.map(({ product, quantity }) => {
                const href = product.id.startsWith("cable-")
                  ? "/cables"
                  : `/products/${product.slug}`;
                return (
                  <li key={product.id} className="flex gap-3 py-3.5">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md border border-border-subtle bg-brand-white p-1.5">
                    <Link href={href} aria-label={`View ${product.name}`} className="relative h-full w-full block">
                      <SafeImage
                        src={product.image}
                        alt={product.name}
                        width={56}
                        height={56}
                        className="h-full w-full object-contain"
                      />
                    </Link>
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={href} className="truncate text-sm font-semibold text-brand-charcoal hover:text-brand-red">
                      {product.name}
                    </Link>
                    <p className="mt-0.5 text-xs font-bold text-brand-red">
                      {formatINR(product.price)}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded border border-border-subtle">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          aria-label={`Decrease ${product.name} quantity`}
                          className="p-1 text-brand-charcoal hover:bg-surface-muted cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          aria-label={`Increase ${product.name} quantity`}
                          className="p-1 text-brand-charcoal hover:bg-surface-muted cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="text-brand-charcoal/45 hover:text-brand-red cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border-subtle bg-surface-muted p-5">
            <div className="space-y-1 text-xs text-brand-charcoal/75">
              <div className="flex items-center justify-between">
                <span>Base Amount (Excl. GST)</span>
                <span>{formatINR(cartGst.basePrice)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>
                  {cartGst.isPriceInclusive ? "Included GST" : "GST"} ({cartGst.ratePercent}%)
                </span>
                <span>{formatINR(cartGst.gstAmount)}</span>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-border-subtle pt-2 text-sm">
              <span className="font-semibold text-brand-charcoal">
                Final Total ({cartGst.isPriceInclusive ? "Incl." : "+"} {cartGst.ratePercent}% GST)
              </span>
              <span className="text-base font-extrabold text-brand-charcoal">
                {formatINR(cartGst.finalPrice)}
              </span>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand-red px-4 py-2.5 text-xs font-semibold text-brand-white transition-colors hover:bg-brand-red-dark"
              >
                <span>Proceed to Checkout (COD)</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="inline-flex w-full items-center justify-center rounded-md border border-brand-charcoal/20 bg-brand-white px-4 py-2 text-xs font-semibold text-brand-charcoal transition-colors hover:border-brand-red hover:text-brand-red"
              >
                View Full Cart
              </Link>
              <a
                href={`${buildWhatsappBaseUrl(siteSettings.whatsappNumber)}?text=${whatsappSummary}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-xs font-semibold text-brand-white transition-colors hover:bg-emerald-700"
              >
                <WhatsAppIcon className="h-4 w-4" />
                Order Inquiry on WhatsApp
              </a>
              <button
                type="button"
                onClick={clearCart}
                className="w-full rounded-md border border-border-subtle bg-brand-white px-4 py-2 text-xs font-medium text-brand-charcoal/75 hover:text-brand-red cursor-pointer"
              >
                Clear Cart
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
