import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { OrderStatus } from "@/lib/supabase/database.types";

const VALID_STATUSES = new Set<OrderStatus>([
  "confirmed_cod",
  "payment_verification_pending",
  "paid_upi_qr",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
]);

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  try {
    const body = (await request.json()) as { status?: OrderStatus };
    if (!body.status || !VALID_STATUSES.has(body.status)) {
      return NextResponse.json(
        { error: "Invalid order status." },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.rpc("admin_update_order_status", {
      p_order_id: id,
      p_new_status: body.status,
    });

    if (error || !data || typeof data !== "object") {
      const status = error?.message?.includes("Order not found") ? 404 : 400;
      return NextResponse.json(
        { error: error?.message || "Failed to update order." },
        { status }
      );
    }

    const result = data as {
      order?: Record<string, unknown>;
      stockAction?: "restored" | "deducted" | "none";
    };

    revalidatePath("/", "layout");

    return NextResponse.json({
      order: result.order,
      stockAction: result.stockAction ?? "none",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update order." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  if (!id || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
  }

  try {
    const admin = createSupabaseAdminClient();
    const { data: existing, error: findError } = await admin
      .from("orders")
      .select("id, order_number")
      .eq("id", id)
      .maybeSingle();

    if (findError) {
      return NextResponse.json({ error: findError.message }, { status: 500 });
    }
    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const { error: itemsError } = await admin
      .from("order_items")
      .delete()
      .eq("order_id", id);

    if (itemsError) {
      return NextResponse.json({ error: itemsError.message }, { status: 400 });
    }

    const { error: orderError } = await admin
      .from("orders")
      .delete()
      .eq("id", id);

    if (orderError) {
      return NextResponse.json({ error: orderError.message }, { status: 400 });
    }

    revalidatePath("/", "layout");

    return NextResponse.json({
      deleted: true,
      orderNumber: existing.order_number,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete order." },
      { status: 500 }
    );
  }
}
