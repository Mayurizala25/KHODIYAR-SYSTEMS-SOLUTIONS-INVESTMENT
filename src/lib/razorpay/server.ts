import crypto from "node:crypto";
import { getGstBreakdown } from "@/config/pricing";
import { getStoreGstSettings } from "@/features/hardware/queries";
import type { UpiPaymentStatus } from "@/features/orders/types";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export interface ServerOrderItemInput {
  productId: string;
  quantity: number;
}

export interface ServerQrSession {
  idempotencyKey: string;
  orderId: string;
  qrCodeId: string;
  imageUrl: string;
  amountPaise: number;
  finalPayableAmount: number;
  baseAmount: number;
  gstAmount: number;
  gstRatePercent: number;
  status: UpiPaymentStatus;
  razorpayPaymentId?: string;
  expiresAtUnix: number;
  failureReason?: string;
}

interface RazorpayQrApiResponse {
  id: string;
  image_url: string;
  status: string;
  close_by?: number;
  close_reason?: string | null;
  payments_amount_received?: number;
  error?: { description?: string };
}

interface RazorpayQrPaymentsResponse {
  items?: Array<{
    id: string;
    status: string;
    amount: number;
    error_description?: string;
  }>;
}

const RAZORPAY_API_BASE = "https://api.razorpay.com/v1";
const QR_TTL_SECONDS = 10 * 60; // 10 minutes

// Server-side in-memory stores to prevent duplicate orders and double payments.
// Replace with Supabase tables in the backend integration phase.
const sessionByIdempotency = new Map<string, ServerQrSession>();
const idempotencyByQrId = new Map<string, string>();

export function getRazorpayCredentials(): {
  keyId: string;
  keySecret: string;
} | null {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) return null;
  return { keyId, keySecret };
}

export function getRazorpayConfigStatus(): {
  configured: boolean;
  mode: "test" | "live" | "unconfigured";
  webhookConfigured: boolean;
} {
  const creds = getRazorpayCredentials();
  const webhookConfigured = Boolean(process.env.RAZORPAY_WEBHOOK_SECRET?.trim());
  if (!creds) {
    return {
      configured: false,
      mode: "unconfigured",
      webhookConfigured,
    };
  }
  return {
    configured: true,
    mode: creds.keyId.startsWith("rzp_test_") ? "test" : "live",
    webhookConfigured,
  };
}

function getAuthHeader(keyId: string, keySecret: string): string {
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
}

export async function computeAuthoritativeOrderTotals(
  items: ServerOrderItemInput[]
) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Order must contain at least one valid product.");
  }
  if (items.length > 50) {
    throw new Error("Order must contain no more than 50 distinct line items.");
  }

  const quantities = new Map<string, number>();
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  for (const item of items) {
    if (!uuidPattern.test(item.productId)) {
      throw new Error("Order contains an invalid product ID.");
    }
    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      throw new Error("Each product quantity must be between 1 and 99.");
    }
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + qty);
  }

  const admin = createSupabaseAdminClient();
  const { data: rows, error } = await admin
    .from("products")
    .select("id, name, price, is_active, inventory(stock_quantity)")
    .in("id", Array.from(quantities.keys()));
  if (error) throw new Error("Could not verify the order catalog.");

  let subtotal = 0;
  for (const [productId, qty] of quantities) {
    const row = (rows ?? []).find((product) => product.id === productId);
    if (!row || !row.is_active) {
      throw new Error("One or more products are unavailable.");
    }
    const inventory = Array.isArray(row.inventory) ? row.inventory[0] : row.inventory;
    const stock = Number(inventory?.stock_quantity ?? 0);
    if (stock < qty) {
      throw new Error(`${row.name} only has ${stock} left in stock.`);
    }
    subtotal += Number(row.price) * qty;
  }

  const gstSettings = await getStoreGstSettings();
  const gst = getGstBreakdown(
    subtotal,
    gstSettings.ratePercent,
    gstSettings.isPriceInclusive
  );
  return {
    ...gst,
    amountPaise: Math.round(gst.finalPrice * 100),
  };
}

function generateServerOrderId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `KHD-${y}${m}${d}-${suffix}`;
}

export async function createDynamicRazorpayQr(params: {
  idempotencyKey: string;
  customerName: string;
  customerMobile: string;
  items: ServerOrderItemInput[];
}): Promise<ServerQrSession> {
  const existing = sessionByIdempotency.get(params.idempotencyKey);
  if (existing) {
    if (
      existing.status === "pending" &&
      Math.floor(Date.now() / 1000) < existing.expiresAtUnix
    ) {
      return existing;
    }
    if (existing.status === "successful") {
      return existing;
    }
  }

  const creds = getRazorpayCredentials();
  if (!creds) {
    throw new RazorpayConfigError(
      "Razorpay API credentials are not configured on the server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local to enable live UPI QR payments."
    );
  }

  const totals = await computeAuthoritativeOrderTotals(params.items);
  const orderId = generateServerOrderId();
  const expiresAtUnix = Math.floor(Date.now() / 1000) + QR_TTL_SECONDS;

  const response = await fetch(`${RAZORPAY_API_BASE}/payments/qr_codes`, {
    method: "POST",
    headers: {
      Authorization: getAuthHeader(creds.keyId, creds.keySecret),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      type: "upi_qr",
      name: `KHODIYAR ${orderId}`,
      usage: "single_use",
      fixed_amount: true,
      payment_amount: totals.amountPaise,
      description: `KHODIYAR Order ${orderId} (Incl. ${totals.ratePercent}% GST)`,
      close_by: expiresAtUnix,
      notes: {
        order_id: orderId,
        idempotency_key: params.idempotencyKey,
        customer_name: params.customerName,
        customer_mobile: params.customerMobile,
      },
    }),
    cache: "no-store",
  });

  const data = (await response.json()) as RazorpayQrApiResponse;
  if (!response.ok || !data.id || !data.image_url) {
    throw new Error(
      data.error?.description ||
        "Unable to generate Razorpay UPI QR code. Ensure UPI QR Codes are activated on your Razorpay account."
    );
  }

  const session: ServerQrSession = {
    idempotencyKey: params.idempotencyKey,
    orderId,
    qrCodeId: data.id,
    imageUrl: data.image_url,
    amountPaise: totals.amountPaise,
    finalPayableAmount: totals.finalPrice,
    baseAmount: totals.basePrice,
    gstAmount: totals.gstAmount,
    gstRatePercent: totals.ratePercent,
    status: "pending",
    expiresAtUnix: data.close_by ?? expiresAtUnix,
  };

  sessionByIdempotency.set(params.idempotencyKey, session);
  idempotencyByQrId.set(data.id, params.idempotencyKey);

  return session;
}

export async function verifyRazorpayQrStatus(
  qrCodeId: string
): Promise<ServerQrSession> {
  const idempotencyKey = idempotencyByQrId.get(qrCodeId);
  if (!idempotencyKey) {
    throw new Error("Payment session not found for this QR code.");
  }

  const session = sessionByIdempotency.get(idempotencyKey);
  if (!session) {
    throw new Error("Payment session expired or unavailable.");
  }

  // Already verified via webhook or earlier poll
  if (session.status === "successful") {
    return session;
  }

  const creds = getRazorpayCredentials();
  if (!creds) {
    throw new RazorpayConfigError(
      "Razorpay API credentials are not configured on the server."
    );
  }

  const authHeader = getAuthHeader(creds.keyId, creds.keySecret);

  const [qrRes, paymentsRes] = await Promise.all([
    fetch(`${RAZORPAY_API_BASE}/payments/qr_codes/${encodeURIComponent(qrCodeId)}`, {
      headers: { Authorization: authHeader },
      cache: "no-store",
    }),
    fetch(
      `${RAZORPAY_API_BASE}/payments/qr_codes/${encodeURIComponent(qrCodeId)}/payments`,
      {
        headers: { Authorization: authHeader },
        cache: "no-store",
      }
    ),
  ]);

  if (!qrRes.ok) {
    throw new Error("Failed to verify QR status with Razorpay.");
  }

  const qrData = (await qrRes.json()) as RazorpayQrApiResponse;
  const paymentsData = paymentsRes.ok
    ? ((await paymentsRes.json()) as RazorpayQrPaymentsResponse)
    : { items: [] };

  const capturedPayment = paymentsData.items?.find(
    (p) => p.status === "captured" && p.amount >= session.amountPaise
  );

  if (
    capturedPayment ||
    ((qrData.payments_amount_received ?? 0) >= session.amountPaise &&
      qrData.close_reason === "paid")
  ) {
    session.status = "successful";
    session.razorpayPaymentId = capturedPayment?.id;
    sessionByIdempotency.set(idempotencyKey, session);
    return session;
  }

  const failedPayment = paymentsData.items?.find((p) => p.status === "failed");
  if (failedPayment) {
    session.status = "failed";
    session.failureReason =
      failedPayment.error_description || "UPI payment failed.";
    sessionByIdempotency.set(idempotencyKey, session);
    return session;
  }

  if (qrData.status === "closed") {
    if (qrData.close_reason === "expired") {
      session.status = "expired";
      session.failureReason = "QR code expired before payment was completed.";
    } else {
      session.status = "cancelled";
      session.failureReason = "QR payment was cancelled.";
    }
    sessionByIdempotency.set(idempotencyKey, session);
    return session;
  }

  if (Math.floor(Date.now() / 1000) >= session.expiresAtUnix) {
    session.status = "expired";
    session.failureReason = "QR code expired. Please generate a new QR.";
    sessionByIdempotency.set(idempotencyKey, session);
  }

  return session;
}

export async function closeRazorpayQr(qrCodeId: string): Promise<void> {
  const idempotencyKey = idempotencyByQrId.get(qrCodeId);
  const session = idempotencyKey
    ? sessionByIdempotency.get(idempotencyKey)
    : undefined;
  if (!session || session.status === "successful") return;

  const creds = getRazorpayCredentials();
  if (creds) {
    await fetch(
      `${RAZORPAY_API_BASE}/payments/qr_codes/${encodeURIComponent(qrCodeId)}/close`,
      {
        method: "POST",
        headers: { Authorization: getAuthHeader(creds.keyId, creds.keySecret) },
        cache: "no-store",
      }
    ).catch(() => undefined);
  }

  session.status = "cancelled";
  session.failureReason = "Payment cancelled by customer.";
  if (idempotencyKey) {
    sessionByIdempotency.set(idempotencyKey, session);
  }
}

export function verifyWebhookSignature(
  rawBody: string,
  signature: string | null
): boolean {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret || !signature) return false;

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signature, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function applyWebhookEvent(payload: {
  event?: string;
  payload?: {
    qr_code?: { entity?: { id?: string; close_reason?: string | null } };
    payment?: {
      entity?: {
        id?: string;
        amount?: number;
        status?: string;
        error_description?: string;
        notes?: { idempotency_key?: string };
      };
    };
  };
}): void {
  const qrId = payload.payload?.qr_code?.entity?.id;
  const paymentEntity = payload.payload?.payment?.entity;
  const idempotencyKey =
    (qrId ? idempotencyByQrId.get(qrId) : undefined) ||
    paymentEntity?.notes?.idempotency_key;

  if (!idempotencyKey) return;
  const session = sessionByIdempotency.get(idempotencyKey);
  if (!session) return;

  if (
    payload.event === "qr_code.credited" ||
    payload.event === "payment.captured"
  ) {
    if (
      !paymentEntity?.amount ||
      paymentEntity.amount >= session.amountPaise
    ) {
      session.status = "successful";
      if (paymentEntity?.id) {
        session.razorpayPaymentId = paymentEntity.id;
      }
      sessionByIdempotency.set(idempotencyKey, session);
    }
  } else if (payload.event === "payment.failed") {
    if (session.status !== "successful") {
      session.status = "failed";
      session.failureReason =
        paymentEntity?.error_description || "UPI payment failed.";
      sessionByIdempotency.set(idempotencyKey, session);
    }
  } else if (payload.event === "qr_code.closed") {
    if (session.status === "pending") {
      const reason = payload.payload?.qr_code?.entity?.close_reason;
      session.status = reason === "expired" ? "expired" : "cancelled";
      sessionByIdempotency.set(idempotencyKey, session);
    }
  }
}

export class RazorpayConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RazorpayConfigError";
  }
}
