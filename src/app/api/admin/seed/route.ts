import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  HARDWARE_CATEGORIES,
  HOT_SELLING_PRODUCTS,
} from "@/features/hardware/data";
import { CABLE_CATEGORIES, CABLE_PRODUCTS } from "@/features/cables/data";
import { requireAdminApi } from "@/lib/auth/admin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/supabase/database.types";

export async function POST() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const admin = createSupabaseAdminClient();

    const hardwareCategoryRows = HARDWARE_CATEGORIES.map((cat, idx) => ({
      name: cat.name,
      slug: cat.slug,
      image: cat.image,
      is_active: true,
      sort_order: idx + 1,
    }));

    const cableImageBySlug = new Map<string, string>();
    for (const prod of CABLE_PRODUCTS) {
      if (!cableImageBySlug.has(prod.categorySlug)) {
        cableImageBySlug.set(prod.categorySlug, prod.image);
      }
    }

    const cableCategoryRows = CABLE_CATEGORIES.filter((c) => c.slug !== "all").map(
      (cat, idx) => ({
        name: cat.name,
        slug: cat.slug,
        image: cableImageBySlug.get(cat.slug) ?? "/images/cables/usb-c.svg",
        is_active: true,
        sort_order: HARDWARE_CATEGORIES.length + idx + 1,
      })
    );

    const allCategoryRows = [...hardwareCategoryRows, ...cableCategoryRows];

    const { data: upsertedCats, error: catError } = await admin
      .from("categories")
      .upsert(allCategoryRows, { onConflict: "slug" })
      .select("id, slug");

    if (catError || !upsertedCats) {
      return NextResponse.json(
        { error: catError?.message || "Failed to seed categories." },
        { status: 500 }
      );
    }

    const catMap = new Map(upsertedCats.map((c) => [c.slug, c.id]));
    const allProducts = [...HOT_SELLING_PRODUCTS, ...CABLE_PRODUCTS];

    let seededProducts = 0;
    for (const product of allProducts) {
      const categoryId = catMap.get(product.categorySlug);
      if (!categoryId) continue;

      const { data: upsertedProduct, error: prodError } = await admin
        .from("products")
        .upsert(
          {
            sku: product.sku,
            name: product.name,
            slug: product.slug,
            category_id: categoryId,
            brand: product.brand,
            price: product.price,
            mrp: product.mrp,
            discount_percent: product.discountPercent,
            image: product.image,
            short_specs: product.shortSpecs ?? null,
            description: product.description,
            warranty: product.warranty,
            specifications: product.specifications as unknown as Json,
            is_featured: product.isFeatured,
            is_active: true,
          },
          { onConflict: "sku" }
        )
        .select("id")
        .single();

      if (!prodError && upsertedProduct) {
        await admin.from("inventory").upsert(
          {
            product_id: upsertedProduct.id,
            stock_quantity: product.stock,
            low_stock_threshold: 5,
          },
          { onConflict: "product_id" }
        );
        seededProducts++;
      }
    }

    revalidatePath("/", "layout");

    return NextResponse.json({
      categoriesSeeded: upsertedCats.length,
      productsSeeded: seededProducts,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Seed failed." },
      { status: 500 }
    );
  }
}
