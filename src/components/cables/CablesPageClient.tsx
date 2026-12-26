"use client";

import { useMemo, useState } from "react";
import { Cable, Check, ChevronDown, Search, ShoppingCart, SlidersHorizontal, Truck, Zap } from "lucide-react";
import { CABLE_CATEGORIES, CABLE_PRODUCTS } from "@/features/cables/data";
import type { HardwareProduct } from "@/features/hardware/types";
import { useCart, useSiteSettings, useStoreGst } from "@/components/cart/CartContext";
import { Container } from "@/components/ui/Container";
import { SafeImage } from "@/components/ui/SafeImage";
import { getGstBreakdown } from "@/config/pricing";
import { cn, formatINR } from "@/lib/utils";

type SortMode = "featured" | "price-asc" | "price-desc" | "name";

interface CablesPageClientProps {
  initialProducts?: HardwareProduct[];
}

export function CablesPageClient({
  initialProducts = CABLE_PRODUCTS,
}: CablesPageClientProps) {
  const { addItem, totalItems } = useCart();
  const siteSettings = useSiteSettings();
  const hc = siteSettings.homepageContent;
  const storeGst = useStoreGst();
  const activeGstRate = storeGst.ratePercent;
  const activePriceInclusive = storeGst.isPriceInclusive;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<SortMode>("featured");
  const [stockOnly, setStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(5000);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const cableCategories = useMemo(() => {
    if (initialProducts === CABLE_PRODUCTS) return CABLE_CATEGORIES;
    const map = new Map<string, { name: string; count: number }>();
    for (const p of initialProducts) {
      const entry = map.get(p.categorySlug);
      if (entry) entry.count += 1;
      else map.set(p.categorySlug, { name: p.category, count: 1 });
    }
    return [
      { name: "All cables", slug: "all", count: initialProducts.length },
      ...Array.from(map.entries()).map(([slug, info]) => ({
        name: info.name,
        slug,
        count: info.count,
      })),
    ];
  }, [initialProducts]);

  const products = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = initialProducts.filter((product) => {
      const matchesQuery =
        !q ||
        `${product.name} ${product.category} ${product.shortSpecs ?? ""}`
          .toLowerCase()
          .includes(q);
      return (
        matchesQuery &&
        (category === "all" || product.categorySlug === category) &&
        product.price <= maxPrice &&
        (!stockOnly || product.stock > 0)
      );
    });
    if (sort === "price-asc") return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") return [...filtered].sort((a, b) => b.price - a.price);
    if (sort === "name") return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    return filtered;
  }, [category, initialProducts, maxPrice, query, sort, stockOnly]);

  const handleAdd = (productId: string) => {
    const product = initialProducts.find((item) => item.id === productId);
    if (!product || product.stock === 0) return;
    addItem(product);
    setAddedId(productId);
    window.setTimeout(() => setAddedId((current) => current === productId ? null : current), 1200);
  };

  return (
    <div className="bg-[#f7f7f5] pb-14">
      <div className="relative overflow-hidden bg-brand-charcoal text-brand-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_15%,rgba(217,165,43,.24),transparent_38%),linear-gradient(115deg,transparent_50%,rgba(181,18,27,.26))]" />
        <Container className="relative py-5 sm:py-9 lg:py-10">
          <div className="grid items-center gap-5 lg:grid-cols-[1.3fr_.7fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[.16em] text-brand-gold-light sm:text-[11px]"><Cable className="h-3.5 w-3.5" /> {hc.cablesBadge}</p>
              <h1 className="mt-2.5 max-w-2xl text-2xl font-extrabold leading-tight tracking-tight sm:mt-3.5 sm:text-4xl">{hc.cablesTitle} <span className="text-brand-gold-light">{hc.cablesTitleHighlight}</span></h1>
              <p className="mt-2 max-w-xl text-xs leading-5 text-white/70 sm:mt-3 sm:text-sm sm:leading-6">{hc.cablesSubtitle}</p>
              <div className="mt-3.5 flex flex-wrap gap-1.5 text-[11px] font-medium text-white/80 sm:mt-5 sm:gap-2 sm:text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1.5 sm:px-3 sm:py-2"><Truck className="h-3.5 w-3.5 text-brand-gold-light" /> Free delivery</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1.5 sm:px-3 sm:py-2"><Zap className="h-3.5 w-3.5 text-brand-gold-light" /> {activePriceInclusive ? "GST inclusive pricing" : `+ ${activeGstRate}% GST pricing`}</span>
                <span className="rounded-full bg-white/10 px-2.5 py-1.5 sm:px-3 sm:py-2">{initialProducts.length} cable essentials</span>
              </div>
            </div>
            <div className="hidden justify-self-end lg:block">
              <div className="relative flex h-48 w-64 items-center justify-center rounded-2xl border border-white/10 bg-white/[.04]">
                <div className="absolute h-36 w-36 rounded-full border-[14px] border-brand-gold/85 shadow-[0_0_45px_rgba(217,165,43,.18)]" />
                <div className="absolute h-24 w-24 rounded-full border-[12px] border-white/90" />
                <div className="absolute -right-3 top-12 rounded-lg border border-white/20 bg-brand-charcoal-light px-3 py-2 text-[10px] font-bold tracking-widest text-white shadow-lg">USB-C</div>
                <div className="absolute -left-3 bottom-9 rounded-lg border border-white/20 bg-brand-charcoal-light px-3 py-2 text-[10px] font-bold tracking-widest text-brand-gold-light shadow-lg">4K HDMI</div>
                <Cable className="relative z-10 h-8 w-8 text-white/75" />
              </div>
            </div>
          </div>
        </Container>
      </div>

      <Container className="pt-4 sm:pt-6">
        {/* Mobile-first Flipkart/Amazon quick search + category chips */}
        <div className="mb-3 space-y-2.5 lg:hidden">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-charcoal/40" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search USB-C, HDMI, LAN..."
                aria-label="Search cables"
                className="h-10 w-full rounded-lg border border-border-subtle bg-white pl-9 pr-3 text-xs outline-none transition focus:border-brand-red"
              />
            </div>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              aria-expanded={mobileFiltersOpen}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold cursor-pointer",
                mobileFiltersOpen || stockOnly || maxPrice < 5000
                  ? "border-brand-red bg-red-50 text-brand-red"
                  : "border-border-subtle bg-white text-brand-charcoal"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
            </button>
          </div>

          <div className="flex snap-x snap-mandatory gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {cableCategories.map((item) => (
              <button
                type="button"
                key={item.slug}
                onClick={() => setCategory(item.slug)}
                className={cn(
                  "shrink-0 snap-start rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer",
                  category === item.slug
                    ? "border-brand-red bg-brand-red text-white shadow-2xs"
                    : "border-border-subtle bg-white text-brand-charcoal/80 hover:border-brand-gold"
                )}
              >
                {item.name} ({item.count})
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
          <aside className={cn("h-fit rounded-xl border border-border-subtle bg-white p-4 shadow-sm lg:sticky lg:top-24", mobileFiltersOpen ? "block" : "hidden lg:block")}>
            <div className="flex items-center gap-2 border-b border-border-subtle pb-3"><SlidersHorizontal className="h-4 w-4 text-brand-red" /><h2 className="text-sm font-bold">Find your cable</h2></div>
            <label className="mt-4 block text-[11px] font-semibold uppercase tracking-wide text-brand-charcoal/55" htmlFor="cable-search">Search products</label>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-charcoal/40" />
              <input id="cable-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="USB-C, HDMI, LAN…" className="h-10 w-full rounded-md border border-border-subtle bg-white pl-9 pr-3 text-xs outline-none transition focus:border-brand-red" />
            </div>
            <h3 className="mt-5 text-[11px] font-semibold uppercase tracking-wide text-brand-charcoal/55">Category</h3>
            <div className="mt-2 space-y-0.5">
              {cableCategories.map((item) => (
                <button type="button" key={item.slug} onClick={() => setCategory(item.slug)} className={cn("flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition", category === item.slug ? "bg-red-50 font-semibold text-brand-red" : "text-brand-charcoal/75 hover:bg-surface-muted")}>
                  <span>{item.name}</span><span className="text-[10px] opacity-60">{item.count}</span>
                </button>
              ))}
            </div>
            <div className="mt-5 border-t border-border-subtle pt-4">
              <div className="flex items-center justify-between"><h3 className="text-[11px] font-semibold uppercase tracking-wide text-brand-charcoal/55">Max price</h3><span className="text-xs font-bold text-brand-charcoal">{formatINR(maxPrice)}</span></div>
              <input aria-label="Maximum price" type="range" min="100" max="5000" step="100" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} className="mt-3 w-full accent-[#b5121b]" />
              <div className="flex justify-between text-[10px] text-brand-charcoal/45"><span>{formatINR(100)}</span><span>{formatINR(5000)}</span></div>
            </div>
            <label className="mt-4 flex cursor-pointer items-center gap-2 border-t border-border-subtle pt-4 text-xs font-medium text-brand-charcoal/75">
              <input type="checkbox" checked={stockOnly} onChange={(event) => setStockOnly(event.target.checked)} className="h-3.5 w-3.5 accent-[#b5121b]" /> In-stock items
            </label>
          </aside>

          <section aria-label="Cable products" className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-white px-4 py-3 shadow-sm">
              <div><p className="text-sm font-bold text-brand-charcoal">{category === "all" ? "Shop all cables" : cableCategories.find((item) => item.slug === category)?.name}</p><p className="mt-0.5 text-[11px] text-brand-charcoal/55">Showing {products.length} of {initialProducts.length} products · {totalItems} in cart</p></div>
              <label className="flex items-center gap-2 text-[11px] font-semibold text-brand-charcoal/55">SORT BY <span className="relative"><select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value as SortMode)} className="h-9 appearance-none rounded-md border border-border-subtle bg-white pl-3 pr-8 text-xs font-medium text-brand-charcoal outline-none focus:border-brand-red"><option value="featured">Featured</option><option value="price-asc">Price: Low to high</option><option value="price-desc">Price: High to low</option><option value="name">Name</option></select><ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-charcoal/50" /></span></label>
            </div>

            {products.length ? <div className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-4">
              {products.map((product) => {
                const gst = getGstBreakdown(product.price, activeGstRate, activePriceInclusive);
                const justAdded = addedId === product.id;
                return <article key={product.id} className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-border-subtle bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-brand-gold/70 hover:shadow-md sm:rounded-2xl">
                  <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-b from-surface-muted/80 to-white">
                    <SafeImage src={product.image} alt={`${product.name} product photo`} fallbackLabel={product.category} fill sizes="(max-width: 640px) 46vw, (max-width: 1280px) 30vw, 240px" className="object-contain p-3 transition-transform duration-300 group-hover:scale-[1.04] sm:p-4" />
                    {product.discountPercent > 0 && <span className="absolute left-2 top-2 rounded-xs bg-brand-red px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-white shadow-xs sm:left-2.5 sm:top-2.5 sm:px-2 sm:text-[10px]">{product.discountPercent}% OFF</span>}
                    <span className={cn("absolute right-2 top-2 rounded-full px-1.5 py-0.5 text-[9px] font-bold sm:right-2.5 sm:top-2.5 sm:px-2", product.stock < 6 ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800")}>{product.stock < 6 ? `Only ${product.stock} left` : `${product.stock} in stock`}</span>
                  </div>
                  <div className="flex flex-1 flex-col border-t border-border-subtle/60 p-2.5 sm:p-4">
                    <span className="text-[9px] font-bold uppercase tracking-[.12em] text-brand-charcoal/45">{product.category}</span>
                    <h3 className="mt-0.5 line-clamp-2 min-h-[2.25rem] text-xs font-bold leading-snug text-brand-charcoal sm:min-h-10 sm:text-sm sm:leading-5">{product.name}</h3>
                    <p className="mt-0.5 line-clamp-1 text-[10px] text-brand-charcoal/55 sm:line-clamp-2 sm:min-h-8 sm:text-[11px] sm:leading-4">{product.shortSpecs}</p>
                    <div className="mt-auto pt-2 sm:pt-2.5">
                      <div className="flex flex-wrap items-baseline gap-1.5">
                        <span className="text-sm font-extrabold text-brand-charcoal sm:text-base">{formatINR(gst.finalPrice)}</span>
                        {product.mrp > gst.finalPrice && <span className="text-[10px] text-brand-charcoal/40 line-through sm:text-xs">{formatINR(product.mrp)}</span>}
                        {product.discountPercent > 0 && <span className="text-[10px] font-bold text-emerald-700">{product.discountPercent}% off</span>}
                      </div>
                      <p className="mt-0.5 text-[9px] font-medium text-emerald-700 sm:text-[10px]">{gst.isPriceInclusive ? `Incl. ${activeGstRate}% GST` : `+ ${activeGstRate}% GST (Base ${formatINR(gst.basePrice)})`}</p>
                      <button type="button" onClick={() => handleAdd(product.id)} className={cn("mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg px-2 text-[11px] font-bold transition sm:mt-3 sm:h-10 sm:text-xs cursor-pointer", justAdded ? "bg-emerald-600 text-white" : "bg-brand-red text-white hover:bg-brand-red-dark")}>
                        {justAdded ? <><Check className="h-3.5 w-3.5" /> Added to cart</> : <><ShoppingCart className="h-3.5 w-3.5" /> Add to cart</>}
                      </button>
                    </div>
                  </div>
                </article>;
              })}
            </div> : <div className="rounded-xl border border-dashed border-border-subtle bg-white px-5 py-16 text-center"><Cable className="mx-auto h-9 w-9 text-brand-charcoal/20" /><h2 className="mt-3 text-base font-bold">No cables match those filters</h2><p className="mt-1 text-xs text-brand-charcoal/55">Try another search or widen the price range.</p><button type="button" onClick={() => { setQuery(""); setCategory("all"); setMaxPrice(5000); setStockOnly(false); }} className="mt-4 rounded-md bg-brand-charcoal px-4 py-2 text-xs font-semibold text-white">Clear filters</button></div>}
          </section>
        </div>
      </Container>
    </div>
  );
}
