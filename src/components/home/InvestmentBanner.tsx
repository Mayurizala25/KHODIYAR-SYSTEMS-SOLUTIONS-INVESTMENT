"use client";

import Image from "next/image";
import { ArrowRight, FileText } from "lucide-react";
import { resolveSafeAssetSrc } from "@/features/settings/siteSettings";
import { useSiteSettings } from "@/components/cart/CartContext";
import { Container } from "@/components/ui/Container";
import { WhatsAppIcon } from "@/components/ui/SocialIcons";

const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/KyPox0xDedPGQ3uB8ojMKq?s=sh&p=a&iam=2";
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
  const enquiryText = encodeURIComponent(
    `Hello Paresh Bhai, I want to enquire about opening a Demat Account with Angel One through ${siteSettings.businessName} Investment.`
  );
  const enquiryUrl = `${siteSettings.investmentWhatsappUrl}?text=${enquiryText}`;

  return (
    <section className="px-2 py-2 sm:px-3 sm:py-3">
      <Container className="px-0">
        <div className="relative overflow-hidden rounded-2xl border border-[#f4d5b4] bg-[linear-gradient(110deg,#fff0dc_0%,#ffe6cc_52%,#fff4e8_100%)] p-4 shadow-md shadow-brand-charcoal/10 sm:rounded-3xl sm:px-7 sm:py-5">
          <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full border-[18px] border-brand-red/5 sm:h-72 sm:w-72" />
          <div className="relative grid items-center gap-4 sm:grid-cols-[1fr_auto] sm:gap-7">
            <div className="flex min-w-0 flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
              <div className="flex shrink-0 items-center gap-3 sm:gap-4">
                <Image
                  src={angelOneLogo}
                  alt="Angel One"
                  width={310}
                  height={96}
                  className="h-14 w-auto max-w-[42vw] object-contain sm:h-[4.5rem]"
                  unoptimized={/^https?:\/\//i.test(angelOneLogo)}
                />
                <span aria-hidden="true" className="h-10 w-px bg-brand-charcoal/15" />
                <Image
                  src="/images/khodiyar-logo.png"
                  alt="KHODIYAR Courier Services"
                  width={220}
                  height={90}
                  className="h-10 w-auto max-w-[32vw] object-contain sm:h-12"
                />
              </div>
              <div className="min-w-0 border-l-2 border-brand-red pl-3 sm:pl-4">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-red sm:text-[11px]">{homepageContent.investmentBadge}</p>
                <h2 className="mt-1 text-xl font-extrabold leading-tight tracking-tight text-brand-charcoal sm:text-2xl lg:text-3xl">
                  {homepageContent.investmentTitle}
                </h2>
                <p className="mt-1 max-w-xl text-xs font-medium leading-relaxed text-brand-charcoal/75 sm:text-sm">
                  {homepageContent.investmentPartner} — {homepageContent.investmentSubtitle}
                </p>
                <a
                  href={siteSettings.angelOneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 rounded-lg bg-brand-red px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-brand-red-dark"
                >
                  Open Demat Account <ArrowRight className="h-4 w-4" />
                </a>
                <div className="mt-3">
                  <a
                    href={DEMAT_DOCUMENTS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-extrabold text-brand-charcoal underline decoration-brand-red/60 underline-offset-4 hover:text-brand-red"
                  >
                    Free Demat Account Opening – Documents Required
                  </a>
                  <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] font-medium text-brand-charcoal/75 sm:text-[11px]">
                    {DEMAT_DOCUMENTS.map((document) => (
                      <li key={document} className="flex items-start gap-1.5">
                        <span aria-hidden="true" className="mt-1 h-1 w-1 shrink-0 rounded-full bg-brand-red" />
                        {document}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="grid gap-2 sm:min-w-[250px] sm:max-w-[290px]">
              <a
                href={enquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-red px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-brand-red/20 transition hover:-translate-y-0.5 hover:bg-brand-red-dark"
              >
                <WhatsAppIcon className="h-5 w-5 shrink-0" />
                <span className="text-left leading-tight">WhatsApp Enquiry<br />Paresh Bhai</span>
              </a>
              <div className="grid grid-cols-1 gap-2">
                <a
                  href={WHATSAPP_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white bg-white/90 px-2.5 py-2.5 text-[11px] font-bold text-brand-charcoal shadow-sm transition hover:text-emerald-700"
                >
                  <WhatsAppIcon className="h-4 w-4 text-emerald-600" /> WhatsApp Group
                </a>
              </div>
              {homepageContent.investmentGuideUrl && (
                <a
                  href={homepageContent.investmentGuideUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold text-brand-charcoal/70 underline decoration-brand-charcoal/25 underline-offset-2 hover:text-brand-red"
                >
                  <FileText className="h-3.5 w-3.5" /> {homepageContent.investmentGuideLabel}
                </a>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
