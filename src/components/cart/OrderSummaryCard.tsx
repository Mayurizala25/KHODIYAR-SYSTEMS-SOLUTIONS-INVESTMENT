"use client";

import type { ReactNode } from "react";
import { getGstBreakdown } from "@/config/pricing";
import { useSiteSettings, useStoreGst } from "@/components/cart/CartContext";
import { formatINR } from "@/lib/utils";

interface OrderSummaryCardProps {
  totalItems: number;
  subtotalInclusive: number;
  title?: string;
  children?: ReactNode;
}

export function OrderSummaryCard({
  totalItems,
  subtotalInclusive,
  title = "Price Summary",
  children,
}: OrderSummaryCardProps) {
  const gstSettings = useStoreGst();
  const siteSettings = useSiteSettings();
  const gst = getGstBreakdown(
    subtotalInclusive,
    gstSettings.ratePercent,
    gstSettings.isPriceInclusive
  );

  return (
    <div className="rounded-xl border border-border-subtle bg-surface-muted/70 p-5 shadow-xs">
      <h2 className="border-b border-border-subtle pb-3 text-sm font-bold text-brand-charcoal">
        {title} ({totalItems} {totalItems === 1 ? "item" : "items"})
      </h2>

      <dl className="mt-3.5 space-y-2 text-xs text-brand-charcoal/80">
        <div className="flex items-center justify-between">
          <dt>Base Price (Excl. GST)</dt>
          <dd className="font-semibold text-brand-charcoal">
            {formatINR(gst.basePrice)}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt>
            {gst.isPriceInclusive ? "Included GST" : "GST"} ({gst.ratePercent}%)
          </dt>
          <dd className="font-semibold text-brand-charcoal">
            {formatINR(gst.gstAmount)}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt>Delivery Charges</dt>
          <dd className="font-semibold text-emerald-700">
            {siteSettings.homepageContent.deliveryChargeLabel}
          </dd>
        </div>
      </dl>

      <div className="mt-3.5 flex items-center justify-between border-t border-border-subtle pt-3">
        <div>
          <span className="block text-sm font-bold text-brand-charcoal">
            Final Payable Amount
          </span>
          <span className="text-[10px] font-medium text-emerald-700">
            {gst.isPriceInclusive
              ? `Including ${gst.ratePercent}% GST (No extra GST added)`
              : `Includes ${gst.ratePercent}% GST added to base price`}
          </span>
        </div>
        <span className="text-lg font-extrabold text-brand-red">
          {formatINR(gst.finalPrice)}
        </span>
      </div>

      {children && <div className="mt-4 space-y-2">{children}</div>}
    </div>
  );
}
