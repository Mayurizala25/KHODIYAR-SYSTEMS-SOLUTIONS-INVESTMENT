import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/database.types";

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = (await request.json()) as {
      name?: string;
      slug?: string;
      image?: string;
      is_active?: boolean;
      sort_order?: number;
    };

    const name = body.name?.trim() ?? "";
    const slug = (body.slug?.trim() || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (!name || !slug) {
      return NextResponse.json(
        { error: "Category name is required." },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("categories")
      .insert({
        name,
        slug,
        image: body.image?.trim() || "/images/products/processor.jpg",
        is_active: body.is_active ?? true,
        sort_order: Number(body.sort_order ?? 10),
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePath("/", "layout");

    return NextResponse.json({ category: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create category." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const body = (await request.json()) as {
      id?: string;
      name?: string;
      slug?: string;
      image?: string;
      is_active?: boolean;
      sort_order?: number;
    };

    if (!body.id) {
      return NextResponse.json({ error: "Category ID is required." }, { status: 400 });
    }

    const updates: Database["public"]["Tables"]["categories"]["Update"] = {};
    if (body.name !== undefined) {
      const name = body.name.trim();
      if (!name) {
        return NextResponse.json({ error: "Category name cannot be empty." }, { status: 400 });
      }
      updates.name = name;
    }
    if (body.slug !== undefined && body.slug.trim()) {
      const slug = body.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      if (!slug) {
        return NextResponse.json({ error: "Category slug is invalid." }, { status: 400 });
      }
      updates.slug = slug;
    }
    if (body.image !== undefined) {
      updates.image = body.image.trim() || "/images/products/processor.jpg";
    }
    if (body.is_active !== undefined) updates.is_active = Boolean(body.is_active);
    if (body.sort_order !== undefined) {
      const sortOrder = Number(body.sort_order);
      updates.sort_order = Number.isFinite(sortOrder) ? Math.floor(sortOrder) : 0;
    }

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("categories")
      .update(updates)
      .eq("id", body.id)
      .select("*")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (!data) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    revalidatePath("/", "layout");

    return NextResponse.json({ category: data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update category." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    let id = searchParams.get("id")?.trim() ?? "";

    if (!id) {
      const body = (await request.json().catch(() => ({}))) as {
        id?: string;
      };
      id = body.id?.trim() ?? "";
    }

    if (!id) {
      return NextResponse.json({ error: "Category ID is required." }, { status: 400 });
    }
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidPattern.test(id)) {
      return NextResponse.json({ error: "Category ID is invalid." }, { status: 400 });
    }
    const admin = createSupabaseAdminClient();
    const { error: unassignError, count: unassignedCount } = await admin
      .from("products")
      .update({ category_id: null }, { count: "exact" })
      .eq("category_id", id);
    if (unassignError) {
      return NextResponse.json(
        { error: `Could not unassign products: ${unassignError.message}` },
        { status: 500 }
      );
    }

    const { data, error } = await admin
      .from("categories")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) {
      if (error.code === "23503") {
        return NextResponse.json(
          { error: "This category could not be removed safely. No product changes were retained." },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (!data) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    revalidatePath("/", "layout");
    return NextResponse.json({
      deleted: true,
      id: id,
      unassignedProductCount: unassignedCount ?? 0,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete category." },
      { status: 500 }
    );
  }
}
