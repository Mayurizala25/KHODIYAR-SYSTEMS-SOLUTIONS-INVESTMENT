"use client";

import { useEffect, useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import {
  DEFAULT_SITE_SETTINGS,
  parseOfferAnnouncements,
  type SiteSettings,
} from "@/features/settings/siteSettings";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

const ROTATE_INTERVAL_MS = 1000;

export function OffersBar({
  siteSettings = DEFAULT_SITE_SETTINGS,
}: {
  siteSettings?: SiteSettings;
}) {
  const activeOffers = useMemo(
    () =>
      parseOfferAnnouncements(
        siteSettings.homepageContent.offersAnnouncementsJson
      ).filter((offer) => offer.active && offer.text.trim().length > 0),
    [siteSettings.homepageContent.offersAnnouncementsJson]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex =
    activeOffers.length > 0 ? activeIndex % activeOffers.length : 0;

  useEffect(() => {
    if (activeOffers.length <= 1 || paused) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % activeOffers.length);
    }, ROTATE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [activeOffers.length, paused]);

  if (activeOffers.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Offers and Updates"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="relative overflow-hidden border-b border-brand-gold/45 bg-gradient-to-r from-[#FFF3D6] via-[#FFF9EC] to-[#FFF2D4] text-brand-charcoal shadow-2xs"
    >
      <Container>
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 py-2 sm:flex-nowrap sm:justify-between">
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-2.5 sm:flex-nowrap sm:justify-start">
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-red px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-white shadow-xs ring-1 ring-brand-red/20">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-gold-light"
              />
              <Sparkles className="h-3 w-3 text-brand-gold-light" />
              <span>OFFERS</span>
            </span>

            <div
              aria-live="polite"
              className="relative grid min-h-[1.25rem] min-w-0 flex-1 items-center overflow-hidden"
            >
              {activeOffers.map((offer, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <p
                    key={offer.id}
                    aria-hidden={!isActive}
                    className={cn(
                      "col-start-1 row-start-1 text-center text-xs font-bold leading-snug text-brand-charcoal transition-all duration-500 ease-out sm:text-left",
                      isActive
                        ? "translate-y-0 opacity-100"
                        : "pointer-events-none translate-y-2 opacity-0"
                    )}
                  >
                    <span className="bg-gradient-to-r from-brand-red via-brand-charcoal to-brand-charcoal bg-clip-text">
                      {offer.text.trim()}
                    </span>
                  </p>
                );
              })}
            </div>
          </div>

          {activeOffers.length > 1 && (
            <div className="flex shrink-0 items-center gap-1.5">
              {activeOffers.map((offer, idx) => (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show offer ${idx + 1}`}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                    idx === safeIndex
                      ? "w-4 bg-brand-red"
                      : "w-1.5 bg-brand-charcoal/25 hover:bg-brand-charcoal/50"
                  )}
                />
              ))}
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}
