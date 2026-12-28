"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Menu,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { parseHeaderNavJson } from "@/features/settings/siteSettings";
import { useCart, useSiteSettings } from "@/components/cart/CartContext";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import { SafeImage } from "@/components/ui/SafeImage";
import { cn, formatINR } from "@/lib/utils";

interface HeaderSearchProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  category: string;
  price: number;
  image: string;
}

export function CustomerHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems, openDrawer } = useCart();
  const siteSettings = useSiteSettings();
  const navItems = useMemo(
    () => parseHeaderNavJson(siteSettings.homepageContent.headerNavJson),
    [siteSettings.homepageContent.headerNavJson]
  );

  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedMobileGroup, setExpandedMobileGroup] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchResults, setSearchResults] = useState<HeaderSearchProduct[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/products/search?q=${encodeURIComponent(q)}`,
          { signal: controller.signal, cache: "no-store" }
        );
        if (!res.ok) return;
        const data = (await res.json()) as { products?: HeaderSearchProduct[] };
        setSearchResults(data.products ?? []);
      } catch {
        // Ignore aborted requests
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  const handleSearchInputChange = (value: string) => {
    setSearchQuery(value);
    if (!value.trim()) {
      setSearchResults([]);
      setSearching(false);
    }
  };

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchFocused(false);
    if (!q) {
      router.push("/products");
      return;
    }
    router.push(`/products?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-brand-white/95 backdrop-blur shadow-xs">
      <Container>
        <div className="flex h-14 items-center justify-between gap-2 sm:h-[68px] sm:gap-3 lg:gap-6">
          <BrandLogo
            href="/"
            variant="light"
            showTagline
            size="md"
            name={siteSettings.businessName}
            tagline={siteSettings.businessTagline}
            logoSrc={siteSettings.homepageContent.logoImage}
            priority
          />

          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <div key={item.href} className="relative group">
                  <Link
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg px-3 py-2.5 text-[13px] font-semibold transition-colors relative",
                      isActive
                        ? "text-brand-red"
                        : "text-brand-charcoal hover:text-brand-red"
                    )}
                  >
                    <span>{item.label}</span>
                    {item.children && (
                      <ChevronDown className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:rotate-180" />
                    )}
                    {isActive && (
                      <span className="absolute right-3 bottom-0 left-3 h-0.5 rounded-full bg-brand-red" />
                    )}
                  </Link>

                  {item.children && (
                    <div className="invisible absolute top-full left-0 z-50 w-56 pt-1 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                      <div className="rounded-lg border border-border-subtle bg-brand-white p-1.5 shadow-lg">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className="block rounded-md px-3 py-2 text-xs font-medium text-brand-charcoal transition-colors hover:bg-surface-muted hover:text-brand-red"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <div className="relative hidden md:block w-56 xl:w-64">
              <form onSubmit={handleSearchSubmit}>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => handleSearchInputChange(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                  placeholder="Search products..."
                  aria-label="Search products"
                  className="h-9 w-full rounded-full border border-border-subtle bg-surface-muted/80 pr-9 pl-4 text-xs text-brand-charcoal placeholder:text-brand-charcoal/50 focus:border-brand-red focus:bg-brand-white focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-brand-charcoal/60 hover:text-brand-red cursor-pointer"
                >
                  <Search className="h-4 w-4" />
                </button>
              </form>

              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute top-full right-0 left-0 z-50 mt-1.5 overflow-hidden rounded-xl border border-border-subtle bg-brand-white shadow-xl">
                  {searching ? (
                    <p className="px-3 py-2.5 text-xs text-brand-charcoal/60">
                      Searching...
                    </p>
                  ) : searchResults.length > 0 ? (
                    <ul className="divide-y divide-border-subtle/70">
                      {searchResults.map((product) => (
                        <li key={product.id}>
                          <Link
                            href={`/products/${product.slug}`}
                            className="flex items-center gap-2.5 px-3 py-2 hover:bg-surface-muted"
                          >
                            <SafeImage
                              src={product.image}
                              alt={product.name}
                              width={32}
                              height={32}
                              className="h-8 w-8 rounded object-contain bg-brand-white"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold text-brand-charcoal">
                                {product.name}
                              </p>
                              <p className="text-[11px] font-bold text-brand-red">
                                {formatINR(product.price)}
                              </p>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="px-3 py-2.5 text-xs text-brand-charcoal/60">
                      No matching products found.
                    </p>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open shopping cart with ${totalItems} items`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-brand-white text-brand-charcoal transition-colors hover:border-brand-red hover:text-brand-red cursor-pointer"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-brand-red px-1 text-[10px] font-bold text-brand-white">
                {totalItems}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle text-brand-charcoal hover:bg-surface-muted lg:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Always-accessible Mobile Search Bar */}
        <div className="relative pb-2.5 md:hidden">
          <form onSubmit={handleSearchSubmit}>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchInputChange(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
              placeholder="Search products..."
              aria-label="Search products"
              className="h-9 w-full rounded-full border border-border-subtle bg-surface-muted/90 pr-10 pl-4 text-xs text-brand-charcoal placeholder:text-brand-charcoal/50 focus:border-brand-red focus:bg-brand-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Submit search"
              className="absolute top-1/2 right-3 -translate-y-[calc(50%+5px)] text-brand-charcoal/60 hover:text-brand-red cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {searchFocused && searchQuery.trim().length > 0 && (
            <div className="absolute top-full right-0 left-0 z-50 -mt-1 overflow-hidden rounded-xl border border-border-subtle bg-brand-white shadow-xl">
              {searching ? (
                <p className="px-3 py-2.5 text-xs text-brand-charcoal/60">
                  Searching...
                </p>
              ) : searchResults.length > 0 ? (
                <ul className="divide-y divide-border-subtle/70">
                  {searchResults.map((product) => (
                    <li key={product.id}>
                      <Link
                        href={`/products/${product.slug}`}
                        className="flex items-center gap-2.5 px-3 py-2.5 hover:bg-surface-muted"
                      >
                        <SafeImage
                          src={product.image}
                          alt={product.name}
                          width={32}
                          height={32}
                          className="h-8 w-8 rounded object-contain bg-brand-white"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-brand-charcoal">
                            {product.name}
                          </p>
                          <p className="text-[11px] font-bold text-brand-red">
                            {formatINR(product.price)}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-3 py-2.5 text-xs text-brand-charcoal/60">
                  No matching products found.
                </p>
              )}
            </div>
          )}
        </div>

        {mobileOpen && (
          <div className="max-h-[70vh] overflow-y-auto border-t border-border-subtle py-2.5 lg:hidden">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {navItems.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                const hasChildren = Boolean(item.children?.length);
                const isExpanded = expandedMobileGroup === item.href;

                return (
                  <div key={item.href} className="rounded-lg">
                    <div className="flex items-center gap-1">
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex min-h-10 flex-1 items-center rounded-lg px-3 py-2 text-sm font-semibold",
                          isActive ? "bg-brand-red text-brand-white" : "text-brand-charcoal hover:bg-surface-muted"
                        )}
                      >
                        {item.label}
                      </Link>
                      {hasChildren && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedMobileGroup(isExpanded ? null : item.href)
                          }
                          aria-label={`Toggle ${item.label} submenu`}
                          aria-expanded={isExpanded}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border-subtle/70 text-brand-charcoal/70 hover:bg-surface-muted cursor-pointer"
                        >
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 transition-transform duration-150",
                              isExpanded && "rotate-180 text-brand-red"
                            )}
                          />
                        </button>
                      )}
                    </div>
                    {hasChildren && isExpanded && (
                      <div className="mt-1 flex flex-wrap gap-1.5 px-2 pb-1.5">
                        {item.children!.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => setMobileOpen(false)}
                            className="rounded-full border border-border-subtle bg-surface-muted/70 px-3 py-1 text-[11px] font-medium text-brand-charcoal/80 hover:border-brand-red hover:text-brand-red"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>
        )}
      </Container>
    </header>
  );
}
