import type { HardwareProduct } from "@/features/hardware/types";

const now = "2026-12-05T00:00:00.000Z";

type CableSeed = {
  name: string;
  category: string;
  categorySlug: string;
  price: number;
  stock: number;
  image: string;
  specs: string;
};

const cableSeeds: CableSeed[] = [
  { name: "USB-A to USB-C Braided Cable 1 m", category: "USB & Type-C", categorySlug: "usb", price: 249, stock: 28, image: "/images/cables/usb-c.svg", specs: "3A fast charge · 480 Mbps · Nylon braid" },
  { name: "USB-A to USB-C Fast Charge Cable 2 m", category: "USB & Type-C", categorySlug: "usb", price: 349, stock: 16, image: "/images/cables/usb-c.svg", specs: "3A output · 2 m reach · Reinforced ends" },
  { name: "USB-C to USB-C PD Cable 100 W", category: "USB & Type-C", categorySlug: "usb", price: 599, stock: 12, image: "/images/cables/usb-c.svg", specs: "100 W PD · E-marked · 1.5 m" },
  { name: "USB-C to Lightning Charging Cable", category: "Mobile Charging", categorySlug: "mobile", price: 699, stock: 9, image: "/images/cables/mobile.svg", specs: "Fast charge ready · 1 m · Tangle resistant" },
  { name: "Micro USB Android Cable 1 m", category: "Mobile Charging", categorySlug: "mobile", price: 149, stock: 34, image: "/images/cables/mobile.svg", specs: "2.4A charging · Data sync · 1 m" },
  { name: "USB-A to USB-C Nylon Cable 3 m", category: "USB & Type-C", categorySlug: "usb", price: 449, stock: 7, image: "/images/cables/usb-c.svg", specs: "Long reach · 3A charging · Braided" },
  { name: "USB 3.0 A to B Printer Cable 1.8 m", category: "USB", categorySlug: "usb", price: 299, stock: 22, image: "/images/cables/usb.svg", specs: "5 Gbps · Printer & DAC compatible" },
  { name: "USB 2.0 A to B Printer Cable 3 m", category: "USB", categorySlug: "usb", price: 229, stock: 14, image: "/images/cables/usb.svg", specs: "480 Mbps · Shielded · 3 m" },
  { name: "USB 3.0 Extension Cable 2 m", category: "USB", categorySlug: "usb", price: 329, stock: 18, image: "/images/cables/usb.svg", specs: "5 Gbps · Male to female · 2 m" },
  { name: "USB 2.0 Extension Cable 5 m", category: "USB", categorySlug: "usb", price: 399, stock: 5, image: "/images/cables/usb.svg", specs: "Active repeater · Stable 5 m link" },
  { name: "HDMI 2.1 Ultra High Speed Cable 2 m", category: "HDMI & VGA", categorySlug: "video", price: 799, stock: 11, image: "/images/cables/hdmi.svg", specs: "8K 60Hz / 4K 120Hz · 48 Gbps" },
  { name: "HDMI 2.0 4K Cable 3 m", category: "HDMI & VGA", categorySlug: "video", price: 499, stock: 21, image: "/images/cables/hdmi.svg", specs: "4K 60Hz · HDR · Ethernet channel" },
  { name: "HDMI 2.0 Cable 5 m", category: "HDMI & VGA", categorySlug: "video", price: 699, stock: 8, image: "/images/cables/hdmi.svg", specs: "4K 60Hz · Triple shielded · 5 m" },
  { name: "Mini HDMI to HDMI Cable 1.5 m", category: "HDMI & VGA", categorySlug: "video", price: 449, stock: 6, image: "/images/cables/hdmi.svg", specs: "4K compatible · Cameras & tablets" },
  { name: "DisplayPort to HDMI Adapter Cable", category: "HDMI & VGA", categorySlug: "video", price: 599, stock: 10, image: "/images/cables/hdmi.svg", specs: "Active conversion · 4K 30Hz" },
  { name: "VGA Male to Male Cable 1.5 m", category: "HDMI & VGA", categorySlug: "video", price: 299, stock: 19, image: "/images/cables/vga.svg", specs: "15-pin · Ferrite cores · Full HD" },
  { name: "VGA Male to Male Cable 3 m", category: "HDMI & VGA", categorySlug: "video", price: 399, stock: 13, image: "/images/cables/vga.svg", specs: "15-pin · Double shielded · 3 m" },
  { name: "VGA to HDMI Converter Cable", category: "HDMI & VGA", categorySlug: "video", price: 799, stock: 4, image: "/images/cables/vga.svg", specs: "Active adapter · USB powered · 1080p" },
  { name: "Cat6 Gigabit Ethernet LAN Cable 2 m", category: "LAN & Network", categorySlug: "network", price: 199, stock: 32, image: "/images/cables/lan.svg", specs: "1 Gbps · Snagless RJ45 · Copper clad" },
  { name: "Cat6 Gigabit Ethernet LAN Cable 5 m", category: "LAN & Network", categorySlug: "network", price: 299, stock: 25, image: "/images/cables/lan.svg", specs: "250 MHz · 1 Gbps · 5 m" },
  { name: "Cat6 Gigabit Ethernet LAN Cable 10 m", category: "LAN & Network", categorySlug: "network", price: 449, stock: 9, image: "/images/cables/lan.svg", specs: "Snagless moulded boots · 10 m" },
  { name: "Cat5e Patch Cable 3 m", category: "LAN & Network", categorySlug: "network", price: 149, stock: 17, image: "/images/cables/lan.svg", specs: "100 Mbps · Flexible PVC · 3 m" },
  { name: "USB-C to Ethernet Gigabit Adapter", category: "LAN & Network", categorySlug: "network", price: 899, stock: 3, image: "/images/cables/lan.svg", specs: "USB-C 3.0 · 10/100/1000 Mbps" },
  { name: "USB-C OTG Adapter Cable", category: "OTG & Adapters", categorySlug: "otg", price: 199, stock: 24, image: "/images/cables/otg.svg", specs: "USB-C male to USB-A female · USB 3.0" },
  { name: "Micro USB OTG Adapter", category: "OTG & Adapters", categorySlug: "otg", price: 129, stock: 31, image: "/images/cables/otg.svg", specs: "USB 2.0 · Plug & play · Compact" },
  { name: "USB-C to USB-A OTG Adapter", category: "OTG & Adapters", categorySlug: "otg", price: 249, stock: 15, image: "/images/cables/otg.svg", specs: "Aluminium shell · 5 Gbps" },
  { name: "SATA III Data Cable 50 cm", category: "SATA & Internal", categorySlug: "sata", price: 99, stock: 40, image: "/images/cables/sata.svg", specs: "6 Gbps · Locking latch · Right angle" },
  { name: "SATA III Data Cable 1 m", category: "SATA & Internal", categorySlug: "sata", price: 149, stock: 26, image: "/images/cables/sata.svg", specs: "6 Gbps · Straight connectors · 1 m" },
  { name: "SATA Power Splitter Cable", category: "SATA & Internal", categorySlug: "sata", price: 179, stock: 11, image: "/images/cables/sata.svg", specs: "1x 15-pin to 2x SATA power" },
  { name: "6-Pin PCIe GPU Power Extension", category: "Power Cables", categorySlug: "power-audio", price: 349, stock: 8, image: "/images/cables/power.svg", specs: "18 AWG · 20 cm · Braided sleeve" },
  { name: "8-Pin PCIe GPU Power Cable", category: "Power Cables", categorySlug: "power-audio", price: 499, stock: 5, image: "/images/cables/power.svg", specs: "18 AWG · 30 cm · 6+2 pin" },
  { name: "IEC C13 Desktop Power Cable 1.5 m", category: "Power Cables", categorySlug: "power-audio", price: 299, stock: 14, image: "/images/cables/power.svg", specs: "6A rated · Heavy duty · ISI plug" },
  { name: "3.5 mm AUX Stereo Audio Cable 1.5 m", category: "Audio Cables", categorySlug: "power-audio", price: 199, stock: 20, image: "/images/cables/audio.svg", specs: "Gold-plated stereo plugs · Shielded" },
  { name: "3.5 mm to 2 RCA Audio Cable", category: "Audio Cables", categorySlug: "power-audio", price: 249, stock: 12, image: "/images/cables/audio.svg", specs: "Stereo audio · 1.8 m · Flexible PVC" },
  { name: "USB-C to 3.5 mm Audio Adapter", category: "Audio Cables", categorySlug: "power-audio", price: 399, stock: 2, image: "/images/cables/audio.svg", specs: "Built-in DAC · Mic support · Hi-Fi" },
];

export const CABLE_CATEGORIES = [
  { name: "All cables", slug: "all", count: cableSeeds.length },
  ...Array.from(new Map(cableSeeds.map((item) => [item.categorySlug, item.category])).entries()).map(([slug, name]) => ({
    name,
    slug,
    count: cableSeeds.filter((item) => item.categorySlug === slug).length,
  })),
];

export const CABLE_PRODUCTS: HardwareProduct[] = cableSeeds.map((item, index) => {
  const mrp = Math.round((item.price * 1.22) / 10) * 10;
  return {
    id: `cable-${String(index + 1).padStart(2, "0")}`,
    sku: `KH-CBL-${String(index + 1).padStart(3, "0")}`,
    name: item.name,
    slug: `khodiyar-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
    category: item.category,
    categorySlug: item.categorySlug,
    brand: "KHODIYAR",
    price: item.price,
    mrp,
    discountPercent: Math.round((1 - item.price / mrp) * 100),
    stock: item.stock,
    stockStatus: item.stock === 0 ? "out_of_stock" : item.stock < 6 ? "low_stock" : "in_stock",
    image: item.image,
    shortSpecs: item.specs,
    description: `${item.name}, selected for dependable everyday connections. ${item.specs}. Backed by KHODIYAR quality support.`,
    warranty: "6 Months Replacement Warranty",
    specifications: [
      { label: "Category", value: item.category },
      { label: "Key details", value: item.specs },
      { label: "Stock", value: `${item.stock} available` },
    ],
    isFeatured: index < 8,
    createdAt: now,
    updatedAt: now,
  };
});
