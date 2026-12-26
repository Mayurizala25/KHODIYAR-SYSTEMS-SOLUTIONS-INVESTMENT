export const BRAND = {
  name: "KHODIYAR",
  tagline: "SYSTEMS · SOLUTIONS · INVESTMENT",
  shortDescription:
    "Your Trusted Partner for Computer Hardware, IT Services and Investments.",
  logoSrc: "/images/khodiyar-logo.png",
  colors: {
    red: "#B5121B",
    gold: "#D9A52B",
    charcoal: "#20232A",
    white: "#FFFFFF",
  },
  contact: {
    primaryPhones: ["+91 88666 45313"],
    supportPhones: [],
    whatsappNumber: "919824472049",
    whatsappDisplay: "+91 98244 72049",
    address:
      "Atlantis Hill, SF 33, Raiya Dhar Road, Near Ramapir Chowkdi, Rajkot - 360007",
    shortAddress: "Rajkot - 360007",
    email: "info@khodiyarsystems.com",
  },
  externalLinks: {
    angelOne: "https://angel-one.onelink.me/Wjgr/8u7rkdm9",
    gmailSignup: "https://accounts.google.com/signup",
    whatsappBase: "https://wa.me/919824472049",
    investmentWhatsapp: "https://wa.me/917016636711",
  },
  investmentEnquiry: {
    contactPerson: "Nilesh Bhai",
    whatsappDisplay: "+91 70166 36711",
    whatsappUrl: "https://wa.me/917016636711",
  },
  socials: [
    { label: "Facebook", href: "https://www.facebook.com/nilesh.shingala.7", icon: "facebook" },
    { label: "Instagram", href: "https://www.instagram.com/khodiyarsystemsolution/", icon: "instagram" },
  ],
  divisions: [
    {
      id: "hardware",
      name: "Computer Hardware",
      shortLabel: "Hardware Store",
      href: "/products",
      description: "Components, peripherals, and custom PC hardware e-commerce.",
    },
    {
      id: "services",
      name: "Sales & Repair Services",
      shortLabel: "Sales & Repair",
      href: "/services",
      description: "Desktop/laptop sales, diagnostics, upgrades, and IT repair.",
    },
    {
      id: "investment",
      name: "KHODIYAR Investment",
      shortLabel: "Investment",
      href: "/investment",
      description: "Structured wealth, advisory, and Demat investment services.",
    },
  ],
} as const;
