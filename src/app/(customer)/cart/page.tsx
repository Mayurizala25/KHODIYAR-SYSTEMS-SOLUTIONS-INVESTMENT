import type { Metadata } from "next";
import { CartPageClient } from "@/components/cart/CartPageClient";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description:
    "Review your selected computer hardware items and GST-inclusive pricing at KHODIYAR.",
};

export default function CartPage() {
  return <CartPageClient />;
}
