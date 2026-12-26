import { HomePageClient } from "@/components/home/HomePageClient";
import { getActiveProducts } from "@/features/hardware/queries";

export const revalidate = 300;

export default async function HomePage() {
  const products = await getActiveProducts();

  return <HomePageClient products={products} />;
}
