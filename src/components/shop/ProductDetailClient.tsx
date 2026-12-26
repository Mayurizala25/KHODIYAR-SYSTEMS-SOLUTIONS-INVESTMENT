"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronRight,
  Minus,
  Plus,
  ReceiptText,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Zap,
} from "lucide-react";
import { buildWhatsappBaseUrl } from "@/features/settings/siteSettings";
import { getGstBreakdown } from "@/config/pricing";
import type { HardwareProduct } from "@/features/hardware/types";
import { useCart, useSiteSettings, useStoreGst } from "@/components/cart/CartContext";
import { ProductCard } from "@/components/hardware/ProductCard";
import { Container } from "@/components/ui/Container";
import { SafeImage } from "@/components/ui/SafeImage";
import { WhatsAppIcon } from "@/components/ui/SocialIcons";
import { cn, formatINR } from "@/lib/utils";

interface ProductDetailClientProps {
  product: HardwareProduct;
  relatedProducts: HardwareProduct[];
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const { addItem, openDrawer } = useCart();
  const gstSettings = useStoreGst();
  const siteSettings = useSiteSettings();
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const isOutOfStock = product.stockStatus === "out_of_stock";
  const gst = getGstBreakdown(
    product.price,
    gstSettings.ratePercent,
    gstSettings.isPriceInclusive
  );
  const totalBreakdown = getGstBreakdown(
    product.price * quantity,
    gstSettings.ratePercent,
    gstSettings.isPriceInclusive
  );
  const savings = Math.max(0, product.mrp - gst.finalPrice);

  const addSelectedQuantity = () => {
    for (let i = 0; i < quantity; i += 1) {
      addItem(product);
    }
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addSelectedQuantity();
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addSelectedQuantity();
    openDrawer();
  };

  const whatsappDirectText = encodeURIComponent(
    `Hello KHODIYAR Team, I want to buy:\nProduct: ${product.name} (SKU: ${product.sku})\nQuantity: ${quantity}\nTotal (Incl. ${gst.ratePercent}% GST): ${formatINR(totalBreakdown.finalPrice)}`
  );

  return (
    <div className="bg-brand-white py-6 sm:py-9">
      <Container>
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-brand-charcoal/65"
        >
          <Link href="/" className="hover:text-brand-red">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/products" className="hover:text-brand-red">
            Products
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link
            href={`/products?category=${product.categorySlug}`}
            className="hover:text-brand-red"
          >
            {product.category}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-brand-charcoal">
            {product.name}
          </span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border-subtle bg-surface-muted shadow-xs">
              {product.discountPercent > 0 && (
                <span className="absolute top-3 left-3 z-10 rounded-xs bg-brand-red px-2.5 py-1 text-xs font-bold text-brand-white shadow-xs">
                  {product.discountPercent}% OFF
                </span>
              )}
              <span
                className={cn(
                  "absolute top-3 right-3 z-10 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-xs",
                  product.stockStatus === "in_stock" &&
                    "bg-emerald-50/95 text-emerald-700 ring-1 ring-emerald-200",
                  product.stockStatus === "low_stock" &&
                    "bg-amber-50/95 text-amber-700 ring-1 ring-amber-200",
                  product.stockStatus === "out_of_stock" &&
                    "bg-red-50/95 text-brand-red ring-1 ring-red-200"
                )}
              >
                {product.stockStatus === "in_stock"
                  ? `In Stock (${product.stock} units)`
                  : product.stockStatus === "low_stock"
                    ? `Low Stock (${product.stock} left)`
                    : "Out of Stock"}
              </span>

              <SafeImage
                src={product.image}
                alt={product.name}
                fallbackLabel={product.brand}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 480px"
                className="object-contain p-6 sm:p-10"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-gold/20 px-2.5 py-0.5 text-[11px] font-bold text-brand-charcoal">
                {product.brand}
              </span>
              <span className="text-xs font-medium text-brand-charcoal/55">
                SKU: {product.sku}
              </span>
            </div>

            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-brand-charcoal sm:text-3xl">
              {product.name}
            </h1>
            {product.shortSpecs && (
              <p className="mt-1 text-sm font-medium text-brand-charcoal/70">
                {product.shortSpecs}
              </p>
            )}

            <div className="mt-4 rounded-xl border border-border-subtle bg-surface-muted/70 p-4">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-2xl font-extrabold text-brand-red">
                  {formatINR(gst.finalPrice)}
                </span>
                {product.mrp > gst.finalPrice && (
                  <span className="text-sm text-brand-charcoal/45 line-through">
                    {formatINR(product.mrp)}
                  </span>
                )}
                {savings > 0 && (
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                    Save {formatINR(savings)}
                  </span>
                )}
              </div>

              <p className="mt-1 text-xs font-bold text-emerald-700">
                {gst.isPriceInclusive
                  ? `Including ${gst.ratePercent}% GST (No extra GST added at checkout)`
                  : `Includes ${gst.ratePercent}% GST (${formatINR(gst.basePrice)} + ${formatINR(gst.gstAmount)} GST)`}
              </p>

              <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-lg border border-border-subtle bg-brand-white p-2.5 text-[11px]">
                <div>
                  <span className="block text-brand-charcoal/55">Base Price</span>
                  <span className="font-bold text-brand-charcoal">
                    {formatINR(gst.basePrice)}
                  </span>
                </div>
                <div>
                  <span className="block text-brand-charcoal/55">
                    GST ({gst.ratePercent}%)
                  </span>
                  <span className="font-bold text-brand-charcoal">
                    {formatINR(gst.gstAmount)}
                  </span>
                </div>
                <div>
                  <span className="block text-brand-charcoal/55">Final Price</span>
                  <span className="font-bold text-brand-red">
                    {formatINR(gst.finalPrice)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="inline-flex h-10 items-center rounded-md border border-border-subtle bg-brand-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-3 text-brand-charcoal hover:text-brand-red cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[2rem] text-center text-xs font-bold text-brand-charcoal">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock || 10, q + 1))
                  }
                  aria-label="Increase quantity"
                  className="px-3 text-brand-charcoal hover:text-brand-red cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={cn(
                  "inline-flex h-10 flex-1 min-w-[150px] items-center justify-center gap-2 rounded-md px-5 text-xs font-semibold transition-colors cursor-pointer",
                  isOutOfStock
                    ? "cursor-not-allowed bg-surface-muted text-brand-charcoal/40"
                    : justAdded
                      ? "bg-emerald-600 text-brand-white"
                      : "bg-brand-red text-brand-white hover:bg-brand-red-dark"
                )}
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4" />
                    Add to Cart
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={isOutOfStock}
                className="inline-flex h-10 flex-1 min-w-[150px] items-center justify-center gap-2 rounded-md bg-brand-charcoal px-5 text-xs font-semibold text-brand-gold transition-colors hover:bg-brand-charcoal-light cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Zap className="h-4 w-4" />
                Buy Now
              </button>
            </div>

            <a
              href={`${buildWhatsappBaseUrl(siteSettings.whatsappNumber)}?text=${whatsappDirectText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md border border-emerald-600/30 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Quick Order / Enquiry on WhatsApp ({formatINR(totalBreakdown.finalPrice)})
            </a>

            <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
              <div className="flex items-start gap-2 rounded-lg border border-border-subtle p-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-red" />
                <div>
                  <p className="text-[11px] font-bold text-brand-charcoal">
                    Official Warranty
                  </p>
                  <p className="text-[11px] text-brand-charcoal/65">
                    {product.warranty}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-lg border border-border-subtle p-3">
                <ReceiptText className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
                <div>
                  <p className="text-[11px] font-bold text-brand-charcoal">
                    GST Billing Included
                  </p>
                  <p className="text-[11px] text-brand-charcoal/65">
                    100% genuine tax invoice
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-lg border border-border-subtle p-3">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand-charcoal" />
                <div>
                  <p className="text-[11px] font-bold text-brand-charcoal">
                    Store Pickup &amp; Delivery
                  </p>
                  <p className="text-[11px] text-brand-charcoal/65">
                    Rajkot store &amp; PAN-India shipping
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-border-subtle bg-brand-white p-5 lg:col-span-5">
            <h2 className="text-sm font-bold text-brand-charcoal">
              Product Description
            </h2>
            <p className="mt-2.5 text-xs leading-relaxed text-brand-charcoal/75 sm:text-sm">
              {product.description}
            </p>
            <div className="mt-4 rounded-lg border border-brand-gold/35 bg-[#FFF9EC] p-3.5">
              <p className="text-xs font-bold text-brand-charcoal">
                Warranty &amp; Support
              </p>
              <p className="mt-1 text-xs text-brand-charcoal/75">
                {product.warranty}. Need installation help? Our Rajkot service
                desk provides full assembly &amp; compatibility support.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-border-subtle bg-brand-white p-5 lg:col-span-7">
            <h2 className="text-sm font-bold text-brand-charcoal">
              Technical Specifications
            </h2>
            <dl className="mt-3 divide-y divide-border-subtle text-xs">
              {product.specifications.map((spec) => (
                <div
                  key={spec.label}
                  className="grid grid-cols-2 gap-4 py-2.5 sm:grid-cols-3"
                >
                  <dt className="font-semibold text-brand-charcoal/70">
                    {spec.label}
                  </dt>
                  <dd className="font-medium text-brand-charcoal sm:col-span-2">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <section className="mt-10">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-5 w-1 rounded-full bg-brand-red"
              />
              <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
                Related Hardware
              </h2>
            </div>
            <Link
              href="/products"
              className="text-xs font-semibold text-brand-red hover:underline"
            >
              Browse Full Store &rarr;
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </Container>
    </div>
  );
}
