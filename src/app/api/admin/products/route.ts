import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/supabase/database.types";
import { parseInventoryValue } from "@/features/hardware/inventoryValidation";

export async function GET() {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("products")
      .select(
        "*, categories(id, name, slug), inventory(id, stock_quantity, low_stock_threshold, stock_status)"
      )
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ products: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load products." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = (await request.json()) as {
      sku?: string;
      name?: string;
      slug?: string;
      category_id?: string;
      brand?: string;
      price?: number;
      mrp?: number;
      discount_percent?: number;
      image?: string;
      short_specs?: string;
      description?: string;
      warranty?: string;
      specifications?: unknown;
      is_featured?: boolean;
      is_active?: boolean;
      stock_quantity?: number;
      low_stock_threshold?: number;
    };

    const name = body.name?.trim() ?? "";
    const autoSkuPrefix = name
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 10) || "PROD";
    const sku =
      body.sku?.trim().toUpperCase() ||
      `KH-${autoSkuPrefix}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const slug =
      (body.slug?.trim() || name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || sku.toLowerCase();

    if (!name || !body.category_id || !body.brand?.trim()) {
      return NextResponse.json(
        { error: "Name, Category, and Brand are required." },
        { status: 400 }
      );
    }

    const stockQty = parseInventoryValue(body.stock_quantity ?? 0);
    const lowThreshold = parseInventoryValue(body.low_stock_threshold ?? 5);
    if (stockQty === null || lowThreshold === null) {
      return NextResponse.json(
        { error: "Stock quantity and low-stock threshold must be whole numbers between 0 and 2,147,483,647." },
        { status: 400 }
      );
    }

    const price = Number(body.price ?? 0);
    const hasMrp =
      body.mrp !== undefined &&
      body.mrp !== null &&
      String(body.mrp).trim() !== "";
    const mrp = hasMrp ? Number(body.mrp) : price;
    if (!Number.isFinite(price) || !Number.isFinite(mrp) || price < 0 || mrp < 0) {
      return NextResponse.json(
        { error: "Price and MRP must be valid non-negative numbers." },
        { status: 400 }
      );
    }
    if (mrp > 0 && mrp < price) {
      return NextResponse.json(
        { error: "MRP cannot be lower than the selling price." },
        { status: 400 }
      );
    }

    const computedDiscount =
      body.discount_percent !== undefined
        ? Math.min(100, Math.max(0, Math.round(Number(body.discount_percent))))
        : mrp > price && mrp > 0
          ? Math.round(((mrp - price) / mrp) * 100)
          : 0;

    const cleanSpecs = Array.isArray(body.specifications)
      ? body.specifications
          .filter(
            (s): s is { label: string; value: string } =>
              Boolean(s && typeof s === "object" && "label" in s && "value" in s)
          )
          .map((s) => ({
            label: String(s.label).trim(),
            value: String(s.value).trim(),
          }))
          .filter((s) => s.label && s.value)
      : [];

    const admin = createSupabaseAdminClient();
    const { data: created, error: prodError } = await admin
      .from("products")
      .insert({
        sku,
        name,
        slug,
        category_id: body.category_id,
        brand: body.brand.trim(),
        price,
        mrp,
        discount_percent: computedDiscount,
        image: body.image?.trim() || "/images/products/processor.jpg",
        short_specs: body.short_specs?.trim() || null,
        description: body.description?.trim() || name,
        warranty: body.warranty?.trim() || "1 Year Brand Warranty",
        specifications: cleanSpecs as unknown as Json,
        is_featured: Boolean(body.is_featured),
        is_active: body.is_active ?? true,
      })
      .select("id")
      .single();

    if (prodError || !created) {
      return NextResponse.json(
        { error: prodError?.message || "Could not create product." },
        { status: 400 }
      );
    }

    const { error: invError } = await admin.from("inventory").upsert(
      {
        product_id: created.id,
        stock_quantity: stockQty,
        low_stock_threshold: lowThreshold,
      },
      { onConflict: "product_id" }
    );

    if (invError) {
      return NextResponse.json({ error: invError.message }, { status: 400 });
    }

    const { data: fullProduct, error: fetchError } = await admin
      .from("products")
      .select(
        "*, categories(id, name, slug), inventory(id, stock_quantity, low_stock_threshold, stock_status)"
      )
      .eq("id", created.id)
      .single();

    if (fetchError || !fullProduct) {
      return NextResponse.json(
        { error: fetchError?.message || "Product created but could not be reloaded." },
        { status: 500 }
      );
    }

    revalidatePath("/", "layout");

    return NextResponse.json({ product: fullProduct }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create product." },
      { status: 500 }
    );
  }
}
