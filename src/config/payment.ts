import type { PaymentMethod } from "@/features/orders/types";

export interface PaymentGatewayConfig {
  enabledMethods: readonly PaymentMethod[];
  defaultMethod: PaymentMethod;
}

/**
 * Payment configuration for checkout.
 * UPI orders use the store's static QR and require manual admin verification.
 */
export const PAYMENT_CONFIG: PaymentGatewayConfig = {
  enabledMethods: ["cod", "upi_qr"],
  defaultMethod: "cod",
};
