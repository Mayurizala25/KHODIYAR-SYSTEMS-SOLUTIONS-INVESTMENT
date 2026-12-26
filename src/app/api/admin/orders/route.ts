import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { OrderStatus, PaymentMethod } from "@/lib/supabase/database.types";

const VALID_STATUSES = new Set<OrderStatus>([
  "confirmed_cod",
  "payment_verification_pending",
  "paid_upi_qr",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
]);

const VALID_PAYMENTS = new Set<PaymentMethod>(["cod", "upi_qr"]);

export async function GET(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") ?? "").trim().replace(/[,%()]/g, " ");
    const status = (searchParams.get("status") ?? "all").trim();
    const payment = (searchParams.get("payment") ?? "all").trim();
    const page = Math.max(1, Math.floor(Number(searchParams.get("page") ?? 1)) || 1);
    const pageSize = Math.min(
      50,
      Math.max(5, Math.floor(Number(searchParams.get("limit") ?? 15)) || 15)
    );

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const admin = createSupabaseAdminClient();
    let query = admin
      .from("orders")
      .select("*, order_items(id, product_name, product_sku, quantity, line_total)", {
        count: "exact",
      })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (status !== "all" && VALID_STATUSES.has(status as OrderStatus)) {
      query = query.eq("status", status as OrderStatus);
    }

    if (payment !== "all" && VALID_PAYMENTS.has(payment as PaymentMethod)) {
      query = query.eq("payment_method", payment as PaymentMethod);
    }

    if (q) {
      query = query.or(
        `order_number.ilike.%${q}%,customer_name.ilike.%${q}%,customer_mobile.ilike.%${q}%,customer_email.ilike.%${q}%`
      );
    }

    const { data, count, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      orders: data ?? [],
      totalCount: count ?? 0,
      page,
      pageSize,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load orders." },
      { status: 500 }
    );
  }
}
