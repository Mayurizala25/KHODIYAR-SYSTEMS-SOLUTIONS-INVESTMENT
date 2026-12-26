"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";
import { Package } from "lucide-react";
import { cn } from "@/lib/utils";

interface SafeImageProps extends Omit<ImageProps, "onError"> {
  fallbackLabel?: string;
  fallbackClassName?: string;
}

export function SafeImage({
  src,
  alt,
  className,
  fallbackLabel,
  fallbackClassName,
  unoptimized,
  ...props
}: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const currentSrc = typeof src === "string" ? src : "";
  const hasError = !src || (currentSrc !== "" && failedSrc === currentSrc);
  const isRemote = /^https?:\/\//i.test(currentSrc);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex h-full w-full flex-col items-center justify-center gap-1.5 bg-surface-muted p-3 text-center text-brand-charcoal/40",
          fallbackClassName
        )}
      >
        <Package className="h-6 w-6 text-brand-red/40" />
        {fallbackLabel && (
          <span className="line-clamp-1 text-[10px] font-medium text-brand-charcoal/50">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      decoding="async"
      className={cn("transition-opacity duration-200", className)}
      onError={() => setFailedSrc(currentSrc)}
      {...props}
      unoptimized={unoptimized ?? isRemote}
    />
  );
}
