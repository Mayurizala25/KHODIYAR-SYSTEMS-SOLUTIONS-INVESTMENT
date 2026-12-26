import type { CartItem } from "@/components/cart/CartContext";

export type PaymentMethod = "cod" | "upi_qr";

export type UpiPaymentStatus =
  | "idle"
  | "pending"
  | "successful"
  | "failed"
  | "cancelled"
  | "expired";

export interface CheckoutCustomerInput {
  name: string;
  mobile: string;
  email: string;
  address: string;
}

export interface OrderLineItem {
  productId: string;
  sku: string;
  name: string;
  slug: string;
  image: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderSummary {
  orderId: string;
  createdAt: string;
  customer: CheckoutCustomerInput;
  paymentMethod: PaymentMethod;
  items: OrderLineItem[];
  baseAmount: number;
  gstRatePercent: number;
  gstAmount: number;
  finalPayableAmount: number;
  status:
    | "confirmed_cod"
    | "payment_verification_pending"
    | "paid_upi_qr"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";
  razorpayQrCodeId?: string;
  razorpayPaymentId?: string;
  utrReference?: string;
}

export type CreateOrderItems = CartItem[];
