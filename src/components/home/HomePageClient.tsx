"use client";

import { HOT_SELLING_PRODUCTS } from "@/features/hardware/data";
import type { HardwareProduct } from "@/features/hardware/types";
import { HeroSection } from "@/components/home/HeroSection";
import { HotSellingProductsSection } from "@/components/home/HotSellingProductsSection";
import { ComputerSellingSection } from "@/components/home/ComputerSellingSection";
import { InvestmentBanner } from "@/components/home/InvestmentBanner";
import { ServicesSection } from "@/components/home/ServicesSection";
import { ServiceRequestSection } from "@/components/home/ServiceRequestSection";

interface HomePageClientProps {
  products?: HardwareProduct[];
}

export function HomePageClient({
  products = HOT_SELLING_PRODUCTS,
}: HomePageClientProps) {
  return (
    <>
      <HeroSection />
      <HotSellingProductsSection products={products} />
      <ComputerSellingSection products={products} />
      <InvestmentBanner />
      <ServicesSection />
      <ServiceRequestSection />
    </>
  );
}
