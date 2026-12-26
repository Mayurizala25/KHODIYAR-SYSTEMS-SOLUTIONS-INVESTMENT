"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/config/brand";
import { resolveSafeAssetSrc } from "@/features/settings/siteSettings";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  variant?: "light" | "dark";
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  name?: string;
  tagline?: string;
  logoSrc?: string;
  priority?: boolean;
  className?: string;
}

export function BrandLogo({
  href = "/",
  variant = "light",
  showTagline = false,
  size = "md",
  name = BRAND.name,
  tagline = BRAND.tagline,
  logoSrc = BRAND.logoSrc,
  priority = false,
  className,
}: BrandLogoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const safeSrc = resolveSafeAssetSrc(logoSrc, BRAND.logoSrc);
  const finalSrc = failedSrc === safeSrc ? BRAND.logoSrc : safeSrc;
  const isDarkSurface = variant === "dark";

  const imgDims =
    size === "sm"
      ? "h-8 w-auto sm:h-10"
      : size === "lg"
        ? "h-12 w-auto sm:h-14"
        : "h-9 w-auto sm:h-11";

  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2 sm:gap-2.5 group shrink-0", className)}
    >
      <Image
        src={finalSrc}
        alt={`${name} Logo`}
        width={96}
        height={118}
        priority={priority}
        onError={() => {
          if (finalSrc !== BRAND.logoSrc) {
            setFailedSrc(finalSrc);
          }
        }}
        unoptimized={/^https?:\/\//i.test(finalSrc)}
        className={cn(
          imgDims,
          "object-contain select-none transition-transform duration-200 group-hover:scale-[1.03]"
        )}
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-base font-extrabold tracking-tight sm:text-xl",
            isDarkSurface ? "text-brand-white" : "text-brand-red"
          )}
        >
          {name}
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-1 hidden max-w-[42vw] truncate text-[9.5px] font-semibold uppercase tracking-[0.12em] sm:block",
              isDarkSurface ? "text-brand-gold" : "text-brand-charcoal/80"
            )}
          >
            {tagline}
          </span>
        )}
      </span>
    </Link>
  );
}
