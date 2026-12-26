"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  MapPin,
  PackageCheck,
  QrCode,
} from "lucide-react";
import {
  AUTO_WHATSAPP_ORDER_KEY,
  buildOrderWhatsappUrl,
  getLatestSessionOrder,
} from "@/features/orders/orderService";
import type { OrderSummary } from "@/features/orders/types";
import { useSiteSettings } from "@/components/cart/CartContext";
import { Container } from "@/components/ui/Container";
import { SafeImage } from "@/components/ui/SafeImage";
import { WhatsAppIcon } from "@/components/ui/SocialIcons";
import { formatINR } from "@/lib/utils";

interface OrderConfirmationClientProps {
  orderIdParam?: string;
}

export function OrderConfirmationClient({
  orderIdParam,
}: OrderConfirmationClientProps) {
  const siteSettings = useSiteSettings();
  const [order, setOrder] = useState<OrderSummary | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [whatsappBlocked, setWhatsappBlocked] = useState(false);

  useEffect(() => {
    const latest = getLatestSessionOrder();
    if (latest && (!orderIdParam || latest.orderId === orderIdParam)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOrder(latest);
    }
    setLoaded(true);
  }, [orderIdParam]);

  useEffect(() => {
    if (!order) return;
    let shouldAutoOpen = false;
    try {
      const pendingOrderId = window.sessionStorage.getItem(AUTO_WHATSAPP_ORDER_KEY);
      if (pendingOrderId === order.orderId) {
        window.sessionStorage.removeItem(AUTO_WHATSAPP_ORDER_KEY);
        shouldAutoOpen = true;
      }
    } catch {
      return;
    }
    if (!shouldAutoOpen) return;

    const url = buildOrderWhatsappUrl(order, siteSettings.whatsappNumber);
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win || win.closed) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setWhatsappBlocked(true);
    }
  }, [order, siteSettings.whatsappNumber]);

  useEffect(() => {
    if (!order?.orderId) return;
    let active = true;
    const refreshStatus = async () => {
      try {
        const response = await fetch(
          `/api/orders/${encodeURIComponent(order.orderId)}`,
          { cache: "no-store" }
        );
        if (!response.ok) return;
        const data = (await response.json()) as {
          status?: OrderSummary["status"];
        };
        if (active && data.status) {
          setOrder((current) =>
            current && current.status !== data.status
              ? { ...current, status: data.status! }
              : current
          );
        }
      } catch {
        // Keep showing the latest locally available order status.
      }
    };
    void refreshStatus();
    const interval = window.setInterval(refreshStatus, 30_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [order?.orderId]);

  if (!loaded) {
    return (
      <Container className="py-12">
        <div className="rounded-xl border border-border-subtle bg-surface-muted p-8 text-center text-xs text-brand-charcoal/65">
          Loading order confirmation...
        </div>
      </Container>
    );
  }

  if (!order) {
    return (
      <Container className="py-12">
        <div className="rounded-xl border border-border-subtle bg-surface-muted p-10 text-center">
          <PackageCheck className="mx-auto h-12 w-12 text-brand-gold" />
          <h1 className="mt-3 text-xl font-extrabold text-brand-charcoal">
            {orderIdParam
              ? `Order ${orderIdParam} Confirmed`
              : "No recent order found in this session"}
          </h1>
          <p className="mt-1.5 text-xs text-brand-charcoal/70">
            Session order summaries are cleared when browser storage resets.
            Browse our store to place a new order.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-brand-red px-5 py-2.5 text-xs font-semibold text-brand-white hover:bg-brand-red-dark"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </Container>
    );
  }

  const whatsappUrl = buildOrderWhatsappUrl(order, siteSettings.whatsappNumber);

  return (
    <div className="bg-brand-white py-8 sm:py-10">
      <Container className="max-w-4xl">
        <div className="rounded-xl border border-brand-gold/40 bg-gradient-to-r from-[#FFF9EC] via-brand-white to-[#F7F8FA] p-6 shadow-xs sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <span className="inline-block rounded-full bg-brand-red px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-white">
                  Order Placed Successfully
                </span>
                <h1 className="mt-1.5 text-xl font-extrabold text-brand-charcoal sm:text-2xl">
                  Thank you, {order.customer.name}!
                </h1>
                <p className="mt-0.5 text-xs text-brand-charcoal/70">
                  Order ID:{" "}
                  <span className="font-mono font-bold text-brand-charcoal">
                    {order.orderId}
                  </span>
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-lg border border-brand-gold/40 bg-brand-white px-3.5 py-2 text-xs font-bold text-brand-charcoal">
              {order.paymentMethod === "upi_qr" ? (
                <>
                  <QrCode className="h-4 w-4 text-brand-gold" />
                  <span>{order.status === "paid_upi_qr" ? "UPI QR · Admin verified" : "UPI QR · Verification pending"}</span>
                </>
              ) : (
                <>
                  <Banknote className="h-4 w-4 text-brand-red" />
                  <span>Cash on Delivery</span>
                </>
              )}
            </div>
          </div>

          <p className="mt-4 rounded-lg border border-border-subtle bg-brand-white/90 px-3.5 py-2 text-[11px] text-brand-charcoal/70">
            Order status: <strong className="capitalize">{order.status.replaceAll("_", " ")}</strong>.
            This status refreshes automatically while this page is open.
          </p>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-12">
          <div className="space-y-4 md:col-span-7">
            <div className="rounded-xl border border-border-subtle bg-brand-white p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-brand-charcoal">
                <MapPin className="h-4 w-4 text-brand-red" />
                Delivery Details
              </h2>
              <div className="mt-3 space-y-1 text-xs text-brand-charcoal/80">
                <p className="font-bold text-brand-charcoal">
                  {order.customer.name}
                </p>
                <p>Mobile: {order.customer.mobile}</p>
                <p>Email: {order.customer.email}</p>
                <p className="pt-1 text-brand-charcoal/70">
                  {order.customer.address}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border-subtle bg-brand-white p-5">
              <h2 className="text-sm font-bold text-brand-charcoal">
                Items Ordered
              </h2>
              <ul className="mt-3 divide-y divide-border-subtle">
                {order.items.map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center gap-3 py-2.5"
                  >
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-border-subtle bg-surface-muted p-1">
                      <SafeImage
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="48px"
                        className="object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-brand-charcoal">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-brand-charcoal/60">
                        Qty: {item.quantity} &times; {formatINR(item.unitPrice)}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-brand-charcoal">
                      {formatINR(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-4 md:col-span-5">
            <div className="rounded-xl border border-border-subtle bg-surface-muted/70 p-5">
              <h2 className="border-b border-border-subtle pb-3 text-sm font-bold text-brand-charcoal">
                Payment Summary
              </h2>
              <dl className="mt-3 space-y-2 text-xs text-brand-charcoal/80">
                <div className="flex items-center justify-between">
                  <dt>Base Price (Excl. GST)</dt>
                  <dd className="font-semibold text-brand-charcoal">
                    {formatINR(order.baseAmount)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Included GST ({order.gstRatePercent}%)</dt>
                  <dd className="font-semibold text-brand-charcoal">
                    {formatINR(order.gstAmount)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Payment Mode</dt>
                  <dd className="font-semibold text-brand-charcoal">
                    {order.paymentMethod === "upi_qr"
                      ? `UPI QR · ${order.status === "paid_upi_qr" ? "Admin verified" : "Verification pending"}`
                      : "Cash on Delivery"}
                  </dd>
                </div>
                {order.paymentMethod === "upi_qr" && order.utrReference && (
                  <div className="flex items-center justify-between gap-3">
                    <dt>UTR / Reference</dt>
                    <dd className="break-all text-right font-semibold text-brand-charcoal">{order.utrReference}</dd>
                  </div>
                )}
              </dl>

              <div className="mt-3 flex items-center justify-between border-t border-border-subtle pt-3">
                <span className="text-sm font-bold text-brand-charcoal">
                  Final Payable Amount
                </span>
                <span className="text-lg font-extrabold text-brand-red">
                  {formatINR(order.finalPayableAmount)}
                </span>
              </div>

              <div className="mt-4 space-y-2">
                {whatsappBlocked && (
                  <p className="rounded-md bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-800 ring-1 ring-amber-200">
                    Your browser blocked the WhatsApp popup. Tap below to send your order details on WhatsApp.
                  </p>
                )}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-brand-white hover:bg-emerald-700"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Share Order on WhatsApp
                </a>
                <Link
                  href="/products"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand-red px-4 py-2.5 text-xs font-semibold text-brand-white hover:bg-brand-red-dark"
                >
                  <span>Continue Shopping</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
