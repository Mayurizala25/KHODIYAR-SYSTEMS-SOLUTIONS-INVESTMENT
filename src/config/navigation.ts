import type { NavItem } from "@/types";

export interface HeaderNavItem extends NavItem {
  children?: NavItem[];
}

export const CUSTOMER_NAV_ITEMS: HeaderNavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Products",
    href: "/products",
    children: [
      { label: "Processors", href: "/products?category=processors" },
      { label: "Motherboards", href: "/products?category=motherboards" },
      { label: "RAM & Memory", href: "/products?category=ram" },
      { label: "SSD & HDD Storage", href: "/products?category=ssd" },
      { label: "Graphics Cards", href: "/products?category=graphics-cards" },
      { label: "Monitors & Cabinets", href: "/products?category=monitors" },
    ],
  },
  {
    label: "Cables",
    href: "/cables",
    children: [
      { label: "USB & Type-C", href: "/cables#usb" },
      { label: "HDMI & VGA", href: "/cables#video" },
      { label: "LAN & Network", href: "/cables#network" },
      { label: "Power & Audio", href: "/cables#power-audio" },
      { label: "Browse all cables", href: "/cables" },
    ],
  },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export const FOOTER_QUICK_LINKS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Cables", href: "/cables" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export const FOOTER_CATEGORIES: NavItem[] = [
  { label: "Processors & Motherboards", href: "/products?category=processors" },
  { label: "RAM, SSD & HDD Storage", href: "/products?category=ssd" },
  { label: "Graphics Cards & Monitors", href: "/products?category=graphics-cards" },
  { label: "Cabinets & Accessories", href: "/products?category=cabinets" },
  { label: "Computer & Mobile Cables", href: "/cables" },
  { label: "KHODIYAR Investment", href: "/investment" },
];

export const ADMIN_NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: "LayoutDashboard" },
  { label: "Products", href: "/admin?tab=products", icon: "Package" },
  { label: "Categories", href: "/admin?tab=categories", icon: "FolderKanban" },
  { label: "Orders", href: "/admin?tab=orders", icon: "ShoppingBag" },
  { label: "Inventory", href: "/admin?tab=inventory", icon: "Boxes" },
  { label: "Website Images", href: "/admin?tab=images", icon: "Upload" },
  { label: "Business Settings", href: "/admin?tab=business", icon: "Settings" },
];
