import type { HardwareProduct } from "./types";

/**
 * Matches a product against a search query using case-insensitive partial-word
 * matching across name, brand, SKU, description, shortSpecs, and category.
 * Every space-separated token must match at least one field.
 */
export function matchesProductSearch(
  product: Pick<
    HardwareProduct,
    "name" | "brand" | "sku" | "description" | "shortSpecs" | "category"
  >,
  rawQuery: string
): boolean {
  const tokens = rawQuery
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return true;

  const haystack = [
    product.name,
    product.brand,
    product.sku,
    product.description,
    product.shortSpecs ?? "",
    product.category,
  ]
    .join(" ")
    .toLowerCase();

  return tokens.every((token) => haystack.includes(token));
}

export function scoreProductSearch(
  product: Pick<
    HardwareProduct,
    "name" | "brand" | "sku" | "description" | "shortSpecs" | "category" | "isFeatured"
  >,
  rawQuery: string
): number {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return product.isFeatured ? 1 : 0;

  const name = product.name.toLowerCase();
  const sku = product.sku.toLowerCase();
  const brand = product.brand.toLowerCase();

  let score = 0;
  if (sku === q || name === q) score += 100;
  if (name.startsWith(q)) score += 60;
  else if (name.includes(q)) score += 40;
  if (sku.includes(q)) score += 35;
  if (brand.includes(q)) score += 25;
  if ((product.shortSpecs ?? "").toLowerCase().includes(q)) score += 15;
  if (product.description.toLowerCase().includes(q)) score += 10;
  if (product.isFeatured) score += 5;
  return score;
}
