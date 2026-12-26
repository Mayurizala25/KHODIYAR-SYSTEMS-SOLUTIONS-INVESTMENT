"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  CheckCircle2,
  ChevronRight,
  Lock,
  QrCode,
  ShoppingBag,
} from "lucide-react";
import { PAYMENT_CONFIG } from "@/config/payment";
import { getGstBreakdown } from "@/config/pricing";
import {
  AUTO_WHATSAPP_ORDER_KEY,
  saveSessionOrder,
} from "@/features/orders/orderService";
import type { OrderSummary, PaymentMethod } from "@/features/orders/types";
import { useCart, useSiteSettings, useStoreGst } from "@/components/cart/CartContext";
import { OrderSummaryCard } from "@/components/cart/OrderSummaryCard";
import { Container } from "@/components/ui/Container";
import { SafeImage } from "@/components/ui/SafeImage";
import { cn, formatINR } from "@/lib/utils";

export function CheckoutPageClient() {
  const router = useRouter();
  const { items, totalItems, subtotal, clearCart } = useCart();
  const gstSettings = useStoreGst();
  const siteSettings = useSiteSettings();
  const checkoutGst = getGstBreakdown(
    subtotal,
    gstSettings.ratePercent,
    gstSettings.isPriceInclusive
  );

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [utrReference, setUtrReference] = useState("");
  const [hydratedDraft, setHydratedDraft] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PAYMENT_CONFIG.defaultMethod);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const finalizedRef = useRef(false);
  const idempotencyKeyRef = useRef("");

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem("khodiyar_checkout_customer");
      if (saved) {
        const parsed = JSON.parse(saved) as {
          name?: string;
          mobile?: string;
          email?: string;
        };
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (parsed.name) setName(parsed.name);
        if (parsed.mobile) setMobile(parsed.mobile);
        if (parsed.email) setEmail(parsed.email);
      }
    } catch {
      // Ignore malformed sessionStorage
    } finally {
      setHydratedDraft(true);
    }
  }, []);

  useEffect(() => {
    if (!hydratedDraft) return;
    try {
      window.sessionStorage.setItem(
        "khodiyar_checkout_customer",
        JSON.stringify({ name, mobile, email })
      );
    } catch {
      // Ignore sessionStorage quota errors
    }
  }, [name, mobile, email, hydratedDraft]);

  const validateCustomer = (): boolean => {
    const cleanName = name.trim();
    const cleanMobile = mobile.trim();
    const cleanEmail = email.trim();
    const cleanAddress = address.trim();

    if (!cleanName || !cleanMobile || !cleanEmail || !cleanAddress) {
      setError(
        "Please fill in your Name, Mobile Number, Email, and Full Delivery Address."
      );
      return false;
    }

    if (cleanMobile.replace(/\D/g, "").length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return false;
    }

    if (paymentMethod === "upi_qr" && !/^[a-zA-Z0-9-]{6,32}$/.test(utrReference.trim())) {
      setError("Enter a valid UTR or payment reference number (6–32 letters or numbers).");
      return false;
    }

    setError("");
    return true;
  };

  const handlePlaceOrder = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting || finalizedRef.current) return;
    if (!validateCustomer()) return;

    setSubmitting(true);
    finalizedRef.current = true;
    if (!idempotencyKeyRef.current) idempotencyKeyRef.current = crypto.randomUUID();

      const customer = {
        name: name.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        address: address.trim(),
      };

      let order: OrderSummary;
      try {
        const response = await fetch("/api/orders/cod", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            idempotencyKey: idempotencyKeyRef.current,
            paymentMethod,
            ...(paymentMethod === "upi_qr" ? { utrReference: utrReference.trim() } : {}),
            customer,
            items: items.map(({ product, quantity }) => ({
              productId: product.id,
              quantity,
            })),
          }),
        });

        const data = (await response.json()) as {
          order?: OrderSummary;
          persisted?: boolean;
          error?: string;
        };
        if (!response.ok || !data.order || data.persisted !== true) {
          throw new Error(data.error ?? "We couldn’t save your order. Please try again.");
        }
        order = data.order;
      } catch (err) {
        setError(err instanceof Error ? err.message : "We couldn’t save your order. Please try again.");
        finalizedRef.current = false;
        setSubmitting(false);
        return;
      }

      saveSessionOrder(order);
      try {
        window.sessionStorage.setItem(AUTO_WHATSAPP_ORDER_KEY, order.orderId);
      } catch {
        // Ignore sessionStorage errors
      }
      clearCart();
      router.push(
        `/order-confirmation?orderId=${encodeURIComponent(order.orderId)}`
      );
  };

  if (items.length === 0) {
    return (
      <div className="bg-brand-white py-12">
        <Container>
          <div className="rounded-xl border border-border-subtle bg-surface-muted/60 p-10 text-center">
            <ShoppingBag className="mx-auto h-12 w-12 text-brand-charcoal/25" />
            <h1 className="mt-3 text-xl font-extrabold text-brand-charcoal">
              No items in your cart to checkout
            </h1>
            <p className="mt-1 text-xs text-brand-charcoal/65">
              Add hardware products to your cart before placing a Cash on
              Delivery order.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-brand-red px-5 py-2.5 text-xs font-semibold text-brand-white hover:bg-brand-red-dark"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Browse Hardware Store
            </Link>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="bg-brand-white py-6 sm:py-9">
      <Container>
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-1.5 text-xs text-brand-charcoal/65"
        >
          <Link href="/" className="hover:text-brand-red">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/cart" className="hover:text-brand-red">
            Cart
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-brand-charcoal">Checkout</span>
        </nav>

        <div className="border-b border-border-subtle pb-4">
          <h1 className="text-2xl font-extrabold tracking-tight text-brand-charcoal">
            Checkout
          </h1>
          <p className="mt-0.5 text-xs text-brand-charcoal/65">
            Enter your delivery details and confirm your Cash on Delivery order.
          </p>
        </div>

        <form
          onSubmit={handlePlaceOrder}
          noValidate
          className="mt-6 grid gap-6 lg:grid-cols-12"
        >
          <div className="space-y-5 lg:col-span-7">
            <section className="rounded-xl border border-border-subtle bg-brand-white p-5 shadow-2xs">
              <h2 className="text-sm font-bold text-brand-charcoal">
                1. Customer &amp; Delivery Details
              </h2>

              <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="co-name"
                    className="mb-1 block text-xs font-semibold text-brand-charcoal"
                  >
                    Customer Name *
                  </label>
                  <input
                    id="co-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter full name"
                    className="h-10 w-full rounded-md border border-border-subtle bg-brand-white px-3 text-xs text-brand-charcoal focus:border-brand-red focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="co-mobile"
                    className="mb-1 block text-xs font-semibold text-brand-charcoal"
                  >
                    Mobile Number *
                  </label>
                  <input
                    id="co-mobile"
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="h-10 w-full rounded-md border border-border-subtle bg-brand-white px-3 text-xs text-brand-charcoal focus:border-brand-red focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="co-email"
                    className="mb-1 block text-xs font-semibold text-brand-charcoal"
                  >
                    Email Address *
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-10 w-full rounded-md border border-border-subtle bg-brand-white px-3 text-xs text-brand-charcoal focus:border-brand-red focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="co-address"
                    className="mb-1 block text-xs font-semibold text-brand-charcoal"
                  >
                    Full Delivery Address *
                  </label>
                  <textarea
                    id="co-address"
                    rows={3}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Flat / Shop No., Building, Street, Landmark, City, Pincode"
                    className="w-full rounded-md border border-border-subtle bg-brand-white px-3 py-2 text-xs text-brand-charcoal focus:border-brand-red focus:outline-none"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-border-subtle bg-brand-white p-5 shadow-2xs">
              <h2 className="text-sm font-bold text-brand-charcoal">
                2. Payment Method
              </h2>

              <label className={cn("mt-3 flex cursor-pointer items-start gap-3 rounded-lg border-2 p-3.5", paymentMethod === "cod" ? "border-brand-red bg-[#FFF9EC]/60" : "border-border-subtle bg-brand-white")}>
                <input
                  type="radio"
                  name="payment-method"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="mt-0.5 accent-brand-red"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Banknote className="h-4 w-4 text-brand-red" />
                    <span className="text-xs font-bold text-brand-charcoal">
                      Cash on Delivery (COD)
                    </span>
                    <span className="rounded-full bg-brand-gold/25 px-2 py-0.5 text-[10px] font-bold text-brand-charcoal">
                      Available
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-brand-charcoal/70">
                    Pay in cash or UPI at the time of delivery. GST invoice
                    included with your order.
                  </p>
                </div>
              </label>

              <div className={cn("mt-2 flex items-start gap-3 rounded-lg border-2 p-3.5", paymentMethod === "upi_qr" ? "border-brand-red bg-[#FFF9EC]/60" : "border-border-subtle bg-brand-white")}>
                <input
                  id="payment-upi"
                  type="radio"
                  name="payment-method"
                  value="upi_qr"
                  checked={paymentMethod === "upi_qr"}
                  onChange={() => setPaymentMethod("upi_qr")}
                  className="mt-0.5 accent-brand-red"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <QrCode className="h-4 w-4 text-brand-red" />
                    <label htmlFor="payment-upi" className="cursor-pointer text-xs font-bold text-brand-charcoal">Pay by UPI QR</label>
                    <span className="rounded-full bg-brand-gold/25 px-2 py-0.5 text-[10px] font-bold text-brand-charcoal">Manual verification</span>
                  </div>
                  <p className="mt-1 text-[11px] text-brand-charcoal/70">Scan this QR using your UPI app, pay {formatINR(checkoutGst.finalPrice)}, then enter the UTR/reference number below. Payment is confirmed only after admin verification.</p>
                  <div className="mt-3 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                    <div className="relative h-36 w-36 shrink-0 overflow-hidden rounded-lg border border-border-subtle bg-white p-1">
                      <SafeImage src="/images/QR%20code%20img.jpg" alt="KHODIYAR UPI payment QR code" fill sizes="144px" className="object-contain" />
                    </div>
                    <div className="w-full min-w-0">
                      <label htmlFor="co-utr" className="mb-1 block text-xs font-semibold text-brand-charcoal">UPI UTR / reference number *</label>
                      <input
                        id="co-utr"
                        type="text"
                        required={paymentMethod === "upi_qr"}
                        value={utrReference}
                        onChange={(e) => setUtrReference(e.target.value)}
                        minLength={6}
                        maxLength={32}
                        pattern="[a-zA-Z0-9-]{6,32}"
                        placeholder="Enter transaction reference"
                        className="h-10 w-full rounded-md border border-border-subtle bg-brand-white px-3 text-xs text-brand-charcoal focus:border-brand-red focus:outline-none"
                      />
                      <p className="mt-1 text-[10px] leading-relaxed text-brand-charcoal/60">Your order will remain pending until the payment is checked by our admin.</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-border-subtle bg-brand-white p-4 shadow-2xs">
              <h2 className="text-xs font-bold uppercase tracking-wider text-brand-charcoal/75">
                Order Items ({totalItems})
              </h2>
              <ul className="mt-3 divide-y divide-border-subtle">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="flex items-center gap-3 py-2.5">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-border-subtle bg-surface-muted p-1">
                      <SafeImage
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="48px"
                        className="object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-brand-charcoal">
                        {product.name}
                      </p>
                      <p className="text-[11px] text-brand-charcoal/60">
                        Qty: {quantity} &times; {formatINR(product.price)}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-brand-charcoal">
                      {formatINR(product.price * quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <OrderSummaryCard
              totalItems={totalItems}
              subtotalInclusive={subtotal}
              title="Order Total"
            >
              {error && (
                <div className="flex items-start gap-2 rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-brand-red ring-1 ring-red-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand-red px-5 py-3 text-xs font-bold text-brand-white shadow-sm transition-colors hover:bg-brand-red-dark cursor-pointer disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {submitting
                    ? "Placing Order..."
                    : paymentMethod === "upi_qr"
                      ? `Submit UPI Order · ${formatINR(checkoutGst.finalPrice)}`
                      : `Place Order · ${formatINR(checkoutGst.finalPrice)} (COD)`}
                </span>
              </button>

              <p className="flex items-center justify-center gap-1.5 pt-1 text-[10px] text-brand-charcoal/55">
                <Lock className="h-3 w-3 text-brand-gold" />
                {siteSettings.homepageContent.paymentPolicyNote}
              </p>
            </OrderSummaryCard>
          </div>
        </form>
      </Container>
    </div>
  );
}
