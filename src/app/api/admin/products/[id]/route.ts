import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Database, Json } from "@/lib/supabase/database.types";
import { parseInventoryValue } from "@/features/hardware/inventoryValidation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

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
      short_specs?: string | null;
      description?: string;
      warranty?: string;
      specifications?: unknown;
      is_featured?: boolean;
      is_active?: boolean;
      stock_quantity?: number;
      low_stock_threshold?: number;
    };

    const parsedStockQuantity =
      body.stock_quantity === undefined
        ? undefined
        : parseInventoryValue(body.stock_quantity);
    const parsedLowStockThreshold =
      body.low_stock_threshold === undefined
        ? undefined
        : parseInventoryValue(body.low_stock_threshold);
    if (parsedStockQuantity === null) {
      return NextResponse.json(
        { error: "Stock quantity must be a whole number between 0 and 2,147,483,647." },
        { status: 400 }
      );
    }
    if (parsedLowStockThreshold === null) {
      return NextResponse.json(
        { error: "Low-stock threshold must be a whole number between 0 and 2,147,483,647." },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();

    const updateFields: Database["public"]["Tables"]["products"]["Update"] = {};
    if (body.sku !== undefined) {
      const sku = body.sku.trim().toUpperCase();
      if (!sku) return NextResponse.json({ error: "SKU cannot be empty." }, { status: 400 });
      updateFields.sku = sku;
    }
    if (body.name !== undefined) {
      const name = body.name.trim();
      if (!name) return NextResponse.json({ error: "Product name cannot be empty." }, { status: 400 });
      updateFields.name = name;
    }
    if (body.slug !== undefined && body.slug.trim()) {
      updateFields.slug = body.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    }
    if (body.category_id !== undefined) {
      if (!body.category_id) {
        return NextResponse.json({ error: "Category is required." }, { status: 400 });
      }
      updateFields.category_id = body.category_id;
    }
    if (body.brand !== undefined) {
      const brand = body.brand.trim();
      if (!brand) return NextResponse.json({ error: "Brand cannot be empty." }, { status: 400 });
      updateFields.brand = brand;
    }
    if (body.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isFinite(price) || price < 0) {
        return NextResponse.json({ error: "Price must be a valid non-negative number." }, { status: 400 });
      }
      updateFields.price = price;
    }
    if (body.mrp !== undefined) {
      const mrp = Number(body.mrp);
      if (!Number.isFinite(mrp) || mrp < 0) {
        return NextResponse.json({ error: "MRP must be a valid non-negative number." }, { status: 400 });
      }
      updateFields.mrp = mrp;
    }
    if (
      updateFields.price !== undefined &&
      updateFields.mrp !== undefined &&
      updateFields.mrp > 0 &&
      updateFields.mrp < updateFields.price
    ) {
      return NextResponse.json(
        { error: "MRP cannot be lower than the selling price." },
        { status: 400 }
      );
    }
    if (body.discount_percent !== undefined) {
      updateFields.discount_percent = Math.min(
        100,
        Math.max(0, Math.round(Number(body.discount_percent)))
      );
    }
    if (body.image !== undefined) {
      updateFields.image = body.image.trim();
    }
    if (body.short_specs !== undefined) {
      updateFields.short_specs = body.short_specs?.trim() || null;
    }
    if (body.description !== undefined) {
      updateFields.description = body.description.trim();
    }
    if (body.warranty !== undefined) {
      updateFields.warranty = body.warranty.trim() || "1 Year Brand Warranty";
    }
    if (body.specifications !== undefined) {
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
      updateFields.specifications = cleanSpecs as unknown as Json;
    }
    if (body.is_featured !== undefined) updateFields.is_featured = Boolean(body.is_featured);
    if (body.is_active !== undefined) updateFields.is_active = Boolean(body.is_active);

    if (Object.keys(updateFields).length > 0) {
      const { error: prodError } = await admin
        .from("products")
        .update(updateFields)
        .eq("id", id);

      if (prodError) {
        return NextResponse.json({ error: prodError.message }, { status: 400 });
      }
    }

    if (
      body.stock_quantity !== undefined ||
      body.low_stock_threshold !== undefined
    ) {
      const invUpdate: {
        product_id: string;
        stock_quantity?: number;
        low_stock_threshold?: number;
      } = { product_id: id };

      if (body.stock_quantity !== undefined) {
        invUpdate.stock_quantity = parsedStockQuantity!;
      }
      if (body.low_stock_threshold !== undefined) {
        invUpdate.low_stock_threshold = parsedLowStockThreshold!;
      }

      const { error: invError } = await admin
        .from("inventory")
        .upsert(invUpdate, { onConflict: "product_id" });

      if (invError) {
        return NextResponse.json({ error: invError.message }, { status: 400 });
      }
    }

    const { data: updated, error: fetchError } = await admin
      .from("products")
      .select(
        "*, categories(id, name, slug), inventory(id, stock_quantity, low_stock_threshold, stock_status)"
      )
      .eq("id", id)
      .maybeSingle();

    if (fetchError || !updated) {
      return NextResponse.json(
        { error: fetchError?.message || "Product not found." },
        { status: fetchError ? 400 : 404 }
      );
    }

    revalidatePath("/", "layout");

    return NextResponse.json({ product: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Update failed." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  try {
    const admin = createSupabaseAdminClient();
    const { error } = await admin.from("products").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePath("/", "layout");

    return NextResponse.json({ deleted: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Delete failed." },
      { status: 500 }
    );
  }
}
