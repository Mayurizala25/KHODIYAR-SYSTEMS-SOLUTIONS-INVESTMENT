"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HARDWARE_CATEGORIES } from "@/features/hardware/data";
import type { HardwareCategory } from "@/features/hardware/types";
import { useSiteSettings } from "@/components/cart/CartContext";
import { Container } from "@/components/ui/Container";
import { SafeImage } from "@/components/ui/SafeImage";
import { cn } from "@/lib/utils";

interface CategoriesSectionProps {
  categories?: HardwareCategory[];
  selectedCategory: string | null;
  onSelectCategory: (slug: string | null) => void;
}

export function CategoriesSection({
  categories = HARDWARE_CATEGORIES,
  selectedCategory,
  onSelectCategory,
}: CategoriesSectionProps) {
  const siteSettings = useSiteSettings();
  return (
    <section className="py-4 sm:py-6">
      <Container>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-4 w-1 rounded-full bg-brand-red sm:h-5"
            />
            <h2 className="text-sm font-bold tracking-tight text-brand-charcoal sm:text-lg">
              {siteSettings.homepageContent.categoriesTitle}
            </h2>
            {selectedCategory && (
              <button
                type="button"
                onClick={() => onSelectCategory(null)}
                className="ml-1 rounded-full bg-brand-red/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand-red hover:bg-brand-red/20 cursor-pointer"
              >
                Clear Filter
              </button>
            )}
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-red transition-colors hover:text-brand-red-dark"
          >
            <span>{siteSettings.homepageContent.categoriesViewAllLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Single-row swipeable strip on mobile/tablet; 9-column grid on desktop */}
        <div className="mt-3 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-9 lg:gap-2.5 lg:overflow-visible lg:pb-0">
          {categories.map((category) => {
            const isSelected = selectedCategory === category.slug;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() =>
                  onSelectCategory(isSelected ? null : category.slug)
                }
                className={cn(
                  "group flex w-[88px] shrink-0 snap-start flex-col items-center rounded-xl border bg-brand-white p-2 text-center shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:w-[104px] sm:p-2.5 lg:w-auto cursor-pointer",
                  isSelected
                    ? "border-brand-red ring-1 ring-brand-red"
                    : "border-border-subtle hover:border-brand-gold"
                )}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-surface-muted">
                  <SafeImage
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(max-width: 640px) 88px, (max-width: 1024px) 104px, 130px"
                    className="object-contain p-1 transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                </div>
                <span
                  className={cn(
                    "mt-1.5 line-clamp-1 text-[10px] font-semibold leading-tight sm:mt-2 sm:text-[11px]",
                    isSelected ? "text-brand-red" : "text-brand-charcoal"
                  )}
                >
                  {category.name}
                </span>
              </button>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
