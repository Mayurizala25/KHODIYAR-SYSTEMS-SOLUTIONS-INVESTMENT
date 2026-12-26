import { NextResponse } from "next/server";
import {
  RazorpayConfigError,
  closeRazorpayQr,
  createDynamicRazorpayQr,
  getRazorpayConfigStatus,
  verifyRazorpayQrStatus,
  type ServerOrderItemInput,
} from "@/lib/razorpay/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      idempotencyKey?: string;
      customer?: { name?: string; mobile?: string };
      items?: ServerOrderItemInput[];
    };

    const idempotencyKey = body.idempotencyKey?.trim();
    const customerName = body.customer?.name?.trim();
    const customerMobile = body.customer?.mobile?.trim();

    if (!idempotencyKey || !customerName || !customerMobile || !body.items) {
      return NextResponse.json(
        { error: "Missing required order or idempotency parameters." },
        { status: 400 }
      );
    }

    const session = await createDynamicRazorpayQr({
      idempotencyKey,
      customerName,
      customerMobile,
      items: body.items,
    });

    return NextResponse.json({
      orderId: session.orderId,
      qrCodeId: session.qrCodeId,
      imageUrl: session.imageUrl,
      status: session.status,
      finalPayableAmount: session.finalPayableAmount,
      expiresAtUnix: session.expiresAtUnix,
    });
  } catch (error) {
    if (error instanceof RazorpayConfigError) {
      return NextResponse.json(
        { code: "RAZORPAY_NOT_CONFIGURED", error: error.message },
        { status: 503 }
      );
    }
    const message =
      error instanceof Error ? error.message : "Failed to create UPI QR.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    if (searchParams.get("check") === "config") {
      return NextResponse.json(getRazorpayConfigStatus());
    }

    const qrCodeId = searchParams.get("qrCodeId")?.trim();

    if (!qrCodeId) {
      return NextResponse.json(
        { error: "qrCodeId query parameter is required." },
        { status: 400 }
      );
    }

    const session = await verifyRazorpayQrStatus(qrCodeId);
    return NextResponse.json({
      orderId: session.orderId,
      qrCodeId: session.qrCodeId,
      status: session.status,
      razorpayPaymentId: session.razorpayPaymentId,
      failureReason: session.failureReason,
      finalPayableAmount: session.finalPayableAmount,
    });
  } catch (error) {
    if (error instanceof RazorpayConfigError) {
      return NextResponse.json(
        { code: "RAZORPAY_NOT_CONFIGURED", error: error.message },
        { status: 503 }
      );
    }
    const message =
      error instanceof Error ? error.message : "Failed to verify payment.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const qrCodeId = searchParams.get("qrCodeId")?.trim();
    if (!qrCodeId) {
      return NextResponse.json(
        { error: "qrCodeId query parameter is required." },
        { status: 400 }
      );
    }
    await closeRazorpayQr(qrCodeId);
    return NextResponse.json({ status: "cancelled" });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to cancel QR session.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
