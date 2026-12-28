import {
  DEFAULT_SITE_SETTINGS,
  type SiteSettings,
} from "@/features/settings/siteSettings";
import { Container } from "@/components/ui/Container";
import { SocialIcons } from "@/components/ui/SocialIcons";

export function TopContactBar({
  siteSettings = DEFAULT_SITE_SETTINGS,
}: {
  siteSettings?: SiteSettings;
}) {
  return (
    <div className="border-b border-brand-charcoal-light bg-brand-charcoal text-brand-white">
      <Container>
        <div className="flex h-8.5 items-center justify-between gap-4 sm:h-9">
          <p className="min-w-0 truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-white/90 sm:text-[11px]">
            <span className="text-brand-gold">{siteSettings.businessName}</span>
            <span className="mx-2 text-brand-white/30">·</span>
            <span>{siteSettings.businessTagline}</span>
          </p>

          <div className="shrink-0">
            <SocialIcons
              facebookUrl={siteSettings.facebookUrl}
              instagramUrl={siteSettings.instagramUrl}
            />
          </div>
        </div>
      </Container>
    </div>
  );
}
