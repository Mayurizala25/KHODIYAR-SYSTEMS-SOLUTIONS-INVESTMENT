"use client";

import Image from "next/image";
import { ArrowRight, CheckCircle2, FileText, Youtube } from "lucide-react";
import { resolveSafeAssetSrc } from "@/features/settings/siteSettings";
import { useSiteSettings } from "@/components/cart/CartContext";
import { Container } from "@/components/ui/Container";
import { SafeImage } from "@/components/ui/SafeImage";
import { WhatsAppIcon } from "@/components/ui/SocialIcons";

const WHATSAPP_GROUP_URL =
  "https://chat.whatsapp.com/KyPox0xDedPGQ3uB8ojMKq?s=sh&p=a&iam=2";
const DEMAT_DOCUMENTS_URL = "https://www.angelone.in/open-demat-account";
const DEMAT_DOCUMENTS = [
  "Aadhaar Card",
  "PAN Card",
  "Bank Account Details",
  "Passbook & Cheque Book",
  "Signature",
  "Mobile Number",
  "Email ID",
] as const;

export function InvestmentBanner() {
  const siteSettings = useSiteSettings();
  const { homepageContent } = siteSettings;
  const angelOneLogo = resolveSafeAssetSrc(
    homepageContent.angelOneLogoImage,
    "/images/angel-one-logo.png"
  );
  const bannerImage = resolveSafeAssetSrc(
    homepageContent.investmentBannerImage,
    "/images/investment-banner.jpg"
  );
  const youtubeUrl =
    homepageContent.investmentYoutubeUrl ||
    "https://www.youtube.com/@Pareshmshingala007";
  const enquiryText = encodeURIComponent(
    `Hello Paresh Shingala, I want to enquire about opening a Demat Account with Angel One through KHODIYAR INVESTMENT.`
  );
  const enquiryUrl = `${siteSettings.investmentWhatsappUrl}?text=${enquiryText}`;

  return (
    <section className="px-2 py-4 sm:px-3 sm:py-6">
      <Container className="px-0">
        <div className="relative overflow-hidden rounded-2xl border border-[#f2d3b0] bg-[linear-gradient(115deg,#fff5e8_0%,#ffebd5_48%,#fff7ee_100%)] p-4 shadow-lg shadow-brand-charcoal/8 sm:rounded-3xl sm:p-6 lg:p-7">
          {/* Subtle decorative accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-red via-brand-gold to-brand-red/70"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-brand-red/5 blur-2xl"
          />

          <div className="relative grid items-center gap-5 lg:grid-cols-12 lg:gap-8">
            {/* Compact Photo Card (Left on Desktop, Top on Mobile) */}
            <div className="lg:col-span-5">
              <div className="mx-auto w-full max-w-[470px] overflow-hidden rounded-2xl bg-white p-1.5 shadow-md shadow-brand-charcoal/10 ring-1 ring-[#efd6b8] lg:mx-0">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-white">
                  <SafeImage
                    src={bannerImage}
                    alt="KHODIYAR INVESTMENT – Paresh Shingala Sub-Broker of Angel One"
                    fill
                    sizes="(max-width: 1024px) 94vw, 470px"
                    className="object-contain"
                  />
                </div>
              </div>
            </div>

            {/* Right Content Column */}
            <div className="min-w-0 space-y-4 lg:col-span-7">
              {/* Logos Pill */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-3 rounded-xl bg-white/95 px-3.5 py-2 shadow-2xs ring-1 ring-[#efd6b8]/80">
                  <Image
                    src={angelOneLogo}
                    alt="Angel One"
                    width={310}
                    height={96}
                    className="h-8 w-auto max-w-[36vw] object-contain sm:h-10"
                    unoptimized={/^https?:\/\//i.test(angelOneLogo)}
                  />
                  <span
                    aria-hidden="true"
                    className="h-6 w-px bg-brand-charcoal/15"
                  />
                  <Image
                    src="/images/khodiyar-logo.png"
                    alt="KHODIYAR"
                    width={120}
                    height={120}
                    className="h-8 w-auto object-contain sm:h-9"
                  />
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-red/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-red ring-1 ring-brand-red/15">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-red" />
                  Free Demat Opening
                </span>
              </div>

              {/* Capital Red Heading & Sub-Broker Subtitle */}
              <div className="border-l-[3px] border-brand-red pl-3.5 sm:pl-4">
                <h2 className="text-2xl font-extrabold uppercase leading-tight tracking-tight text-brand-red sm:text-[1.85rem]">
                  KHODIYAR INVESTMENT
                </h2>
                <p className="mt-1 text-sm font-bold text-brand-charcoal sm:text-[15px]">
                  Paresh Shingala – Sub-Broker of Angel One Ltd.
                </p>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-brand-charcoal/70 sm:text-[13px]">
                  {homepageContent.investmentSubtitle}
                </p>
              </div>

              {/* Balanced Action Buttons */}
              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
                <a
                  href={siteSettings.angelOneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="col-span-2 inline-flex h-10.5 items-center justify-center gap-2 rounded-xl bg-brand-red px-5 text-xs font-bold text-white shadow-sm shadow-brand-red/20 transition-all hover:-translate-y-0.5 hover:bg-brand-red-dark hover:shadow-md sm:col-span-1"
                >
                  <span>Open Demat Account</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>

                <a
                  href={enquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10.5 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white shadow-sm shadow-emerald-600/20 transition-all hover:-translate-y-0.5 hover:bg-emerald-700"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>WhatsApp</span>
                </a>

                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10.5 items-center justify-center gap-1.5 rounded-xl border border-brand-red/25 bg-white px-4 text-xs font-bold text-brand-red shadow-2xs transition-all hover:-translate-y-0.5 hover:border-brand-red hover:bg-brand-red hover:text-white"
                >
                  <Youtube className="h-4 w-4 shrink-0" />
                  <span>YouTube</span>
                </a>

                <a
                  href={WHATSAPP_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="col-span-2 inline-flex h-10.5 items-center justify-center gap-1.5 rounded-xl border border-emerald-600/25 bg-white px-3.5 text-xs font-bold text-emerald-700 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-emerald-600 hover:bg-emerald-50 sm:col-span-1"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Join Group</span>
                </a>

                {homepageContent.investmentGuideUrl && (
                  <a
                    href={homepageContent.investmentGuideUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="col-span-2 inline-flex h-10.5 items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-white px-3.5 text-xs font-bold text-brand-charcoal shadow-2xs transition-all hover:-translate-y-0.5 hover:border-brand-red hover:text-brand-red sm:col-span-1"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>{homepageContent.investmentGuideLabel}</span>
                  </a>
                )}
              </div>

              {/* Clean Documents Card */}
              <div className="rounded-xl border border-[#efd6b8] bg-white/95 p-3.5 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle/70 pb-2">
                  <a
                    href={DEMAT_DOCUMENTS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-brand-charcoal transition-colors hover:text-brand-red"
                  >
                    <FileText className="h-3.5 w-3.5 text-brand-red" />
                    <span className="underline decoration-brand-red/50 underline-offset-4">
                      Documents Required for Free Demat Account
                    </span>
                  </a>
                  <span className="text-[10px] font-semibold text-brand-charcoal/50">
                    {DEMAT_DOCUMENTS.length} items
                  </span>
                </div>
                <ul className="mt-2.5 flex flex-wrap gap-1.5">
                  {DEMAT_DOCUMENTS.map((document) => (
                    <li
                      key={document}
                      className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface-muted/70 px-2.5 py-1 text-[10px] font-semibold text-brand-charcoal/80 sm:text-[11px]"
                    >
                      <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-600" />
                      <span>{document}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
