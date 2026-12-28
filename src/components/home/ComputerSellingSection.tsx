"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ShoppingBag, ShoppingCart } from "lucide-react";
import type { HardwareProduct } from "@/features/hardware/types";
import { resolveSafeAssetSrc } from "@/features/settings/siteSettings";
import { useCart, useSiteSettings } from "@/components/cart/CartContext";
import { Container } from "@/components/ui/Container";
import { SafeImage } from "@/components/ui/SafeImage";
import { cn, formatINR } from "@/lib/utils";

const COMPUTER_SKUS = [
  "KH-PC-OFFICE-01",
  "KH-PC-HOME-02",
  "KH-PC-GAME-03",
] as const;

interface ComputerSellingSectionProps {
  products: HardwareProduct[];
}

export function ComputerSellingSection({
  products,
}: ComputerSellingSectionProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const siteSettings = useSiteSettings();
  const content = siteSettings.homepageContent;
  const [addedId, setAddedId] = useState<string | null>(null);

  const pinnedComputers = COMPUTER_SKUS.map((sku) =>
    products.find((p) => p.sku.toUpperCase() === sku)
  ).filter((p): p is HardwareProduct => Boolean(p));

  const seenIds = new Set(pinnedComputers.map((p) => p.id));
  const extraComputers =
    pinnedComputers.length < 3
      ? products.filter(
          (p) =>
            !seenIds.has(p.id) &&
            (p.sku.toUpperCase().startsWith("KH-PC-") ||
              p.categorySlug === "desktop-cabinet")
        )
      : [];

  const computers = [...pinnedComputers, ...extraComputers].slice(0, 3);

  if (computers.length === 0) return null;

  const handleAddToCart = (product: HardwareProduct) => {
    if (product.stockStatus === "out_of_stock") return;
    addItem(product);
    setAddedId(product.id);
    window.setTimeout(
      () => setAddedId((current) => (current === product.id ? null : current)),
      1200
    );
  };

  const handleBuyNow = (product: HardwareProduct) => {
    if (product.stockStatus === "out_of_stock") return;
    addItem(product);
    router.push("/checkout");
  };

  return (
    <section className="bg-brand-white py-5 sm:py-7">
      <Container>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-4 w-1 rounded-full bg-brand-red sm:h-5"
            />
            <h2 className="text-base font-bold tracking-tight text-brand-charcoal sm:text-xl">
              {content.computerSellingTitle}
            </h2>
          </div>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-4 sm:mt-4 sm:grid-cols-2 lg:grid-cols-3">
          {computers.map((computer) => {
            const isOutOfStock = computer.stockStatus === "out_of_stock";
            const justAdded = addedId === computer.id;

            return (
              <article
                key={computer.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-brand-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-red/40 hover:shadow-md"
              >
                <Link
                  href={`/products/${computer.slug}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden bg-surface-muted"
                >
                  <SafeImage
                    src={resolveSafeAssetSrc(computer.image, "/images/hero-setup.jpg")}
                    alt={computer.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </Link>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <Link href={`/products/${computer.slug}`} className="block">
                    <h3 className="text-sm font-extrabold leading-snug text-brand-charcoal transition-colors group-hover:text-brand-red sm:text-base">
                      {computer.name}
                    </h3>
                  </Link>
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-brand-charcoal/70">
                    {computer.description}
                  </p>

                  <div className="mt-auto space-y-3 border-t border-border-subtle/70 pt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className="block text-[10px] font-semibold uppercase tracking-wider text-brand-charcoal/55">
                          MRP
                        </span>
                        <span className="text-lg font-extrabold text-brand-charcoal">
                          {formatINR(computer.mrp || computer.price)}
                        </span>
                      </div>
                      {isOutOfStock && (
                        <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-brand-red ring-1 ring-red-200">
                          Out of Stock
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddToCart(computer)}
                        disabled={isOutOfStock}
                        className={cn(
                          "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-colors cursor-pointer",
                          isOutOfStock
                            ? "cursor-not-allowed border-border-subtle bg-surface-muted text-brand-charcoal/40"
                            : justAdded
                              ? "border-emerald-600 bg-emerald-600 text-brand-white"
                              : "border-brand-red text-brand-red hover:bg-brand-red/5"
                        )}
                      >
                        {justAdded ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="h-3.5 w-3.5" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleBuyNow(computer)}
                        disabled={isOutOfStock}
                        className={cn(
                          "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-bold shadow-xs transition-colors cursor-pointer",
                          isOutOfStock
                            ? "cursor-not-allowed bg-surface-muted text-brand-charcoal/40"
                            : "bg-brand-red text-brand-white hover:bg-brand-red-dark"
                        )}
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>Buy Now</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
