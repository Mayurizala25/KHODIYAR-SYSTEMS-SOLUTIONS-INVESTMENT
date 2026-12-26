import type { Metadata } from "next";
import { CheckoutPageClient } from "@/components/checkout/CheckoutPageClient";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Complete your KHODIYAR hardware order with Cash on Delivery and transparent GST pricing.",
};

export default function CheckoutPage() {
  return <CheckoutPageClient />;
}
