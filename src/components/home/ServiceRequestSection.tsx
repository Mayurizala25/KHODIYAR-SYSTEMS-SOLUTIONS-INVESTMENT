"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { buildGoogleMapsUrl, buildWhatsappBaseUrl } from "@/features/settings/siteSettings";
import { DEVICE_TYPES, PROBLEM_CATEGORIES } from "@/features/services/data";
import { useSiteSettings } from "@/components/cart/CartContext";
import { Container } from "@/components/ui/Container";
import { SocialIcons, WhatsAppIcon } from "@/components/ui/SocialIcons";

export function ServiceRequestSection() {
  const siteSettings = useSiteSettings();
  const hc = siteSettings.homepageContent;
  const deviceTypes = hc.serviceFormDeviceTypes
    .split(/\r?\n/)
    .map((v) => v.trim())
    .filter(Boolean);
  const problemCategories = hc.serviceFormProblemCategories
    .split(/\r?\n/)
    .map((v) => v.trim())
    .filter(Boolean);
  const activeDeviceTypes = deviceTypes.length > 0 ? deviceTypes : [...DEVICE_TYPES];
  const activeProblemCategories =
    problemCategories.length > 0 ? problemCategories : [...PROBLEM_CATEGORIES];

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [deviceType, setDeviceType] = useState<string>(activeDeviceTypes[0]);
  const [problemCategory, setProblemCategory] = useState<string>(
    activeProblemCategories[0]
  );
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanMobile = mobile.trim();

    if (!cleanName || !cleanMobile) {
      setError("Please enter your Name and Mobile Number.");
      return;
    }

    setError("");

    const message = [
      hc.serviceFormWhatsappHeading,
      `Name: ${cleanName}`,
      `Mobile: ${cleanMobile}`,
      `Device Type: ${deviceType}`,
      `Problem Category: ${problemCategory}`,
      `Problem Description: ${description.trim() || "Not specified"}`,
    ].join("\n");

    const whatsappUrl = `${buildWhatsappBaseUrl(siteSettings.whatsappNumber)}?text=${encodeURIComponent(
      message
    )}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section id="service-request" className="px-2 pb-3 pt-2 sm:px-3 sm:pb-4 sm:pt-3">
      <Container>
        <div className="relative isolate overflow-hidden rounded-2xl bg-[linear-gradient(115deg,#171719_0%,#242124_54%,#a70d15_100%)] p-4 shadow-lg shadow-brand-charcoal/15 sm:rounded-3xl sm:p-5 lg:p-6">
          <div aria-hidden="true" className="pointer-events-none absolute -right-8 top-0 h-full w-1/3 -skew-x-12 bg-brand-red/30" />
          <div className="relative grid items-center gap-4 lg:grid-cols-12 lg:gap-5">
            <div className="lg:col-span-3">
              <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Get In <span className="text-[#ef1520]">Touch</span>
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                {siteSettings.homepageContent.contactSectionSubtitle}
              </p>
              <div className="mt-4 hidden lg:block">
                <span className="inline-block h-1 w-12 rounded-full bg-brand-gold" />
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid gap-2.5 rounded-xl bg-white p-3 shadow-xl sm:grid-cols-2 sm:p-4 lg:col-span-6"
              noValidate
            >
              <div>
                <label htmlFor="req-name" className="sr-only">
                  Your Name
                </label>
                <input
                  id="req-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={hc.serviceFormNamePlaceholder}
                  className="h-9 w-full rounded-md border border-border-subtle bg-brand-white px-3 text-xs text-brand-charcoal placeholder:text-brand-charcoal/45 focus:border-brand-red focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="req-mobile" className="sr-only">
                  Mobile Number
                </label>
                <input
                  id="req-mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder={hc.serviceFormMobilePlaceholder}
                  className="h-9 w-full rounded-md border border-border-subtle bg-brand-white px-3 text-xs text-brand-charcoal placeholder:text-brand-charcoal/45 focus:border-brand-red focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="req-device" className="sr-only">
                  Device Type
                </label>
                <select
                  id="req-device"
                  value={deviceType}
                  onChange={(e) => setDeviceType(e.target.value)}
                  className="h-9 w-full rounded-md border border-border-subtle bg-brand-white px-3 text-xs text-brand-charcoal focus:border-brand-red focus:outline-none"
                >
                  {activeDeviceTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="req-category" className="sr-only">
                  Problem Category
                </label>
                <select
                  id="req-category"
                  value={problemCategory}
                  onChange={(e) => setProblemCategory(e.target.value)}
                  className="h-9 w-full rounded-md border border-border-subtle bg-brand-white px-3 text-xs text-brand-charcoal focus:border-brand-red focus:outline-none"
                >
                  {activeProblemCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="req-description" className="sr-only">
                  Problem Description
                </label>
                <textarea
                  id="req-description"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={hc.serviceFormDescriptionPlaceholder}
                  className="w-full rounded-md border border-border-subtle bg-brand-white px-3 py-2 text-xs text-brand-charcoal placeholder:text-brand-charcoal/45 focus:border-brand-red focus:outline-none"
                />
              </div>

              {error && (
                <p className="sm:col-span-2 text-xs font-medium text-brand-red">
                  {error}
                </p>
              )}

              <div className="sm:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-brand-red px-5 py-2.5 text-xs font-semibold text-brand-white shadow-xs transition-colors hover:bg-brand-red-dark cursor-pointer"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>{siteSettings.homepageContent.serviceRequestButtonLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>

            <div className="space-y-3 rounded-xl bg-white/10 p-3.5 text-xs backdrop-blur-xs ring-1 ring-white/15 sm:p-4 lg:col-span-3">
              <div className="space-y-1.5">
                {Array.from(
                  new Set(
                    [
                      ...siteSettings.primaryPhones,
                      ...siteSettings.supportPhones,
                    ].filter(Boolean)
                  )
                ).map((phone) => (
                  <a
                    key={phone}
                    href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                    className="flex items-center gap-2 font-semibold text-white transition-colors hover:text-red-200"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0 text-red-300" />
                    <span>{phone}</span>
                  </a>
                ))}
              </div>

              <div className="space-y-1.5 border-t border-white/15 pt-2.5">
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
                    className="flex items-center gap-2 break-all font-semibold text-white transition-colors hover:text-red-200"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0 text-red-300" />
                    <span>{email}</span>
                  </a>
                ))}
              </div>

              <a
                href={buildGoogleMapsUrl(siteSettings.address)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 border-t border-white/15 pt-2.5 font-medium leading-snug text-white/90 transition-colors hover:text-red-200"
              >
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-300" />
                <span>{siteSettings.address}</span>
              </a>

              <div className="border-t border-white/15 pt-2.5">
                <SocialIcons
                  facebookUrl={siteSettings.facebookUrl}
                  instagramUrl={siteSettings.instagramUrl}
                  itemClassName="bg-white/10 text-white"
                />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
