import { Mail, MapPin, Phone } from "lucide-react";
import {
  buildGoogleMapsUrl,
  buildWhatsappBaseUrl,
  DEFAULT_SITE_SETTINGS,
  type SiteSettings,
} from "@/features/settings/siteSettings";
import { Container } from "@/components/ui/Container";
import { SocialIcons, WhatsAppIcon } from "@/components/ui/SocialIcons";

export function TopContactBar({
  siteSettings = DEFAULT_SITE_SETTINGS,
}: {
  siteSettings?: SiteSettings;
}) {
  const whatsappUrl = buildWhatsappBaseUrl(siteSettings.whatsappNumber);

  return (
    <div className="bg-brand-charcoal text-brand-white border-b border-brand-charcoal-light">
      <Container>
        <div className="flex items-center justify-between gap-3 py-1.5 text-[11px] sm:py-2 sm:text-xs">
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-brand-white/90">
            {siteSettings.primaryPhones.map((phone, index) => (
              <a
                key={phone}
                href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                className={
                  index === 0
                    ? "inline-flex items-center gap-1.5 font-medium hover:text-brand-gold transition-colors"
                    : "hidden sm:inline-flex items-center gap-1.5 font-medium hover:text-brand-gold transition-colors"
                }
              >
                <Phone className="h-3 w-3 text-brand-gold shrink-0 sm:h-3.5 sm:w-3.5" />
                <span>{phone}</span>
              </a>
            ))}
            <a
              href={`mailto:${siteSettings.email}`}
              className="hidden md:inline-flex items-center gap-1.5 font-medium hover:text-brand-gold transition-colors"
            >
              <Mail className="h-3.5 w-3.5 text-brand-gold shrink-0" />
              <span>{siteSettings.email}</span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
              <span>WhatsApp</span>
            </a>

            <a
              href={buildGoogleMapsUrl(siteSettings.address)}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden xl:inline-flex items-center gap-1.5 text-brand-white/80 hover:text-brand-gold transition-colors"
            >
              <MapPin className="h-3.5 w-3.5 text-brand-gold shrink-0" />
              <span className="truncate">{siteSettings.address}</span>
            </a>
          </div>

          <div className="ml-auto shrink-0 flex items-center gap-2.5 sm:gap-3">
            <SocialIcons facebookUrl={siteSettings.facebookUrl} instagramUrl={siteSettings.instagramUrl} />
          </div>
        </div>
      </Container>
    </div>
  );
}
