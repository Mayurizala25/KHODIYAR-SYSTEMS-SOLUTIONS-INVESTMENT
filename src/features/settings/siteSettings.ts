import { BRAND } from "@/config/brand";
import {
  CUSTOMER_NAV_ITEMS,
  FOOTER_CATEGORIES,
  FOOTER_QUICK_LINKS,
  type HeaderNavItem,
} from "@/config/navigation";
import { DEFAULT_STORE_GST_SETTINGS } from "@/config/pricing";
import { DEVICE_TYPES, PROBLEM_CATEGORIES } from "@/features/services/data";
import type { Database } from "@/lib/supabase/database.types";

export interface SimpleNavLink {
  label: string;
  href: string;
}

export type HomepageSectionId =
  | "hero"
  | "hot_selling"
  | "categories"
  | "investment"
  | "services"
  | "service_request";

export interface HomepageSectionConfig {
  id: HomepageSectionId;
  label: string;
  visible: boolean;
}

export interface InvestmentBenefitItem {
  title: string;
  desc: string;
}

export interface ComputerSellingItem {
  id: string;
  name: string;
  description: string;
  mrp: number;
  image: string;
  href: string;
}

export const DEFAULT_COMPUTER_SELLING_ITEMS: ComputerSellingItem[] = [
  {
    id: "office-desktop",
    name: "Office & Business Desktop PC",
    description:
      "Reliable Intel Core desktop with fast SSD storage, 8GB RAM, and clean cabinet setup for everyday office and billing work.",
    mrp: 24999,
    image: "/images/products/monitor.jpg",
    href: "/products",
  },
  {
    id: "home-study-pc",
    name: "Home & Study Complete Setup",
    description:
      "Balanced all-purpose computer built for online classes, browsing, MS Office, and smooth multitasking with warranty support.",
    mrp: 32999,
    image: "/images/products/cabinet.jpg",
    href: "/products",
  },
  {
    id: "gaming-workstation-pc",
    name: "Performance Gaming & Creator PC",
    description:
      "High-performance custom desktop engineered with dedicated graphics, NVMe SSD, and dual-channel RAM for gaming and editing.",
    mrp: 54999,
    image: "/images/hero-setup.jpg",
    href: "/products",
  },
];

export const DEFAULT_HOMEPAGE_SECTIONS: HomepageSectionConfig[] = [
  { id: "hero", label: "Hero Banner Slides", visible: true },
  { id: "hot_selling", label: "Hot Selling Products", visible: true },
  { id: "categories", label: "Our Categories", visible: true },
  { id: "investment", label: "Angel One Investment Banner", visible: true },
  { id: "services", label: "Our Services", visible: true },
  { id: "service_request", label: "Service Request & Contact Form", visible: true },
];

export const DEFAULT_INVESTMENT_BENEFITS: InvestmentBenefitItem[] = [
  {
    title: "Easy Digital Onboarding",
    desc: "Step-by-step guided account opening assistance.",
  },
  {
    title: "Stocks, Mutual Funds & IPOs",
    desc: "Explore market products in one convenient platform.",
  },
  {
    title: "Regulated Platform",
    desc: "SEBI-registered broking & depository services.",
  },
  {
    title: "Local Personal Support",
    desc: "Direct help from the KHODIYAR team in Rajkot.",
  },
];

export interface HomepageContent {
  logoImage: string;
  headerNavJson: string;
  footerQuickLinksHeading: string;
  footerQuickLinksText: string;
  footerCategoriesHeading: string;
  footerCategoriesText: string;
  footerContactHeading: string;
  footerWhatsappLabel: string;
  footerCopyrightText: string;
  homepageSectionsJson: string;
  hotSellingViewAllLabel: string;
  categoriesTitle: string;
  categoriesViewAllLabel: string;
  heroPrimaryHref: string;
  heroSecondaryHref: string;
  angelOneLogoImage: string;
  investmentBannerImage: string;
  investmentYoutubeUrl: string;
  investmentSubtitle: string;
  investmentBenefitsJson: string;
  investmentDisclaimer: string;
  investmentGuideUrl: string;
  investmentGuideLabel: string;
  servicesLinkLabel: string;
  servicesWhatsappLabel: string;
  serviceRequestButtonLabel: string;
  serviceFormNamePlaceholder: string;
  serviceFormMobilePlaceholder: string;
  serviceFormDescriptionPlaceholder: string;
  serviceFormDeviceTypes: string;
  serviceFormProblemCategories: string;
  serviceFormWhatsappHeading: string;
  heroEyebrow: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroTitleHighlight: string;
  heroSubtitle: string;
  heroImage: string;
  componentsImage: string;
  servicesImage: string;
  slide2Eyebrow: string;
  slide2TitleLine1: string;
  slide2TitleLine2: string;
  slide2TitleHighlight: string;
  slide2Subtitle: string;
  slide3Eyebrow: string;
  slide3TitleLine1: string;
  slide3TitleLine2: string;
  slide3TitleHighlight: string;
  slide3Subtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  hotSellingTitle: string;
  investmentBadge: string;
  investmentTitle: string;
  investmentPartner: string;
  investmentDocuments: string;
  servicesTitle: string;
  servicesTechImage: string;
  service1Title: string;
  service1Description: string;
  service2Title: string;
  service2Description: string;
  service3Title: string;
  service3Description: string;
  service4Title: string;
  service4Description: string;
  servicesCardTitle: string;
  servicesCardSubtitle: string;
  contactSectionTitle: string;
  contactSectionSubtitle: string;
  aboutTitle: string;
  aboutAccent: string;
  aboutImage: string;
  aboutBadgeText: string;
  aboutVisionTitle: string;
  aboutVisionText: string;
  aboutMissionTitle: string;
  aboutMissionText: string;
  aboutServicesTitle: string;
  aboutSupportTitle: string;
  aboutSupportSubtitle: string;
  aboutReasons: string;
  aboutCtaLabel: string;
  aboutImageCaption: string;
  aboutWhyTitle: string;
  aboutWhySubtitle: string;
  aboutShowSupportSection: string;
  aboutShowWhySection: string;
  contactTitlePrefix: string;
  contactIntro: string;
  contactMapTitle: string;
  contactMapButtonLabel: string;
  contactShowMap: string;
  investmentPageTitle: string;
  investmentPageSubtitle: string;
  cablesBadge: string;
  cablesTitle: string;
  cablesTitleHighlight: string;
  cablesSubtitle: string;
  privacyPolicyBadge: string;
  privacyPolicyTitle: string;
  privacyPolicyBody: string;
  termsBadge: string;
  termsTitle: string;
  termsBody: string;
  deliveryChargeLabel: string;
  paymentPolicyNote: string;
  computerSellingTitle: string;
  computerSellingItemsJson: string;
  offersAnnouncementsJson: string;
}

export interface OfferAnnouncement {
  id: string;
  text: string;
  active: boolean;
}

export const DEFAULT_OFFER_ANNOUNCEMENTS: OfferAnnouncement[] = [
  {
    id: "default-offer-1",
    text: "Special Deals on Custom PCs, SSDs & Accessories — Contact us on WhatsApp for today's best price!",
    active: true,
  },
];

export interface SiteSettings {
  id: string;
  gstRatePercent: number;
  isPriceInclusive: boolean;
  businessName: string;
  businessTagline: string;
  businessDescription: string;
  primaryPhones: string[];
  supportPhones: string[];
  whatsappNumber: string;
  email: string;
  address: string;
  facebookUrl: string;
  instagramUrl: string;
  businessHours: string;
  investmentContactPerson: string;
  investmentWhatsappDisplay: string;
  investmentWhatsappUrl: string;
  angelOneUrl: string;
  homepageContent: HomepageContent;
}

export const DEFAULT_HOMEPAGE_CONTENT: HomepageContent = {
  logoImage: BRAND.logoSrc,
  headerNavJson: JSON.stringify(CUSTOMER_NAV_ITEMS, null, 2),
  footerQuickLinksHeading: "Quick Links",
  footerQuickLinksText: FOOTER_QUICK_LINKS.map((l) => `${l.label} | ${l.href}`).join("\n"),
  footerCategoriesHeading: "Product Categories",
  footerCategoriesText: FOOTER_CATEGORIES.map((l) => `${l.label} | ${l.href}`).join("\n"),
  footerContactHeading: "Contact Us",
  footerWhatsappLabel: "Chat on WhatsApp",
  footerCopyrightText: "All Rights Reserved.",
  homepageSectionsJson: JSON.stringify(DEFAULT_HOMEPAGE_SECTIONS),
  hotSellingViewAllLabel: "View All",
  categoriesTitle: "Our Categories",
  categoriesViewAllLabel: "View All Products",
  heroPrimaryHref: "/products",
  heroSecondaryHref: "/services",
  angelOneLogoImage: "/images/angel-one-logo.png",
  investmentBannerImage: "/images/investment-banner.jpg",
  investmentYoutubeUrl: "https://www.youtube.com/@Pareshmshingala007",
  investmentSubtitle:
    "Guided Demat & Mutual Fund account opening support from our local team.",
  investmentBenefitsJson: JSON.stringify(DEFAULT_INVESTMENT_BENEFITS, null, 2),
  investmentDisclaimer:
    "Investments in securities and mutual funds are subject to market risks. Read all related documents carefully before investing.",
  investmentGuideUrl: "",
  investmentGuideLabel: "Download Guide",
  servicesLinkLabel: "Get Expert Support",
  servicesWhatsappLabel: "Chat on WhatsApp",
  serviceRequestButtonLabel: "Send via WhatsApp",
  serviceFormNamePlaceholder: "Your Name *",
  serviceFormMobilePlaceholder: "Mobile Number *",
  serviceFormDescriptionPlaceholder: "Describe your computer issue or upgrade requirement...",
  serviceFormDeviceTypes: DEVICE_TYPES.join("\n"),
  serviceFormProblemCategories: PROBLEM_CATEGORIES.join("\n"),
  serviceFormWhatsappHeading: "*KHODIYAR Service Request*",
  heroEyebrow: "Computer",
  heroTitleLine1: "Build Your",
  heroTitleLine2: "",
  heroTitleHighlight: "Future.",
  heroSubtitle: "Premium Computer Hardware, Sales and Technical Support",
  heroImage: "/images/hero-setup.jpg",
  componentsImage: "/images/products/gpu.jpg",
  servicesImage: "/images/services-technician.jpg",
  slide2Eyebrow: "Processors · Motherboards · GPUs",
  slide2TitleLine1: "Genuine Components.",
  slide2TitleLine2: "Peak ",
  slide2TitleHighlight: "Performance.",
  slide2Subtitle:
    "Authorized hardware pricing with expert custom PC assembly in Rajkot",
  slide3Eyebrow: "Desktop & Laptop Experts",
  slide3TitleLine1: "Fast Diagnostics.",
  slide3TitleLine2: "Trusted ",
  slide3TitleHighlight: "Repairs.",
  slide3Subtitle:
    "Chip-level repair, NVMe upgrades, and enterprise IT maintenance",
  heroPrimaryCta: "Shop Now",
  heroSecondaryCta: "Our Services",
  hotSellingTitle: "Hot Selling Products",
  investmentBadge: "FREE DEMAT ACCOUNT OPENING",
  investmentTitle: "KHODIYAR Investment",
  investmentPartner: "Partner: Angel One",
  investmentDocuments:
    "Aadhaar Card\nPAN Card\nBank Account Details\nPassbook & Cancelled Cheque\nSignature\nMobile Number\nEmail ID",
  servicesTitle: "Our Services",
  servicesTechImage: "/images/services-technician.jpg",
  service1Title: "Desktop Repair",
  service1Description: "Chip-level diagnostics, SMPS, motherboard & display fixes.",
  service2Title: "Laptop Repair",
  service2Description: "Screen, battery, hinge, keyboard & motherboard servicing.",
  service3Title: "Hardware Upgrade",
  service3Description: "NVMe SSD, DDR4/DDR5 RAM, GPU & thermal performance boosts.",
  service4Title: "Software & Antivirus Support",
  service4Description: "Licensed OS setup, drivers, data backup & endpoint security.",
  servicesCardTitle: "Request a Service",
  servicesCardSubtitle: "Get help with your computer issue.",
  contactSectionTitle: "Get in Touch",
  contactSectionSubtitle:
    "Have a question or repair need? Fill the service request form and send directly on WhatsApp.",
  aboutTitle: "Technology that works for",
  aboutAccent: "you.",
  aboutImage: "/images/contact-devices.jpg",
  aboutBadgeText: "Here for your next solution",
  aboutVisionTitle: "Make technology feel within reach.",
  aboutVisionText: "To be a trusted local destination where people can find the right technology, get practical guidance and move forward with confidence.",
  aboutMissionTitle: "Useful solutions, thoughtful support.",
  aboutMissionText: "Help customers choose, maintain and get more from their technology through dependable products, hands-on service and responsive support.",
  aboutServicesTitle: "Our Services",
  aboutSupportTitle: "Our Support",
  aboutSupportSubtitle:
    "Speak with our team about a product, repair, upgrade or service enquiry.",
  aboutReasons:
    "Hardware, repairs and support in one familiar place\nPractical help to choose products that fit your needs\nLocal service and direct contact with our Rajkot team\nSupport across computers, software and everyday technology",
  aboutCtaLabel: "Get in touch",
  aboutImageCaption: "Your local technology partner",
  aboutWhyTitle: "Why Choose Us",
  aboutWhySubtitle: "Technology is easier when you have a local team to turn to.",
  aboutShowSupportSection: "true",
  aboutShowWhySection: "true",
  contactTitlePrefix: "Visit or message",
  contactIntro: "Reach our store for computer hardware, custom builds, repair & IT support, or investment enquiries.",
  contactMapTitle: "Find KHODIYAR",
  contactMapButtonLabel: "Open in Google Maps",
  contactShowMap: "true",
  investmentPageTitle: "Demat & Investment Support",
  investmentPageSubtitle:
    "Explore Angel One Demat & Mutual Fund account opening assistance with our local team in Rajkot.",
  cablesBadge: "KHODIYAR Cable Store",
  cablesTitle: "The right connection",
  cablesTitleHighlight: "starts here.",
  cablesSubtitle:
    "Everyday essentials for your PC, phone, monitor and network. Find a cable that fits, with clear pricing and dependable local support.",
  privacyPolicyBadge: "Legal",
  privacyPolicyTitle: "Privacy Policy",
  privacyPolicyBody:
    "KHODIYAR respects customer privacy. Detailed privacy terms will be published prior to production launch.",
  termsBadge: "Legal",
  termsTitle: "Terms & Conditions",
  termsBody:
    "KHODIYAR hardware warranty, service repair, and investment disclaimer terms will be published prior to production launch.",
  deliveryChargeLabel: "Free",
  paymentPolicyNote: "Cash on Delivery · GST invoice included",
  computerSellingTitle: "Computer Selling",
  computerSellingItemsJson: JSON.stringify(DEFAULT_COMPUTER_SELLING_ITEMS, null, 2),
  offersAnnouncementsJson: JSON.stringify(DEFAULT_OFFER_ANNOUNCEMENTS),
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: "default",
  gstRatePercent: DEFAULT_STORE_GST_SETTINGS.ratePercent,
  isPriceInclusive: DEFAULT_STORE_GST_SETTINGS.isPriceInclusive,
  businessName: BRAND.name,
  businessTagline: BRAND.tagline,
  businessDescription: BRAND.shortDescription,
  primaryPhones: [...BRAND.contact.primaryPhones],
  supportPhones: [...BRAND.contact.supportPhones],
  whatsappNumber: BRAND.contact.whatsappNumber,
  email: BRAND.contact.email,
  address: BRAND.contact.address,
  facebookUrl: "https://www.facebook.com/nilesh.shingala.7",
  instagramUrl: "https://www.instagram.com/khodiyarsystemsolution/",
  businessHours:
    "Please call or message us on WhatsApp to confirm current shop timings before visiting.",
  investmentContactPerson: BRAND.investmentEnquiry.contactPerson,
  investmentWhatsappDisplay: BRAND.investmentEnquiry.whatsappDisplay,
  investmentWhatsappUrl: BRAND.investmentEnquiry.whatsappUrl,
  angelOneUrl: BRAND.externalLinks.angelOne,
  homepageContent: DEFAULT_HOMEPAGE_CONTENT,
};

type StoreSettingsRow = Database["public"]["Tables"]["store_settings"]["Row"];

function normalizeStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  return value.map((item) => String(item).trim()).filter(Boolean);
}

export function parseHeaderNavJson(raw?: string): HeaderNavItem[] {
  if (!raw?.trim()) return CUSTOMER_NAV_ITEMS;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return CUSTOMER_NAV_ITEMS;
    const valid = parsed
      .filter(
        (item): item is { label: string; href: string; children?: unknown } =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as { label?: unknown }).label === "string" &&
          typeof (item as { href?: unknown }).href === "string" &&
          Boolean((item as { label: string }).label.trim()) &&
          Boolean((item as { href: string }).href.trim())
      )
      .map((item) => {
        const children = Array.isArray(item.children)
          ? item.children
              .filter(
                (c): c is { label: string; href: string } =>
                  Boolean(c) &&
                  typeof c === "object" &&
                  typeof (c as { label?: unknown }).label === "string" &&
                  typeof (c as { href?: unknown }).href === "string" &&
                  Boolean((c as { label: string }).label.trim()) &&
                  Boolean((c as { href: string }).href.trim())
              )
              .map((c) => ({ label: c.label.trim(), href: c.href.trim() }))
          : undefined;
        return {
          label: item.label.trim(),
          href: item.href.trim(),
          ...(children && children.length > 0 ? { children } : {}),
        };
      });
    return valid.length > 0 ? valid : CUSTOMER_NAV_ITEMS;
  } catch {
    return CUSTOMER_NAV_ITEMS;
  }
}

export function parseSimpleNavLinks(
  raw: string | undefined,
  fallback: readonly SimpleNavLink[]
): SimpleNavLink[] {
  if (!raw?.trim()) return [...fallback];
  const links = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [labelPart, hrefPart] = line.split("|").map((s) => s.trim());
      return labelPart && hrefPart ? { label: labelPart, href: hrefPart } : null;
    })
    .filter((item): item is SimpleNavLink => Boolean(item));
  return links.length > 0 ? links : [...fallback];
}

const VALID_SECTION_IDS = new Set<HomepageSectionId>(
  DEFAULT_HOMEPAGE_SECTIONS.map((s) => s.id)
);

export function parseHomepageSections(raw?: string): HomepageSectionConfig[] {
  if (!raw?.trim()) return DEFAULT_HOMEPAGE_SECTIONS;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return DEFAULT_HOMEPAGE_SECTIONS;
    const seen = new Set<HomepageSectionId>();
    const result: HomepageSectionConfig[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const obj = item as { id?: unknown; visible?: unknown };
      if (typeof obj.id !== "string" || !VALID_SECTION_IDS.has(obj.id as HomepageSectionId)) {
        continue;
      }
      const id = obj.id as HomepageSectionId;
      if (seen.has(id)) continue;
      seen.add(id);
      const def = DEFAULT_HOMEPAGE_SECTIONS.find((s) => s.id === id)!;
      result.push({ id, label: def.label, visible: obj.visible !== false });
    }
    for (const def of DEFAULT_HOMEPAGE_SECTIONS) {
      if (!seen.has(def.id)) result.push(def);
    }
    return result;
  } catch {
    return DEFAULT_HOMEPAGE_SECTIONS;
  }
}

export function parseInvestmentBenefits(raw?: string): InvestmentBenefitItem[] {
  if (!raw?.trim()) return DEFAULT_INVESTMENT_BENEFITS;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return DEFAULT_INVESTMENT_BENEFITS;
    const valid = parsed
      .filter(
        (item): item is { title: string; desc: string } =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as { title?: unknown }).title === "string" &&
          typeof (item as { desc?: unknown }).desc === "string" &&
          Boolean((item as { title: string }).title.trim())
      )
      .map((item) => ({ title: item.title.trim(), desc: item.desc.trim() }));
    return valid.length > 0 ? valid : DEFAULT_INVESTMENT_BENEFITS;
  } catch {
    return DEFAULT_INVESTMENT_BENEFITS;
  }
}

function normalizeHomepageContent(value: unknown): HomepageContent {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return DEFAULT_HOMEPAGE_CONTENT;
  }
  const obj = value as Record<string, unknown>;
  const pick = (key: keyof HomepageContent) => {
    const val = obj[key];
    return typeof val === "string" && val.trim()
      ? val.trim()
      : DEFAULT_HOMEPAGE_CONTENT[key];
  };

  return {
    logoImage: pick("logoImage"),
    headerNavJson: pick("headerNavJson"),
    footerQuickLinksHeading: pick("footerQuickLinksHeading"),
    footerQuickLinksText: pick("footerQuickLinksText"),
    footerCategoriesHeading: pick("footerCategoriesHeading"),
    footerCategoriesText: pick("footerCategoriesText"),
    footerContactHeading: pick("footerContactHeading"),
    footerWhatsappLabel: pick("footerWhatsappLabel"),
    footerCopyrightText: pick("footerCopyrightText"),
    homepageSectionsJson: pick("homepageSectionsJson"),
    hotSellingViewAllLabel: pick("hotSellingViewAllLabel"),
    categoriesTitle: pick("categoriesTitle"),
    categoriesViewAllLabel: pick("categoriesViewAllLabel"),
    heroPrimaryHref: pick("heroPrimaryHref"),
    heroSecondaryHref: pick("heroSecondaryHref"),
    angelOneLogoImage: pick("angelOneLogoImage"),
    investmentBannerImage: pick("investmentBannerImage"),
    investmentYoutubeUrl: pick("investmentYoutubeUrl"),
    investmentSubtitle: pick("investmentSubtitle"),
    investmentBenefitsJson: pick("investmentBenefitsJson"),
    investmentDisclaimer: pick("investmentDisclaimer"),
    investmentGuideUrl:
      typeof obj.investmentGuideUrl === "string"
        ? obj.investmentGuideUrl.trim()
        : DEFAULT_HOMEPAGE_CONTENT.investmentGuideUrl,
    investmentGuideLabel: pick("investmentGuideLabel"),
    servicesLinkLabel: pick("servicesLinkLabel"),
    servicesWhatsappLabel: pick("servicesWhatsappLabel"),
    serviceRequestButtonLabel: pick("serviceRequestButtonLabel"),
    serviceFormNamePlaceholder: pick("serviceFormNamePlaceholder"),
    serviceFormMobilePlaceholder: pick("serviceFormMobilePlaceholder"),
    serviceFormDescriptionPlaceholder: pick("serviceFormDescriptionPlaceholder"),
    serviceFormDeviceTypes: pick("serviceFormDeviceTypes"),
    serviceFormProblemCategories: pick("serviceFormProblemCategories"),
    serviceFormWhatsappHeading: pick("serviceFormWhatsappHeading"),
    heroEyebrow: pick("heroEyebrow"),
    heroTitleLine1: pick("heroTitleLine1"),
    heroTitleLine2: pick("heroTitleLine2"),
    heroTitleHighlight: pick("heroTitleHighlight"),
    heroSubtitle: pick("heroSubtitle"),
    heroImage: pick("heroImage"),
    componentsImage: pick("componentsImage"),
    servicesImage: pick("servicesImage"),
    slide2Eyebrow: pick("slide2Eyebrow"),
    slide2TitleLine1: pick("slide2TitleLine1"),
    slide2TitleLine2: pick("slide2TitleLine2"),
    slide2TitleHighlight: pick("slide2TitleHighlight"),
    slide2Subtitle: pick("slide2Subtitle"),
    slide3Eyebrow: pick("slide3Eyebrow"),
    slide3TitleLine1: pick("slide3TitleLine1"),
    slide3TitleLine2: pick("slide3TitleLine2"),
    slide3TitleHighlight: pick("slide3TitleHighlight"),
    slide3Subtitle: pick("slide3Subtitle"),
    heroPrimaryCta: pick("heroPrimaryCta"),
    heroSecondaryCta: pick("heroSecondaryCta"),
    hotSellingTitle: pick("hotSellingTitle"),
    investmentBadge: pick("investmentBadge"),
    investmentTitle: pick("investmentTitle"),
    investmentPartner: pick("investmentPartner"),
    investmentDocuments: pick("investmentDocuments"),
    servicesTitle: pick("servicesTitle"),
    servicesTechImage: pick("servicesTechImage"),
    service1Title: pick("service1Title"),
    service1Description: pick("service1Description"),
    service2Title: pick("service2Title"),
    service2Description: pick("service2Description"),
    service3Title: pick("service3Title"),
    service3Description: pick("service3Description"),
    service4Title: pick("service4Title"),
    service4Description: pick("service4Description"),
    servicesCardTitle: pick("servicesCardTitle"),
    servicesCardSubtitle: pick("servicesCardSubtitle"),
    contactSectionTitle: pick("contactSectionTitle"),
    contactSectionSubtitle: pick("contactSectionSubtitle"),
    aboutTitle: pick("aboutTitle"),
    aboutAccent: pick("aboutAccent"),
    aboutImage: pick("aboutImage"),
    aboutBadgeText: pick("aboutBadgeText"),
    aboutVisionTitle: pick("aboutVisionTitle"),
    aboutVisionText: pick("aboutVisionText"),
    aboutMissionTitle: pick("aboutMissionTitle"),
    aboutMissionText: pick("aboutMissionText"),
    aboutServicesTitle: pick("aboutServicesTitle"),
    aboutSupportTitle: pick("aboutSupportTitle"),
    aboutSupportSubtitle: pick("aboutSupportSubtitle"),
    aboutReasons: pick("aboutReasons"),
    aboutCtaLabel: pick("aboutCtaLabel"),
    aboutImageCaption: pick("aboutImageCaption"),
    aboutWhyTitle: pick("aboutWhyTitle"),
    aboutWhySubtitle: pick("aboutWhySubtitle"),
    aboutShowSupportSection: pick("aboutShowSupportSection"),
    aboutShowWhySection: pick("aboutShowWhySection"),
    contactTitlePrefix: pick("contactTitlePrefix"),
    contactIntro: pick("contactIntro"),
    contactMapTitle: pick("contactMapTitle"),
    contactMapButtonLabel: pick("contactMapButtonLabel"),
    contactShowMap: pick("contactShowMap"),
    investmentPageTitle: pick("investmentPageTitle"),
    investmentPageSubtitle: pick("investmentPageSubtitle"),
    cablesBadge: pick("cablesBadge"),
    cablesTitle: pick("cablesTitle"),
    cablesTitleHighlight: pick("cablesTitleHighlight"),
    cablesSubtitle: pick("cablesSubtitle"),
    privacyPolicyBadge: pick("privacyPolicyBadge"),
    privacyPolicyTitle: pick("privacyPolicyTitle"),
    privacyPolicyBody: pick("privacyPolicyBody"),
    termsBadge: pick("termsBadge"),
    termsTitle: pick("termsTitle"),
    termsBody: pick("termsBody"),
    deliveryChargeLabel: pick("deliveryChargeLabel"),
    paymentPolicyNote: pick("paymentPolicyNote"),
    computerSellingTitle: pick("computerSellingTitle"),
    computerSellingItemsJson: pick("computerSellingItemsJson"),
    offersAnnouncementsJson: pick("offersAnnouncementsJson"),
  };
}

export function parseOfferAnnouncements(raw?: string): OfferAnnouncement[] {
  if (!raw?.trim()) return DEFAULT_OFFER_ANNOUNCEMENTS;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return DEFAULT_OFFER_ANNOUNCEMENTS;
    return parsed
      .filter(
        (item): item is Partial<OfferAnnouncement> =>
          Boolean(item) && typeof item === "object"
      )
      .map((item, idx) => ({
        id:
          typeof item.id === "string" && item.id.trim()
            ? item.id.trim()
            : `offer-${idx + 1}`,
        text: typeof item.text === "string" ? item.text : "",
        active: item.active !== false,
      }));
  } catch {
    return DEFAULT_OFFER_ANNOUNCEMENTS;
  }
}

export function parseComputerSellingItems(raw?: string): ComputerSellingItem[] {
  if (!raw?.trim()) return DEFAULT_COMPUTER_SELLING_ITEMS;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return DEFAULT_COMPUTER_SELLING_ITEMS;
    const valid = parsed
      .filter(
        (item): item is Partial<ComputerSellingItem> =>
          Boolean(item) && typeof item === "object"
      )
      .map((item, idx) => ({
        id:
          typeof item.id === "string" && item.id.trim()
            ? item.id.trim()
            : `computer-${idx + 1}`,
        name:
          typeof item.name === "string" && item.name.trim()
            ? item.name.trim()
            : DEFAULT_COMPUTER_SELLING_ITEMS[idx]?.name ?? "Desktop Computer",
        description:
          typeof item.description === "string" && item.description.trim()
            ? item.description.trim()
            : DEFAULT_COMPUTER_SELLING_ITEMS[idx]?.description ?? "",
        mrp:
          typeof item.mrp === "number" && Number.isFinite(item.mrp) && item.mrp >= 0
            ? item.mrp
            : DEFAULT_COMPUTER_SELLING_ITEMS[idx]?.mrp ?? 0,
        image:
          typeof item.image === "string" && item.image.trim()
            ? item.image.trim()
            : DEFAULT_COMPUTER_SELLING_ITEMS[idx]?.image ?? "/images/hero-setup.jpg",
        href:
          typeof item.href === "string" && item.href.trim()
            ? item.href.trim()
            : "/products",
      }))
      .slice(0, 3);
    return valid.length === 3 ? valid : DEFAULT_COMPUTER_SELLING_ITEMS;
  } catch {
    return DEFAULT_COMPUTER_SELLING_ITEMS;
  }
}

export function mapStoreSettingsRow(
  row: Partial<StoreSettingsRow> | null | undefined
): SiteSettings {
  if (!row) return DEFAULT_SITE_SETTINGS;

  return {
    id: row.id ?? "default",
    gstRatePercent:
      row.gst_rate_percent !== undefined
        ? Number(row.gst_rate_percent)
        : DEFAULT_SITE_SETTINGS.gstRatePercent,
    isPriceInclusive:
      row.is_price_inclusive ?? DEFAULT_SITE_SETTINGS.isPriceInclusive,
    businessName: row.business_name?.trim() || DEFAULT_SITE_SETTINGS.businessName,
    businessTagline:
      row.business_tagline?.trim() || DEFAULT_SITE_SETTINGS.businessTagline,
    businessDescription:
      row.business_description?.trim() ||
      DEFAULT_SITE_SETTINGS.businessDescription,
    primaryPhones: normalizeStringArray(
      row.primary_phones,
      DEFAULT_SITE_SETTINGS.primaryPhones
    ),
    supportPhones: normalizeStringArray(
      row.support_phones,
      DEFAULT_SITE_SETTINGS.supportPhones
    ),
    whatsappNumber:
      row.whatsapp_number?.trim() || DEFAULT_SITE_SETTINGS.whatsappNumber,
    email: row.email?.trim() || DEFAULT_SITE_SETTINGS.email,
    address: row.address?.trim() || DEFAULT_SITE_SETTINGS.address,
    facebookUrl: row.facebook_url?.trim() || DEFAULT_SITE_SETTINGS.facebookUrl,
    instagramUrl: row.instagram_url?.trim() || DEFAULT_SITE_SETTINGS.instagramUrl,
    businessHours:
      row.business_hours?.trim() || DEFAULT_SITE_SETTINGS.businessHours,
    investmentContactPerson:
      row.investment_contact_person?.trim() ||
      DEFAULT_SITE_SETTINGS.investmentContactPerson,
    investmentWhatsappDisplay:
      row.investment_whatsapp_display?.trim() ||
      DEFAULT_SITE_SETTINGS.investmentWhatsappDisplay,
    investmentWhatsappUrl:
      row.investment_whatsapp_url?.trim() ||
      DEFAULT_SITE_SETTINGS.investmentWhatsappUrl,
    angelOneUrl: row.angel_one_url?.trim() || DEFAULT_SITE_SETTINGS.angelOneUrl,
    homepageContent: normalizeHomepageContent(row.homepage_content),
  };
}

export function buildWhatsappBaseUrl(whatsappNumber: string): string {
  const digits = whatsappNumber.replace(/\D/g, "");
  return `https://wa.me/${digits || BRAND.contact.whatsappNumber}`;
}

export function buildGoogleMapsUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

export function resolveSafeAssetSrc(
  src: string | undefined,
  fallback: string = BRAND.logoSrc
): string {
  const value = src?.trim();
  if (!value) return fallback;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    if (
      url.protocol === "https:" &&
      url.hostname.endsWith(".supabase.co") &&
      url.pathname.startsWith("/storage/v1/object/public/")
    ) {
      return value;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

