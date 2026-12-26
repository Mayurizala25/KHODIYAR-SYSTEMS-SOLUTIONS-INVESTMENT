import { BRAND } from "@/config/brand";
import { cn } from "@/lib/utils";
import { Facebook, Instagram } from "lucide-react";

interface SocialIconsProps {
  className?: string;
  itemClassName?: string;
  facebookUrl?: string;
  instagramUrl?: string;
}

export function SocialIcons({ className, itemClassName, facebookUrl = BRAND.socials[0].href, instagramUrl = BRAND.socials[1].href }: SocialIconsProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <a
        href={facebookUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Facebook"
        className={cn(
          "inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-white/10 text-brand-white transition-colors hover:bg-brand-gold hover:text-brand-charcoal",
          itemClassName
        )}
      >
        <Facebook className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
      <a
        href={instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
        className={cn(
          "inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-white/10 text-brand-white transition-colors hover:bg-brand-gold hover:text-brand-charcoal",
          itemClassName
        )}
      >
        <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </div>
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("fill-current", className)}
      aria-hidden="true"
    >
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.8 14.2c-.2.6-1.4 1.2-2 1.3-.5.1-1.2.1-1.9-.1-.5-.2-1.1-.4-1.8-.7-3.2-1.4-5.2-4.6-5.4-4.8-.2-.2-1.3-1.7-1.3-3.3 0-1.6.8-2.3 1.1-2.6.3-.3.6-.4.8-.4h.6c.2 0 .5-.1.7.5.3.6.9 2.2 1 2.4.1.2.1.4 0 .6-.1.2-.2.4-.4.6l-.5.6c-.2.2-.3.4-.1.7.2.3.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1.2-.2.8-1 1-1.3.2-.3.5-.3.8-.2.3.1 2.1 1 2.4 1.2.4.2.6.3.7.4.1.2.1.7-.1 1.3z" />
    </svg>
  );
}
