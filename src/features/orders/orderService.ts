import { buildWhatsappBaseUrl } from "@/features/settings/siteSettings";
import { formatINR } from "@/lib/utils";
import type { OrderSummary } from "./types";

const LATEST_ORDER_STORAGE_KEY = "khodiyar_latest_order";
export const AUTO_WHATSAPP_ORDER_KEY = "khodiyar_auto_whatsapp_order_id";

export function buildOrderWhatsappUrl(
  order: OrderSummary,
  whatsappNumber: string
): string {
  const paymentLabel =
    order.paymentMethod === "upi_qr"
      ? `UPI QR (${order.status === "paid_upi_qr" ? "Admin verified" : `Verification pending · UTR ${order.utrReference ?? "not provided"}`})`
      : "Cash on Delivery";

  const text = [
    `*KHODIYAR Order*`,
    `ID: ${order.orderId}`,
    `Status: Pending`,
    "",
    `*Items*`,
    ...order.items.map(
      (item) => `• ${item.name} × ${item.quantity} — ${formatINR(item.lineTotal)}`
    ),
    "",
    `*Total (Incl. ${order.gstRatePercent}% GST): ${formatINR(order.finalPayableAmount)}*`,
    `Payment: ${paymentLabel}`,
    "",
    `*Customer*`,
    `${order.customer.name} · ${order.customer.mobile}`,
    order.customer.address,
  ].join("\n");

  return `${buildWhatsappBaseUrl(whatsappNumber)}?text=${encodeURIComponent(text)}`;
}

export function saveSessionOrder(order: OrderSummary): void {
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(
      LATEST_ORDER_STORAGE_KEY,
      JSON.stringify(order)
    );
  }
}

export function getLatestSessionOrder(): OrderSummary | null {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(LATEST_ORDER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as OrderSummary;
  } catch {
    return null;
  }
}
