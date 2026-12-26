import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

interface RouteContext {
  params: Promise<{ orderNumber: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { orderNumber } = await context.params;
  if (!/^KHD-\d{8}-[A-F0-9]{10}$/i.test(orderNumber)) {
    return NextResponse.json(
      { error: "Order was not found." },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("orders")
      .select("status, updated_at")
      .eq("order_number", orderNumber)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Unable to load order status." },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      );
    }
    if (!data) {
      return NextResponse.json(
        { error: "Order was not found." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { status: data.status, updatedAt: data.updated_at },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to load order status." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
