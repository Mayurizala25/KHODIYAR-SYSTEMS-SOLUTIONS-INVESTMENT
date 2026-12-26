"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useStoreGst } from "@/components/cart/CartContext";
import {
  HARDWARE_CATEGORIES,
  HOT_SELLING_PRODUCTS,
} from "@/features/hardware/data";
import type {
  HardwareCategory,
  HardwareProduct,
} from "@/features/hardware/types";
import { ProductCard } from "@/components/hardware/ProductCard";
import { Container } from "@/components/ui/Container";
import { SafeImage } from "@/components/ui/SafeImage";
import { cn } from "@/lib/utils";

type PriceRangeKey = "all" | "under_5k" | "5k_15k" | "above_15k";
type SortKey = "featured" | "price_asc" | "price_desc" | "discount_desc";

const PRICE_RANGES: Array<{ key: PriceRangeKey; label: string }> = [
  { key: "all", label: "All Prices" },
  { key: "under_5k", label: "Under ₹5,000" },
  { key: "5k_15k", label: "₹5,000 – ₹15,000" },
  { key: "above_15k", label: "Above ₹15,000" },
];

interface ShopCatalogClientProps {
  initialQuery?: string;
  initialCategory?: string;
  categories?: HardwareCategory[];
  products?: HardwareProduct[];
}

export function ShopCatalogClient({
  initialQuery = "",
  initialCategory = "",
  categories = HARDWARE_CATEGORIES,
  products = HOT_SELLING_PRODUCTS,
}: ShopCatalogClientProps) {
  const gstSettings = useStoreGst();
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialCategory
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<PriceRangeKey>("all");
  const [sortBy, setSortBy] = useState<SortKey>("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const allBrands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand))).sort(),
    [products]
  );

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("");
    setSelectedBrands([]);
    setPriceRange("all");
    setSortBy("featured");
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((product) => {
      if (selectedCategory && product.categorySlug !== selectedCategory) {
        return false;
      }
      if (
        selectedBrands.length > 0 &&
        !selectedBrands.includes(product.brand)
      ) {
        return false;
      }
      if (priceRange === "under_5k" && product.price >= 5000) return false;
      if (
        priceRange === "5k_15k" &&
        (product.price < 5000 || product.price > 15000)
      ) {
        return false;
      }
      if (priceRange === "above_15k" && product.price <= 15000) return false;

      if (q) {
        const matches =
          product.name.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q) ||
          product.brand.toLowerCase().includes(q) ||
          (product.shortSpecs?.toLowerCase().includes(q) ?? false);
        if (!matches) return false;
      }
      return true;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "discount_desc") {
      return [...list].sort((a, b) => b.discountPercent - a.discountPercent);
    }
    return list;
  }, [products, searchQuery, selectedCategory, selectedBrands, priceRange, sortBy]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    Boolean(selectedCategory) ||
    selectedBrands.length > 0 ||
    priceRange !== "all";

  return (
    <div className="bg-brand-white">
      <section className="border-b border-border-subtle bg-gradient-to-r from-[#F8F9FB] via-brand-white to-[#FFF9EC] py-6 sm:py-8">
        <Container>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-block rounded-full bg-brand-red px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-white">
                KHODIYAR Hardware Store
              </span>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-brand-charcoal sm:text-3xl">
                Computer Hardware &amp; Components
              </h1>
              <p className="mt-1 text-xs text-brand-charcoal/70 sm:text-sm">
                Genuine PC parts, monitors, storage, and accessories.{" "}
                {gstSettings.isPriceInclusive
                  ? `All prices shown include ${gstSettings.ratePercent}% GST.`
                  : `Prices shown include ${gstSettings.ratePercent}% GST breakdown.`}
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search CPU, GPU, SSD, brand..."
                aria-label="Search hardware catalog"
                className="h-10 w-full rounded-lg border border-border-subtle bg-brand-white pr-9 pl-3.5 text-xs text-brand-charcoal shadow-2xs placeholder:text-brand-charcoal/45 focus:border-brand-red focus:outline-none"
              />
              <Search className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-brand-charcoal/50" />
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory("")}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                !selectedCategory
                  ? "border-brand-red bg-brand-red text-brand-white"
                  : "border-border-subtle bg-brand-white text-brand-charcoal hover:border-brand-gold"
              )}
            >
              All Categories
            </button>
            {categories.map((category) => {
              const active = selectedCategory === category.slug;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() =>
                    setSelectedCategory(active ? "" : category.slug)
                  }
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer",
                    active
                      ? "border-brand-red bg-brand-red text-brand-white"
                      : "border-border-subtle bg-brand-white text-brand-charcoal hover:border-brand-gold"
                  )}
                >
                  <SafeImage
                    src={category.image}
                    alt={category.name}
                    width={20}
                    height={20}
                    className="h-5 w-5 rounded-full object-contain"
                  />
                  <span>{category.name}</span>
                </button>
              );
            })}
          </div>
        </Container>
      </section>

      <Container className="py-7 sm:py-9">
        <div className="grid gap-6 lg:grid-cols-12">
          <aside
            className={cn(
              "lg:col-span-3",
              mobileFiltersOpen ? "block" : "hidden lg:block"
            )}
          >
            <div className="rounded-xl border border-border-subtle bg-surface-muted/60 p-4 space-y-5">
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <h2 className="text-sm font-bold text-brand-charcoal">
                  Filters
                </h2>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-semibold text-brand-red hover:underline cursor-pointer"
                  >
                    Reset All
                  </button>
                )}
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand-charcoal/75">
                  Price ({gstSettings.isPriceInclusive ? "Incl." : "Excl."} {gstSettings.ratePercent}% GST)
                </h3>
                <div className="mt-2.5 space-y-1.5">
                  {PRICE_RANGES.map((range) => (
                    <label
                      key={range.key}
                      className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-xs text-brand-charcoal hover:bg-brand-white"
                    >
                      <input
                        type="radio"
                        name="price-range"
                        checked={priceRange === range.key}
                        onChange={() => setPriceRange(range.key)}
                        className="accent-brand-red"
                      />
                      <span>{range.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand-charcoal/75">
                  Brand
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5 lg:grid-cols-1">
                  {allBrands.map((brand) => (
                    <label
                      key={brand}
                      className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-xs text-brand-charcoal hover:bg-brand-white"
                    >
                      <input
                        type="checkbox"
                        checked={selectedBrands.includes(brand)}
                        onChange={() => toggleBrand(brand)}
                        className="accent-brand-red"
                      />
                      <span>{brand}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <div className="lg:col-span-9">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface-muted/40 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-brand-white px-3 py-1.5 text-xs font-semibold text-brand-charcoal lg:hidden cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-brand-red" />
                  Filters
                </button>
                <p className="text-xs font-medium text-brand-charcoal/75">
                  Showing{" "}
                  <span className="font-bold text-brand-charcoal">
                    {filteredProducts.length}
                  </span>{" "}
                  {filteredProducts.length === 1 ? "product" : "products"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="shop-sort"
                  className="text-xs font-medium text-brand-charcoal/65"
                >
                  Sort:
                </label>
                <select
                  id="shop-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  className="h-8 rounded-md border border-border-subtle bg-brand-white px-2.5 text-xs font-medium text-brand-charcoal focus:border-brand-red focus:outline-none"
                >
                  <option value="featured">Featured</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="discount_desc">Highest Discount</option>
                </select>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {selectedCategory && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("")}
                    className="inline-flex items-center gap-1 rounded-full bg-brand-red/10 px-2.5 py-1 text-[11px] font-semibold text-brand-red cursor-pointer"
                  >
                    Category: {selectedCategory.replace("-", " ")}
                    <X className="h-3 w-3" />
                  </button>
                )}
                {selectedBrands.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => toggleBrand(brand)}
                    className="inline-flex items-center gap-1 rounded-full bg-brand-gold/20 px-2.5 py-1 text-[11px] font-semibold text-brand-charcoal cursor-pointer"
                  >
                    {brand}
                    <X className="h-3 w-3" />
                  </button>
                ))}
                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-brand-charcoal cursor-pointer"
                  >
                    &ldquo;{searchQuery.trim()}&rdquo;
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="rounded-xl border border-border-subtle bg-surface-muted p-10 text-center">
                <p className="text-sm font-bold text-brand-charcoal">
                  No matching hardware products found
                </p>
                <p className="mt-1 text-xs text-brand-charcoal/65">
                  Try clearing your search or adjusting brand and price filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 rounded-md bg-brand-red px-4 py-2 text-xs font-semibold text-brand-white hover:bg-brand-red-dark cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
