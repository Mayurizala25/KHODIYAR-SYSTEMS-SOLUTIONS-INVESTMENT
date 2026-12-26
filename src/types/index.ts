export type BusinessDivision = "hardware" | "services" | "investment";

export interface NavItem {
  label: string;
  href: string;
  icon?: string;
}

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}
