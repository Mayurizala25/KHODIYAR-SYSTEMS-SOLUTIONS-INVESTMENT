import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { FOOTER_CATEGORIES, FOOTER_QUICK_LINKS } from "@/config/navigation";
import {
  buildWhatsappBaseUrl,
  buildGoogleMapsUrl,
  DEFAULT_SITE_SETTINGS,
  parseSimpleNavLinks,
  type SiteSettings,
} from "@/features/settings/siteSettings";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import { SocialIcons, WhatsAppIcon } from "@/components/ui/SocialIcons";

export function CustomerFooter({
  siteSettings = DEFAULT_SITE_SETTINGS,
}: {
  siteSettings?: SiteSettings;
}) {
  const whatsappUrl = buildWhatsappBaseUrl(siteSettings.whatsappNumber);
  const content = siteSettings.homepageContent;
  const quickLinks = parseSimpleNavLinks(content.footerQuickLinksText, FOOTER_QUICK_LINKS);
  const categoryLinks = parseSimpleNavLinks(content.footerCategoriesText, FOOTER_CATEGORIES);

  return (
    <footer className="border-t-2 border-brand-gold bg-brand-charcoal text-brand-white">
      <Container className="py-8 sm:py-10">
        <div className="grid gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4">
          <div>
            <BrandLogo
              href="/"
              variant="dark"
              showTagline
              size="lg"
              name={siteSettings.businessName}
              tagline={siteSettings.businessTagline}
              logoSrc={content.logoImage}
            />
            <p className="mt-3 text-xs leading-relaxed text-brand-white/75">
              {siteSettings.businessDescription}
            </p>
            <div className="mt-4">
              <SocialIcons facebookUrl={siteSettings.facebookUrl} instagramUrl={siteSettings.instagramUrl} />
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">
              {content.footerQuickLinksHeading}
            </h3>
            <ul className="mt-3 space-y-2">
              {quickLinks.map((link) => (
                <li key={`${link.label}-${link.href}`}>
                  <Link
                    href={link.href}
                    className="text-xs text-brand-white/80 transition-colors hover:text-brand-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">
              {content.footerCategoriesHeading}
            </h3>
            <ul className="mt-3 space-y-2">
              {categoryLinks.map((link) => (
                <li key={`${link.label}-${link.href}`}>
                  <Link
                    href={link.href}
                    className="text-xs text-brand-white/80 transition-colors hover:text-brand-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">
              {content.footerContactHeading}
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs text-brand-white/85">
              {siteSettings.primaryPhones.length > 0 && (
                <li className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-gold" />
                  <span>{siteSettings.primaryPhones.map((phone) => <a key={phone} href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="block hover:text-brand-gold">{phone}</a>)}</span>
                </li>
              )}
              {siteSettings.supportPhones.length > 0 && (
                <li className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-gold" />
                  <span>{siteSettings.supportPhones.map((phone) => <a key={phone} href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="block hover:text-brand-gold">{phone}</a>)}</span>
                </li>
              )}
              <li className="flex items-start gap-2">
                <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-gold" />
                <span className="space-y-1">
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
                      className="block break-all hover:text-brand-gold"
                    >
                      {email}
                    </a>
                  ))}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-gold" />
                <a href={buildGoogleMapsUrl(siteSettings.address)} target="_blank" rel="noopener noreferrer" className="hover:text-brand-gold">{siteSettings.address}</a>
              </li>
            </ul>

            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-brand-white transition-colors hover:bg-emerald-500"
              >
                <WhatsAppIcon className="h-3.5 w-3.5" />
                {content.footerWhatsappLabel}
              </a>

            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-brand-charcoal-light pt-5 text-[11px] text-brand-white/60 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} {siteSettings.businessName}. {content.footerCopyrightText}</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-brand-gold">
              Privacy Policy
            </Link>
            <span>|</span>
            <Link href="/terms" className="hover:text-brand-gold">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
