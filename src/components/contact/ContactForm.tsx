"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { buildWhatsappBaseUrl } from "@/features/settings/siteSettings";
import { useSiteSettings } from "@/components/cart/CartContext";
import { WhatsAppIcon } from "@/components/ui/SocialIcons";

export function ContactForm() {
  const siteSettings = useSiteSettings();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const cleanName = name.trim();
    const cleanMobile = mobile.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanMobile) {
      setError("Please enter your name and mobile number.");
      return;
    }

    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!cleanMessage) {
      setError("Please enter your message.");
      return;
    }

    setError("");

    const lines = [
      "*KHODIYAR Contact Enquiry*",
      `Name: ${cleanName}`,
      `Mobile: ${cleanMobile}`,
      cleanEmail ? `Email: ${cleanEmail}` : null,
      `Message: ${cleanMessage}`,
    ].filter(Boolean);

    const whatsappUrl = `${buildWhatsappBaseUrl(siteSettings.whatsappNumber)}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;

    setLastWhatsappUrl(whatsappUrl);
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border-subtle bg-brand-white shadow-xs">
      <div className="h-1 w-full bg-gradient-to-r from-brand-red via-brand-gold to-brand-red" />

      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-red">
              Direct WhatsApp Enquiry
            </p>
            <h2 className="mt-1 text-lg font-extrabold tracking-tight text-brand-charcoal sm:text-xl">
              Send Us a Message
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
            <WhatsAppIcon className="h-3.5 w-3.5" />
            Instant WhatsApp
          </span>
        </div>

        <p className="mt-1.5 text-xs leading-relaxed text-brand-charcoal/70">
          Fill in your details below. Clicking submit opens WhatsApp with your
          message pre-filled—nothing is stored in a database.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5" noValidate>
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="mb-1 block text-xs font-semibold text-brand-charcoal"
              >
                Name <span className="text-brand-red">*</span>
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="h-10 w-full rounded-md border border-border-subtle bg-surface-muted/50 px-3 text-xs text-brand-charcoal placeholder:text-brand-charcoal/45 transition-colors focus:border-brand-red focus:bg-brand-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="contact-mobile"
                className="mb-1 block text-xs font-semibold text-brand-charcoal"
              >
                Mobile <span className="text-brand-red">*</span>
              </label>
              <input
                id="contact-mobile"
                name="mobile"
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="10-digit mobile number"
                className="h-10 w-full rounded-md border border-border-subtle bg-surface-muted/50 px-3 text-xs text-brand-charcoal placeholder:text-brand-charcoal/45 transition-colors focus:border-brand-red focus:bg-brand-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="mb-1 block text-xs font-semibold text-brand-charcoal"
            >
              Email <span className="text-[11px] font-normal text-brand-charcoal/50">(optional)</span>
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-10 w-full rounded-md border border-border-subtle bg-surface-muted/50 px-3 text-xs text-brand-charcoal placeholder:text-brand-charcoal/45 transition-colors focus:border-brand-red focus:bg-brand-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="mb-1 block text-xs font-semibold text-brand-charcoal"
            >
              Message <span className="text-brand-red">*</span>
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help you? (Hardware enquiry, PC build, laptop repair, or investment info)"
              className="w-full resize-none rounded-md border border-border-subtle bg-surface-muted/50 px-3 py-2.5 text-xs text-brand-charcoal placeholder:text-brand-charcoal/45 transition-colors focus:border-brand-red focus:bg-brand-white focus:outline-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-md border border-brand-red/25 bg-brand-red/5 px-3 py-2 text-xs font-medium text-brand-red"
            >
              {error}
            </p>
          )}

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-brand-red px-5 text-xs font-semibold text-brand-white shadow-xs transition-colors hover:bg-brand-red-dark sm:w-auto cursor-pointer"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Send via WhatsApp
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <span className="text-[11px] text-brand-charcoal/60">
              WhatsApp: {siteSettings.primaryPhones[0] ?? siteSettings.whatsappNumber}
            </span>
          </div>

          {lastWhatsappUrl && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-800">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                WhatsApp window opened with your message.
              </span>
              <a
                href={lastWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline underline-offset-2 hover:text-emerald-950"
              >
                Open again
              </a>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
