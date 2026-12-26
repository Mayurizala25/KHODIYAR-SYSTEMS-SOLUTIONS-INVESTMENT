import type { Metadata } from "next";
import { CablesPageClient } from "@/components/cables/CablesPageClient";
import {
  getActiveCableProducts,
} from "@/features/hardware/queries";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Computer, Mobile & HDMI Cables | KHODIYAR",
  description:
    "Shop USB, Type-C, HDMI, VGA, LAN, OTG, SATA, power and audio cables at KHODIYAR with stock updates and transparent GST pricing.",
};

export default async function CablesPage() {
  const products = await getActiveCableProducts();

  return (
    <CablesPageClient initialProducts={products} />
  );
}
