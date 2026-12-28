import { cache } from "react";
import {
  HARDWARE_CATEGORIES,
  HOT_SELLING_PRODUCTS,
  getProductBySlug as getStaticProductBySlug,
  getRelatedProducts as getStaticRelatedProducts,
} from "./data";
import { CABLE_CATEGORIES, CABLE_PRODUCTS } from "@/features/cables/data";
import type {
  HardwareCategory,
  HardwareProduct,
  ProductSpecification,
  StockStatus,
} from "./types";
import {
  DEFAULT_STORE_GST_SETTINGS,
  type StoreGstSettings,
} from "@/config/pricing";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const PRODUCT_CARD_SELECT =
  "id, sku, name, slug, brand, price, mrp, discount_percent, image, short_specs, description, is_featured, created_at, updated_at, categories(name, slug), inventory(stock_quantity, stock_status)";

const PRODUCT_DETAIL_SELECT =
  "id, sku, name, slug, brand, price, mrp, discount_percent, image, short_specs, description, warranty, specifications, is_featured, created_at, updated_at, categories(name, slug), inventory(stock_quantity, stock_status)";

interface ProductRowWithJoins {
  id: string;
  sku: string;
  name: string;
  slug: string;
  brand: string;
  price: number;
  mrp: number;
  discount_percent: number;
  image: string;
  short_specs: string | null;
  description?: string | null;
  warranty?: string | null;
  specifications?: unknown;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  categories: { name: string; slug: string } | Array<{ name: string; slug: string }> | null;
  inventory:
    | { stock_quantity: number; stock_status: StockStatus }
    | Array<{ stock_quantity: number; stock_status: StockStatus }>
    | null;
}

function mapProductRow(row: ProductRowWithJoins): HardwareProduct {
  const category = Array.isArray(row.categories)
    ? row.categories[0]
    : row.categories;
  const inv = Array.isArray(row.inventory) ? row.inventory[0] : row.inventory;
  const specs = Array.isArray(row.specifications)
    ? (row.specifications as ProductSpecification[])
    : [];

  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    slug: row.slug,
    category: category?.name ?? "Hardware",
    categorySlug: category?.slug ?? "hardware",
    brand: row.brand,
    price: Number(row.price),
    mrp: Number(row.mrp),
    discountPercent: Number(row.discount_percent),
    stock: inv?.stock_quantity ?? 0,
    stockStatus: inv?.stock_status ?? "in_stock",
    image: row.image,
    shortSpecs: row.short_specs ?? undefined,
    description: row.description ?? "",
    warranty: row.warranty ?? "",
    specifications: specs,
    isFeatured: row.is_featured,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function fetchActiveCategories(): Promise<HardwareCategory[]> {
  if (!isSupabaseConfigured()) {
    return HARDWARE_CATEGORIES;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("categories")
      .select("id, name, slug, image")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data) {
      return HARDWARE_CATEGORIES;
    }

    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("category_id, sku")
      .eq("is_active", true);

    if (productsError || !products) return HARDWARE_CATEGORIES;

    const cableCategoryIds = new Set(
      products.filter((product) => product.sku.toUpperCase().startsWith("KH-CBL-")).map((product) => product.category_id)
    );
    return data.filter((category) => !cableCategoryIds.has(category.id));
  } catch {
    return HARDWARE_CATEGORIES;
  }
}

// Share identical reads during one server render without persisting stale catalog data.
export const getActiveCategories = cache(fetchActiveCategories);

async function fetchActiveProducts(): Promise<HardwareProduct[]> {
  if (!isSupabaseConfigured()) {
    return HOT_SELLING_PRODUCTS;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_CARD_SELECT)
      .eq("is_active", true)
      .not("sku", "ilike", "KH-CBL-%")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (error || !data) {
      return HOT_SELLING_PRODUCTS;
    }

    return (data as unknown as ProductRowWithJoins[]).map(mapProductRow);
  } catch {
    return HOT_SELLING_PRODUCTS;
  }
}

export const getActiveProducts = cache(fetchActiveProducts);

async function fetchAllActiveSearchProducts(): Promise<HardwareProduct[]> {
  if (!isSupabaseConfigured()) {
    return [...HOT_SELLING_PRODUCTS, ...CABLE_PRODUCTS];
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_CARD_SELECT)
      .eq("is_active", true)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (error || !data) {
      return [...HOT_SELLING_PRODUCTS, ...CABLE_PRODUCTS];
    }

    return (data as unknown as ProductRowWithJoins[]).map(mapProductRow);
  } catch {
    return [...HOT_SELLING_PRODUCTS, ...CABLE_PRODUCTS];
  }
}

export const getAllActiveSearchProducts = cache(fetchAllActiveSearchProducts);

async function fetchActiveCableProducts(): Promise<HardwareProduct[]> {
  if (!isSupabaseConfigured()) {
    return CABLE_PRODUCTS;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_CARD_SELECT)
      .eq("is_active", true)
      .ilike("sku", "KH-CBL-%")
      .order("is_featured", { ascending: false });

    if (error || !data) {
      return CABLE_PRODUCTS;
    }

    return (data as unknown as ProductRowWithJoins[]).map(mapProductRow);
  } catch {
    return CABLE_PRODUCTS;
  }
}

export const getActiveCableProducts = cache(fetchActiveCableProducts);

export function buildCableCategoriesFromProducts(products: HardwareProduct[]) {
  const counts = new Map<string, { name: string; count: number }>();
  for (const p of products) {
    const existing = counts.get(p.categorySlug);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(p.categorySlug, { name: p.category, count: 1 });
    }
  }
  if (counts.size === 0) return CABLE_CATEGORIES;

  return [
    { name: "All cables", slug: "all", count: products.length },
    ...Array.from(counts.entries()).map(([slug, info]) => ({
      name: info.name,
      slug,
      count: info.count,
    })),
  ];
}

async function fetchActiveProductBySlug(
  slug: string
): Promise<HardwareProduct | null> {
  if (!isSupabaseConfigured()) {
    return (
      getStaticProductBySlug(slug) ??
      CABLE_PRODUCTS.find((p) => p.slug === slug) ??
      null
    );
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_DETAIL_SELECT)
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error) {
      return (
        getStaticProductBySlug(slug) ??
        CABLE_PRODUCTS.find((p) => p.slug === slug) ??
        null
      );
    }

    if (!data) return null;

    return mapProductRow(data as unknown as ProductRowWithJoins);
  } catch {
    return null;
  }
}

export const getActiveProductBySlug = cache(fetchActiveProductBySlug);

async function fetchActiveRelatedProducts(
  currentProduct: HardwareProduct,
  limit = 4
): Promise<HardwareProduct[]> {
  const allProducts = await getActiveProducts();
  if (allProducts === HOT_SELLING_PRODUCTS) {
    return getStaticRelatedProducts(currentProduct, limit);
  }

  const sameCategory = allProducts.filter(
    (p) =>
      p.id !== currentProduct.id &&
      p.categorySlug === currentProduct.categorySlug
  );
  const others = allProducts.filter(
    (p) =>
      p.id !== currentProduct.id &&
      p.categorySlug !== currentProduct.categorySlug
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export const getActiveRelatedProducts = cache(fetchActiveRelatedProducts);

async function fetchStoreGstSettings(): Promise<StoreGstSettings> {
  if (!isSupabaseConfigured()) return DEFAULT_STORE_GST_SETTINGS;

  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from("store_settings")
      .select("gst_rate_percent, is_price_inclusive")
      .eq("id", "default")
      .maybeSingle();

    if (!data) return DEFAULT_STORE_GST_SETTINGS;

    return {
      ratePercent:
        data.gst_rate_percent !== undefined
          ? Number(data.gst_rate_percent)
          : DEFAULT_STORE_GST_SETTINGS.ratePercent,
      isPriceInclusive:
        data.is_price_inclusive ?? DEFAULT_STORE_GST_SETTINGS.isPriceInclusive,
    };
  } catch {
    return DEFAULT_STORE_GST_SETTINGS;
  }
}

export const getStoreGstSettings = cache(fetchStoreGstSettings);

export async function getStoreGstRate(): Promise<number> {
  const settings = await getStoreGstSettings();
  return settings.ratePercent;
}
