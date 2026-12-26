export interface ServiceOffering {
  id: string;
  title: string;
  description: string;
  icon: "Monitor" | "Laptop" | "HardDriveUpload" | "ShieldCheck";
  href: string;
}

export interface DetailedServiceItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  problemCategory: string;
  icon:
    | "Monitor"
    | "Laptop"
    | "HardDriveUpload"
    | "AppWindow"
    | "ShieldCheck"
    | "Wrench";
}

export const SERVICES_WHATSAPP = {
  display: "+91 98244 72049",
  digits: "919824472049",
  url: "https://wa.me/919824472049",
} as const;

export const SERVICE_OFFERINGS: ServiceOffering[] = [
  {
    id: "desktop-repair",
    title: "Desktop Repair",
    description: "Chip-level diagnostics, SMPS, motherboard & display fixes.",
    icon: "Monitor",
    href: "/services#desktop-repair",
  },
  {
    id: "laptop-repair",
    title: "Laptop Repair",
    description: "Screen, battery, hinge, keyboard & motherboard servicing.",
    icon: "Laptop",
    href: "/services#laptop-repair",
  },
  {
    id: "hardware-upgrade",
    title: "Hardware Upgrade",
    description: "NVMe SSD, DDR4/DDR5 RAM, GPU & thermal performance boosts.",
    icon: "HardDriveUpload",
    href: "/services#hardware-upgrade",
  },
  {
    id: "software-support",
    title: "Software & Antivirus Support",
    description: "Licensed OS setup, drivers, data backup & endpoint security.",
    icon: "ShieldCheck",
    href: "/services#software-support",
  },
];

export const ANTIVIRUS_PARTNERS = [
  {
    name: "Quick Heal",
    tagline: "Total Security & Internet Security",
  },
  {
    name: "K7 Antivirus",
    tagline: "Lightweight Endpoint & Total Security",
  },
  {
    name: "Net Protector (NPAV)",
    tagline: "Pro & Total Security for PC / Office",
  },
] as const;

export const DETAILED_SERVICES: DetailedServiceItem[] = [
  {
    id: "desktop-repair",
    title: "Desktop Repair",
    subtitle: "Component & Chip-Level Diagnostics",
    description:
      "Complete troubleshooting for no-display, random restarts, SMPS power failure, motherboard issues, and custom workstation builds.",
    highlights: [
      "Motherboard & SMPS testing",
      "CPU cooling & thermal repasting",
      "BIOS recovery & port repair",
    ],
    problemCategory: "Hardware Repair / No Power",
    icon: "Monitor",
  },
  {
    id: "laptop-repair",
    title: "Laptop Repair",
    subtitle: "All Major Brands Serviced",
    description:
      "Precision laptop servicing including FHD/IPS panel replacement, original battery & adapter replacement, hinge fabrication, and keyboard fixes.",
    highlights: [
      "Screen, keyboard & battery replacement",
      "DC jack & charging IC repair",
      "Hinge & body restoration",
    ],
    problemCategory: "Display / Screen Replacement",
    icon: "Laptop",
  },
  {
    id: "hardware-upgrade",
    title: "Hardware Upgrades",
    subtitle: "Speed Up Existing Systems",
    description:
      "Breathe new life into slow desktops and laptops with genuine NVMe/SATA SSD upgrades, DDR4/DDR5 RAM expansion, and GPU/PSU upgrades.",
    highlights: [
      "NVMe / SATA SSD OS migration",
      "Dual-channel RAM expansion",
      "Graphics card & power supply upgrades",
    ],
    problemCategory: "Slow Performance / SSD & RAM Upgrade",
    icon: "HardDriveUpload",
  },
  {
    id: "software-support",
    title: "Software Installation",
    subtitle: "Clean OS, Drivers & Utilities",
    description:
      "Fresh Windows/Linux OS installation, official chipset and GPU drivers, office productivity suites, and safe data backup/recovery.",
    highlights: [
      "Clean OS setup & driver tuning",
      "Data backup & partition setup",
      "Tally, Office & business tools",
    ],
    problemCategory: "Software, OS & Antivirus Support",
    icon: "AppWindow",
  },
  {
    id: "antivirus-security",
    title: "Antivirus & Security",
    subtitle: "Quick Heal · K7 · Net Protector",
    description:
      "Genuine single-PC and multi-user antivirus licensing, virus/ransomware cleanup, and real-time web protection for home and office.",
    highlights: [
      "Quick Heal Total Security",
      "K7 Total Security",
      "Net Protector (NPAV) Pro",
    ],
    problemCategory: "Software, OS & Antivirus Support",
    icon: "ShieldCheck",
  },
  {
    id: "maintenance",
    title: "Maintenance & AMC",
    subtitle: "Preventive Care for Home & Office",
    description:
      "Scheduled dust cleaning, thermal paste renewal, health checks, and Annual Maintenance Contracts (AMC) for offices, shops, and labs.",
    highlights: [
      "Deep internal dust & fan cleaning",
      "Drive health & temperature audit",
      "Priority office AMC support",
    ],
    problemCategory: "Annual Maintenance & General Checkup",
    icon: "Wrench",
  },
];

export const DEVICE_TYPES = [
  "Desktop PC",
  "Laptop",
  "Monitor / Display",
  "Custom Gaming Rig",
  "Printer / Accessories",
] as const;

export const PROBLEM_CATEGORIES = [
  "Hardware Repair / No Power",
  "Slow Performance / SSD & RAM Upgrade",
  "Display / Screen Replacement",
  "Software, OS & Antivirus Support",
  "Annual Maintenance & General Checkup",
  "Custom PC Build Quote",
] as const;
