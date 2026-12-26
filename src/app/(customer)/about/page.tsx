import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Cpu,
  Headset,
  MapPin,
  MonitorCog,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { buildWhatsappBaseUrl } from "@/features/settings/siteSettings";
import { getSiteSettings } from "@/features/settings/siteSettings.server";
import { Container } from "@/components/ui/Container";
import { SafeImage } from "@/components/ui/SafeImage";


export const metadata: Metadata = {
  title: "About KHODIYAR | Systems, Solutions & Investment",
  description:
    "Get to know KHODIYAR in Rajkot: computer hardware, sales and repair services, software support, and investment services.",
};

const services = [
  {
    icon: Cpu,
    title: "Computer Hardware",
    description:
      "Components, computers, peripherals and accessories for home, office and custom builds.",
  },
  {
    icon: Wrench,
    title: "Sales & Repair",
    description:
      "Desktop and laptop diagnostics, repairs, maintenance and hardware upgrades.",
  },
  {
    icon: MonitorCog,
    title: "Software & Security",
    description:
      "Operating system setup, drivers, data backup and licensed antivirus support.",
  },
  {
    icon: Building2,
    title: "Investment Services",
    description:
      "Investment guidance and support for customers exploring wealth and Demat services.",
  },
];

const reasons = [
  "Hardware, repairs and support in one familiar place",
  "Practical help to choose products that fit your needs",
  "Local service and direct contact with our Rajkot team",
  "Support across computers, software and everyday technology",
];

export default async function AboutPage() {
  const siteSettings = await getSiteSettings();
  const content = siteSettings.homepageContent;
  const primaryPhone = siteSettings.primaryPhones[0] ?? "";
  const whatsappUrl = buildWhatsappBaseUrl(siteSettings.whatsappNumber);
  const customReasons = content.aboutReasons
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const activeReasons = customReasons.length > 0 ? customReasons : reasons;
  const showSupportSection = content.aboutShowSupportSection !== "false";
  const showWhySection = content.aboutShowWhySection !== "false";

  return (
    <div className="bg-white text-brand-charcoal">
      <section className="relative overflow-hidden border-b border-border-subtle bg-white">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border-[52px] border-brand-gold/10" />
        <Container className="relative py-8 sm:py-11 lg:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-[1.04fr_.96fr] lg:gap-12">
            <div>
              <h1 className="max-w-xl text-[2rem] font-extrabold leading-[1.13] tracking-tight sm:text-[2.65rem]">
                {siteSettings.homepageContent.aboutTitle}{" "}<span className="text-brand-red">{siteSettings.homepageContent.aboutAccent}</span>
              </h1>
              <p className="mt-4 max-w-xl text-[13px] leading-6 text-brand-charcoal/70 sm:text-sm">
                {siteSettings.businessDescription} From computer hardware and dependable
                repair services to software support and investment services,{" "}
                {siteSettings.businessName} brings useful solutions together for people and
                businesses in Rajkot.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  href="/contact"
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-brand-red px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-red-dark"
                >
                  {content.aboutCtaLabel} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {primaryPhone && (
                  <a
                    href={`tel:${primaryPhone.replaceAll(" ", "")}`}
                    className="inline-flex h-10 items-center rounded-md border border-border-subtle px-4 text-xs font-semibold text-brand-charcoal transition hover:border-brand-gold"
                  >
                    Call {primaryPhone}
                  </a>
                )}
              </div>

              <div className="mt-6 flex max-w-xl items-start gap-3 border-t border-border-subtle pt-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-red/7 text-brand-red">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[.14em] text-brand-charcoal/45">
                    Visit us in Rajkot
                  </p>
                  <address className="mt-1 text-xs not-italic leading-5 text-brand-charcoal/75">
                    {siteSettings.address}
                  </address>
                </div>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[590px] lg:ml-auto">
              <div className="absolute -bottom-3 -left-3 right-8 top-8 rounded-2xl border border-brand-gold/70" />
              <div className="relative aspect-[1.38] overflow-hidden rounded-2xl bg-surface-muted shadow-lg">
                <SafeImage
                  src={content.aboutImage}
                  alt="Computer and mobile devices arranged at a technology workspace"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-contain"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-charcoal/75 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-4 p-4 sm:p-5">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[.18em] text-brand-gold-light">
                      {siteSettings.businessTagline}
                    </p>
                    <p className="mt-1 text-sm font-bold text-white sm:text-base">
                      {content.aboutImageCaption}
                    </p>
                  </div>
                  <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur sm:flex">
                    <Sparkles className="h-4 w-4" />
                  </span>
                </div>
              </div>
              <div className="absolute -right-2 top-4 flex items-center gap-2 rounded-lg border border-border-subtle bg-white px-3 py-2 shadow-md sm:-right-3 sm:top-6">
                <BadgeCheck className="h-4 w-4 text-brand-gold" />
                <span className="text-[10px] font-bold text-brand-charcoal">{content.aboutBadgeText}</span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-8 sm:py-10">
        <div className="grid gap-3 md:grid-cols-2">
          <article className="relative overflow-hidden rounded-xl border border-border-subtle bg-white p-5 sm:p-6">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-brand-gold/10" />
            <p className="relative text-[10px] font-bold uppercase tracking-[.18em] text-brand-gold">Our Vision</p>
            <h2 className="relative mt-2 text-lg font-bold tracking-tight">{siteSettings.homepageContent.aboutVisionTitle}</h2>
            <p className="relative mt-2 max-w-xl text-xs leading-5 text-brand-charcoal/65">
              {siteSettings.homepageContent.aboutVisionText}
            </p>
          </article>
          <article className="relative overflow-hidden rounded-xl border border-brand-red/15 bg-[#fffafa] p-5 sm:p-6">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-brand-red/5" />
            <p className="relative text-[10px] font-bold uppercase tracking-[.18em] text-brand-red">Our Mission</p>
            <h2 className="relative mt-2 text-lg font-bold tracking-tight">{siteSettings.homepageContent.aboutMissionTitle}</h2>
            <p className="relative mt-2 max-w-xl text-xs leading-5 text-brand-charcoal/65">
              {siteSettings.homepageContent.aboutMissionText}
            </p>
          </article>
        </div>

        <section className="mt-9 sm:mt-11" aria-labelledby="services-heading">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.18em] text-brand-red">What we do</p>
              <h2 id="services-heading" className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">{siteSettings.homepageContent.aboutServicesTitle}</h2>
            </div>
            <span className="mb-1 hidden h-1 w-14 rounded-full bg-brand-gold sm:block" />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {services.map(({ icon: Icon, title, description }) => (
              <article key={title} className="rounded-xl border border-border-subtle bg-white p-4 transition hover:border-brand-gold/70 hover:shadow-sm">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-muted text-brand-red">
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="mt-3 text-xs font-bold">{title}</h3>
                <p className="mt-1.5 text-[11px] leading-[1.65] text-brand-charcoal/60">{description}</p>
              </article>
            ))}
          </div>
        </section>

        {(showSupportSection || showWhySection) && (
        <section className="mt-9 grid gap-4 sm:mt-11 lg:grid-cols-[.85fr_1.15fr]" aria-label="Customer support and why choose KHODIYAR">
          {showSupportSection && (
          <article className="rounded-xl bg-brand-charcoal p-5 text-white sm:p-6">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-brand-gold-light">
              <Headset className="h-4 w-4" />
            </span>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-[.18em] text-brand-gold-light">We’re here to help</p>
            <h2 className="mt-1 text-lg font-bold">{content.aboutSupportTitle}</h2>
            <p className="mt-2 text-xs leading-5 text-white/65">
              {content.aboutSupportSubtitle}
            </p>
            <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
              {siteSettings.supportPhones.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone.replaceAll(" ", "")}`}
                  className="block text-xs font-semibold text-white hover:text-brand-gold-light"
                >
                  {phone}
                </a>
              ))}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-gold-light hover:text-white"
              >
                Message {siteSettings.businessName} <ArrowRight className="h-3 w-3" />
              </a>
            </div>
          </article>
          )}

          {showWhySection && (
          <article className="rounded-xl border border-border-subtle bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2 text-brand-red"><ShieldCheck className="h-4 w-4" /><p className="text-[10px] font-bold uppercase tracking-[.18em]">The KHODIYAR difference</p></div>
            <h2 className="mt-2 text-lg font-extrabold tracking-tight">{content.aboutWhyTitle}</h2>
            <p className="mt-1 text-xs leading-5 text-brand-charcoal/60">{content.aboutWhySubtitle}</p>
            <ul className="mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2">
              {activeReasons.map((reason) => (
                <li key={reason} className="flex items-start gap-2 text-[11px] leading-[1.6] text-brand-charcoal/75">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-gold/15 text-brand-red"><BadgeCheck className="h-3 w-3" /></span>
                  {reason}
                </li>
              ))}
            </ul>
          </article>
          )}
        </section>
        )}
      </Container>
    </div>
  );
}
