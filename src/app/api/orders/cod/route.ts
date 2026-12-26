import { NextResponse } from "next/server";
import type { CheckoutCustomerInput, OrderSummary } from "@/features/orders/types";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface CodOrderRequestBody {
  idempotencyKey?: string;
  paymentMethod?: "cod" | "upi_qr";
  utrReference?: string;
  customer?: Partial<CheckoutCustomerInput>;
  items?: Array<{ productId?: string; quantity?: number }>;
}

export async function POST(request: Request) {
  let body: CodOrderRequestBody;
  try {
    body = (await request.json()) as CodOrderRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const customer = {
    name: body.customer?.name?.trim() ?? "",
    mobile: body.customer?.mobile?.trim() ?? "",
    email: body.customer?.email?.trim() ?? "",
    address: body.customer?.address?.trim() ?? "",
  };
  if (!customer.name || !customer.mobile || !customer.email || !customer.address) {
    return NextResponse.json({ error: "All customer delivery fields are required." }, { status: 400 });
  }
  if (customer.mobile.replace(/\D/g, "").length < 10) {
    return NextResponse.json({ error: "Please provide a valid 10-digit mobile number." }, { status: 400 });
  }

  const idempotencyKey = body.idempotencyKey ?? "";
  const paymentMethod = body.paymentMethod ?? "cod";
  const utrReference = body.utrReference?.trim() ?? "";
  if (paymentMethod !== "cod" && paymentMethod !== "upi_qr") {
    return NextResponse.json({ error: "Select a valid payment method." }, { status: 400 });
  }
  if (paymentMethod === "upi_qr" && !/^[a-zA-Z0-9-]{6,32}$/.test(utrReference)) {
    return NextResponse.json({ error: "Enter a valid UTR or payment reference number (6–32 letters or numbers)." }, { status: 400 });
  }
  const items = Array.isArray(body.items) ? body.items : [];
  if (!/^[0-9a-f-]{36}$/i.test(idempotencyKey) || items.length === 0 || items.length > 50 || items.some((item) => !item.productId || !Number.isInteger(item.quantity) || (item.quantity ?? 0) < 1 || (item.quantity ?? 0) > 99)) {
    return NextResponse.json({ error: "Order details are invalid. Please review your cart." }, { status: 400 });
  }
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (items.some((item) => !uuidPattern.test(item.productId ?? ""))) {
    return NextResponse.json(
      { error: "One or more items in your cart are outdated or not found in our store catalog. Please remove them from your cart and re-add them from the store." },
      { status: 400 }
    );
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Order service is unavailable. Your cart has been preserved." }, { status: 503 });
  }

  try {
    const auth = await createSupabaseServerClient();
    const { data: { user } } = await auth.auth.getUser();
    const admin = createSupabaseAdminClient();
    const { data, error } = paymentMethod === "upi_qr"
      ? await admin.rpc("create_manual_upi_order", {
          p_idempotency_key: idempotencyKey,
          p_user_id: user?.id ?? null,
          p_customer: customer,
          p_items: items,
          p_utr_reference: utrReference,
        })
      : await admin.rpc("create_cod_order", {
          p_idempotency_key: idempotencyKey,
          p_user_id: user?.id ?? null,
          p_customer: customer,
          p_items: items,
        });
    if (error || !data) throw error ?? new Error("Order transaction returned no result.");
    return NextResponse.json({ order: data as unknown as OrderSummary, persisted: true });
  } catch (error) {
    console.error("Order transaction failed:", error);
    const pgError = error as { code?: string; message?: string } | null;
    if (pgError?.code === "P0001" && pgError.message) {
      if (pgError.message.includes("insufficient stock") || pgError.message.includes("unavailable")) {
        try {
          const admin = createSupabaseAdminClient();
          const requestedQty = new Map<string, number>();
          for (const item of items) {
            if (item.productId && item.quantity) {
              requestedQty.set(item.productId, (requestedQty.get(item.productId) ?? 0) + item.quantity);
            }
          }
          const ids = Array.from(requestedQty.keys());
          const { data: rows } = await admin
            .from("products")
            .select("id, name, is_active, inventory(stock_quantity)")
            .in("id", ids);

          const byId = new Map((rows ?? []).map((r) => [r.id, r]));
          const issues: string[] = [];
          for (const [id, qty] of requestedQty.entries()) {
            const row = byId.get(id);
            if (!row || !row.is_active) {
              issues.push(row ? `${row.name} is currently unavailable` : "An item in your cart is no longer available");
              continue;
            }
            const inv = Array.isArray(row.inventory) ? row.inventory[0] : row.inventory;
            const available = inv?.stock_quantity ?? 0;
            if (available <= 0) {
              issues.push(`${row.name} is out of stock`);
            } else if (available < qty) {
              issues.push(`${row.name} only has ${available} left in stock (requested ${qty})`);
            }
          }

          if (issues.length > 0) {
            return NextResponse.json(
              { error: `${issues.join(". ")}. Please update your cart and try again.` },
              { status: 409 }
            );
          }
        } catch {
          // Fall back to the generic stock error below.
        }
        return NextResponse.json(
          { error: "One or more items in your cart are unavailable or exceed available stock. Please update your cart and try again." },
          { status: 409 }
        );
      }
      if (pgError.message.includes("Invalid order")) {
        return NextResponse.json(
          { error: "Order details are invalid. Please review your cart and try again." },
          { status: 400 }
        );
      }
    }
    return NextResponse.json({ error: "We couldn’t save your order. Your cart is still available; please try again." }, { status: 500 });
  }
}
