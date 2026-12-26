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
