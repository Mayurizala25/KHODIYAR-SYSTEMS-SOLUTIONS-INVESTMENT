import { NextResponse } from "next/server";
import { getAllActiveSearchProducts } from "@/features/hardware/queries";
import {
  matchesProductSearch,
  scoreProductSearch,
} from "@/features/hardware/search";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  if (!q) {
    return NextResponse.json(
      { products: [] },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const allProducts = await getAllActiveSearchProducts();
  const matches = allProducts
    .filter((product) => matchesProductSearch(product, q))
    .sort((a, b) => scoreProductSearch(b, q) - scoreProductSearch(a, q))
    .slice(0, 8)
    .map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      brand: p.brand,
      category: p.category,
      price: p.price,
      image: p.image,
    }));

  return NextResponse.json(
    { products: matches },
    { headers: { "Cache-Control": "no-store" } }
  );
}
