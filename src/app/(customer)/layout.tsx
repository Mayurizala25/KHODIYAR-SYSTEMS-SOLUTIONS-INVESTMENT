import type { ReactNode } from "react";
import { getSiteSettings } from "@/features/settings/siteSettings.server";
import { CartProvider } from "@/components/cart/CartContext";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { TopContactBar } from "@/components/layout/TopContactBar";
import { OffersBar } from "@/components/layout/OffersBar";
import { CustomerHeader } from "@/components/layout/CustomerHeader";
import { CustomerFooter } from "@/components/layout/CustomerFooter";
import { PullToRefresh } from "@/components/ui/PullToRefresh";

export const revalidate = 300;

export default async function CustomerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const siteSettings = await getSiteSettings();

  return (
    <CartProvider siteSettings={siteSettings}>
      <div className="flex min-h-screen flex-col bg-brand-white text-brand-charcoal">
        <PullToRefresh />
        <TopContactBar siteSettings={siteSettings} />
        <OffersBar siteSettings={siteSettings} />
        <CustomerHeader />
        <main className="flex-1">{children}</main>
        <CustomerFooter siteSettings={siteSettings} />
        <CartDrawer />
      </div>
    </CartProvider>
  );
}
