import type { Metadata } from "next";
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { buildWhatsappBaseUrl } from "@/features/settings/siteSettings";
import { getSiteSettings } from "@/features/settings/siteSettings.server";
import { Container } from "@/components/ui/Container";
import { SocialIcons, WhatsAppIcon } from "@/components/ui/SocialIcons";
import { ContactForm } from "@/components/contact/ContactForm";


export const metadata: Metadata = {
  title: "Contact Us | KHODIYAR Rajkot",
  description:
    "Contact KHODIYAR in Rajkot for computer hardware, sales, repair services, and investment enquiries.",
};

function toTelHref(phone: string) {
  return `tel:${phone.replace(/\s+/g, "")}`;
}

export default async function ContactPage() {
  const siteSettings = await getSiteSettings();
  const whatsappUrl = buildWhatsappBaseUrl(siteSettings.whatsappNumber);
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    siteSettings.address
  )}`;
  const mapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    siteSettings.address
  )}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="bg-brand-white text-brand-charcoal">
      {/* Hero / Brand Intro */}
      <section className="relative overflow-hidden border-b border-border-subtle bg-brand-white">
        <div className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full border-[44px] border-brand-gold/10" />
        <Container className="relative py-8 sm:py-10 lg:py-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h1 className="text-[1.85rem] font-extrabold leading-[1.14] tracking-tight sm:text-[2.4rem]">
                {siteSettings.homepageContent.contactTitlePrefix}{" "}
                <span className="text-brand-red">{siteSettings.businessName}.</span>
              </h1>
              <p className="mt-3 text-[13px] leading-6 text-brand-charcoal/75 sm:text-sm">
                {siteSettings.businessDescription} {siteSettings.homepageContent.contactIntro}
              </p>
            </div>

          </div>
        </Container>
      </section>

      {/* Main Contact Details + Form */}
      <section className="bg-surface-muted/60 py-8 sm:py-10 lg:py-12">
        <Container>
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            {/* Left Column: Business Details */}
            <div className="space-y-4 lg:col-span-5">
              {/* Shop Address Card */}
              <div className="rounded-xl border border-border-subtle bg-brand-white p-5 shadow-xs">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-brand-red">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-charcoal/55">
                      Shop Address · Rajkot
                    </p>
                    <address className="mt-1 not-italic text-xs font-semibold leading-relaxed text-brand-charcoal sm:text-[13px]">
                      {siteSettings.address}
                    </address>
                    <a
                      href={mapsSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-red hover:underline"
                    >
                      Get Directions on Google Maps
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Phone Numbers & WhatsApp Card */}
              <div className="rounded-xl border border-border-subtle bg-brand-white p-5 shadow-xs">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-gold/15 text-brand-charcoal">
                    <Phone className="h-4 w-4 text-brand-red" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-charcoal/55">
                        Sales &amp; General Phones
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-brand-charcoal sm:text-[13px]">
                        {siteSettings.primaryPhones.map((phone, idx) => (
                          <span key={phone} className="inline-flex items-center gap-2">
                            {idx > 0 && (
                              <span className="text-brand-charcoal/30">|</span>
                            )}
                            <a
                              href={toTelHref(phone)}
                              className="transition-colors hover:text-brand-red"
                            >
                              {phone}
                            </a>
                          </span>
                        ))}
                      </div>
                    </div>

                    {siteSettings.supportPhones.length > 0 && (
                      <div className="border-t border-border-subtle pt-3">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-charcoal/55">
                          Support Phones
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-brand-charcoal sm:text-[13px]">
                          {siteSettings.supportPhones.map((phone, idx) => (
                            <span key={phone} className="inline-flex items-center gap-2">
                              {idx > 0 && (
                                <span className="text-brand-charcoal/30">|</span>
                              )}
                              <a
                                href={toTelHref(phone)}
                                className="transition-colors hover:text-brand-red"
                              >
                                {phone}
                              </a>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="border-t border-border-subtle pt-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-charcoal/55">
                        WhatsApp Support
                      </p>
                      <div className="mt-1.5 flex flex-col gap-1.5">
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                        >
                          <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            Hardware &amp; Services WhatsApp
                          </span>
                        </a>
                        <a
                          href={siteSettings.investmentWhatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                        >
                          <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            Investment ({siteSettings.investmentContactPerson}):{" "}
                            {siteSettings.investmentWhatsappDisplay}
                          </span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 border-t border-border-subtle pt-3"><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-charcoal/55">Follow KHODIYAR</p><SocialIcons facebookUrl={siteSettings.facebookUrl} instagramUrl={siteSettings.instagramUrl} itemClassName="bg-surface-muted text-brand-charcoal" /></div>
              </div>

              {/* Email & Business Hours Card */}
              <div className="rounded-xl border border-border-subtle bg-brand-white p-5 shadow-xs">
                <div className="space-y-3.5">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-red/10 text-brand-red">
                      <Mail className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-charcoal/55">
                        Email Addresses
                      </p>
                      <div className="mt-1 space-y-1">
                        {Array.from(
                          new Set(
                            [siteSettings.email, "Paresh.shingala5@gmail.com"].filter(
                              Boolean
                            )
                          )
                        ).map((email) => (
                          <a
                            key={email}
                            href={`mailto:${email}`}
                            className="block break-all text-xs font-semibold text-brand-charcoal transition-colors hover:text-brand-red sm:text-[13px]"
                          >
                            {email}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 border-t border-border-subtle pt-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-gold/15 text-brand-charcoal">
                      <Clock className="h-4 w-4 text-brand-red" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-charcoal/55">
                        Business Hours
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-brand-charcoal/80">
                        {siteSettings.businessHours}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Contact Form */}
            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </Container>
      </section>

      {/* Google Maps Location Section */}
      {siteSettings.homepageContent.contactShowMap !== "false" && (
      <section className="border-t border-border-subtle bg-brand-white py-8 sm:py-10">
        <Container>
          <div className="overflow-hidden rounded-xl border border-border-subtle bg-brand-white shadow-xs">
            <div className="flex flex-col justify-between gap-3 border-b border-border-subtle px-5 py-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-red">
                  Store Location
                </p>
                <h2 className="mt-0.5 text-base font-extrabold tracking-tight text-brand-charcoal sm:text-lg">
                  {siteSettings.homepageContent.contactMapTitle}
                </h2>
              </div>
              <a
                href={mapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md border border-brand-red/30 bg-brand-red/5 px-3.5 text-xs font-semibold text-brand-red transition-colors hover:bg-brand-red hover:text-brand-white"
              >
                {siteSettings.homepageContent.contactMapButtonLabel}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="relative h-[280px] w-full bg-surface-muted sm:h-[340px]">
              <iframe
                title={`${siteSettings.businessName} Location Map`}
                src={mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
                allowFullScreen
              />
            </div>
          </div>
        </Container>
      </section>
      )}
    </div>
  );
}
