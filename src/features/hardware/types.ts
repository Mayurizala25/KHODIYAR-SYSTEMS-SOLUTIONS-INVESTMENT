import type { BaseEntity } from "@/types";

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export interface HardwareCategory {
  id: string;
  name: string;
  slug: string;
  image: string;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface HardwareProduct extends BaseEntity {
  sku: string;
  name: string;
  slug: string;
  category: string;
  categorySlug: string;
  brand: string;
  price: number;
  mrp: number;
  discountPercent: number;
  stock: number;
  stockStatus: StockStatus;
  image: string;
  shortSpecs?: string;
  description: string;
  warranty: string;
  specifications: ProductSpecification[];
  isFeatured: boolean;
}
