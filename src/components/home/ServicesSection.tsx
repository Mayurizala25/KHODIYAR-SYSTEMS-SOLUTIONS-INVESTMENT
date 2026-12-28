"use client";

import Link from "next/link";
import {
  ArrowRight,
  HardDriveUpload,
  Headset,
  Laptop,
  Printer,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import { buildWhatsappBaseUrl } from "@/features/settings/siteSettings";
import { useSiteSettings } from "@/components/cart/CartContext";
import { Container } from "@/components/ui/Container";
import { WhatsAppIcon } from "@/components/ui/SocialIcons";
import { cn } from "@/lib/utils";

const HOMEPAGE_SERVICES = [
  {
    id: "desktop-laptop-repair",
    title: "Desktop & Laptop Repair",
    description: "Diagnostics, screen, battery, motherboard & power fixes.",
    icon: Laptop,
  },
  {
    id: "hardware-upgrade",
    title: "Hardware Upgrade",
    description: "NVMe SSD, DDR4/DDR5 RAM, GPU & thermal performance boosts.",
    icon: HardDriveUpload,
  },
  {
    id: "software-antivirus-support",
    title: "Software & Antivirus Support",
    description: "Licensed OS setup, drivers, data backup & endpoint security.",
    icon: ShieldCheck,
  },
  {
    id: "remote-service-available",
    title: "Remote Service Available",
    description: "Fast online troubleshooting, software setup & tech support.",
    icon: Wifi,
  },
  {
    id: "printer-sales-services",
    title: "Printer Sales & Services",
    description: "New printers, cartridge refilling, installation & repair.",
    icon: Printer,
  },
] as const;

export function ServicesSection() {
  const siteSettings = useSiteSettings();
  const content = siteSettings.homepageContent;
  const quickServiceMsg = encodeURIComponent(
    `Hello ${siteSettings.businessName} Team, I would like to request technical support / repair service.`
  );

  return (
    <section className="bg-gradient-to-b from-white via-[#fffafa] to-[#fff1f1] px-2 py-5 sm:px-3 sm:py-7">
      <Container className="px-0">
        <div className="mb-4 flex items-center justify-center gap-3 sm:mb-5 sm:gap-4">
          <span aria-hidden="true" className="hidden h-px w-16 bg-brand-red/40 sm:block" />
          <h2 className="text-center text-2xl font-extrabold tracking-tight text-brand-charcoal sm:text-3xl">
            {content.servicesTitle.split(" ").slice(0, -1).join(" ")} <span className="text-brand-red">{content.servicesTitle.split(" ").slice(-1)}</span>
          </h2>
          <span aria-hidden="true" className="hidden h-px w-16 bg-brand-red/40 sm:block" />
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-5">
          {HOMEPAGE_SERVICES.map((service, idx) => {
            const Icon = service.icon;
            return (
              <Link
                key={service.id}
                href="/contact"
                className={cn(
                  "group flex min-h-28 flex-col items-center justify-center rounded-xl border border-border-subtle bg-white px-3 py-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-brand-red/40 hover:shadow-md sm:min-h-32 sm:rounded-2xl sm:px-4",
                  idx === HOMEPAGE_SERVICES.length - 1 && "col-span-2 sm:col-span-1"
                )}
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-red/10 text-brand-red transition group-hover:bg-brand-red group-hover:text-white sm:h-12 sm:w-12">
                  <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                </span>
                <h3 className="mt-2.5 text-xs font-extrabold leading-snug text-brand-charcoal sm:mt-3 sm:text-sm">
                  {service.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-brand-charcoal/60 sm:text-[11px]">
                  {service.description}
                </p>
              </Link>
            );
          })}
        </div>

        <div className="mt-3 flex flex-col items-center justify-between gap-2 rounded-xl border border-brand-red/10 bg-white/80 px-4 py-3 shadow-xs sm:flex-row sm:px-5">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <Headset className="hidden h-5 w-5 text-brand-red sm:block" />
            <div>
              <p className="text-xs font-extrabold text-brand-charcoal">{content.servicesCardTitle}</p>
              <p className="mt-0.5 text-[11px] text-brand-charcoal/65">{content.servicesCardSubtitle}</p>
            </div>
          </div>
          <a
            href={`${buildWhatsappBaseUrl(siteSettings.whatsappNumber)}?text=${quickServiceMsg}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
          >
            <WhatsAppIcon className="h-4 w-4" />
            {content.servicesWhatsappLabel}
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </Container>
    </section>
  );
}
