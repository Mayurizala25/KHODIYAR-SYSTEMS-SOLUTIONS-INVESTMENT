export interface StoreGstSettings {
  ratePercent: number;
  isPriceInclusive: boolean;
}

export const DEFAULT_STORE_GST_SETTINGS: StoreGstSettings = {
  ratePercent: 18,
  isPriceInclusive: true,
};

export interface GstBreakdown {
  ratePercent: number;
  isPriceInclusive: boolean;
  basePrice: number;
  gstAmount: number;
  finalPrice: number;
}

/**
 * Computes the GST breakdown from a product price or cart subtotal using
 * the active store_settings (`gst_rate_percent` and `is_price_inclusive`).
 */
export function getGstBreakdown(
  amount: number,
  ratePercent: number = DEFAULT_STORE_GST_SETTINGS.ratePercent,
  isPriceInclusive: boolean = DEFAULT_STORE_GST_SETTINGS.isPriceInclusive
): GstBreakdown {
  if (isPriceInclusive) {
    const basePrice = Math.round(amount / (1 + ratePercent / 100));
    const gstAmount = amount - basePrice;

    return {
      ratePercent,
      isPriceInclusive: true,
      basePrice,
      gstAmount,
      finalPrice: amount,
    };
  }

  const basePrice = amount;
  const gstAmount = Math.round((amount * ratePercent) / 100);

  return {
    ratePercent,
    isPriceInclusive: false,
    basePrice,
    gstAmount,
    finalPrice: basePrice + gstAmount,
  };
}
