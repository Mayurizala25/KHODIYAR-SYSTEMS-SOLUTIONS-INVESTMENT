"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useSiteSettings } from "@/components/cart/CartContext";
import { Container } from "@/components/ui/Container";
import { SafeImage } from "@/components/ui/SafeImage";
import { cn } from "@/lib/utils";

const HERO_SLIDES = [
  {
    id: "setup",
    eyebrow: "Computer Hardware & IT Solutions",
    titlePrefix: "Power Your Setup.",
    titleLineTwoPrefix: "Build Your ",
    titleHighlight: "Future.",
    subtitle: "Premium Computer Hardware, Sales and Technical Support",
    image: "/images/hero-setup.jpg",
    imageAlt: "Custom RGB desktop PC, gaming monitor, mechanical keyboard and mouse",
  },
  {
    id: "components",
    eyebrow: "Processors · Motherboards · GPUs",
    titlePrefix: "Genuine Components.",
    titleLineTwoPrefix: "Peak ",
    titleHighlight: "Performance.",
    subtitle: "Authorized hardware pricing with expert custom PC assembly in Rajkot",
    image: "/images/products/gpu.jpg",
    imageAlt: "High performance graphics card and computer hardware",
  },
  {
    id: "services",
    eyebrow: "Desktop & Laptop Experts",
    titlePrefix: "Fast Diagnostics.",
    titleLineTwoPrefix: "Trusted ",
    titleHighlight: "Repairs.",
    subtitle: "Chip-level repair, NVMe upgrades, and enterprise IT maintenance",
    image: "/images/services-technician.jpg",
    imageAlt: "Computer hardware technician servicing a desktop PC",
  },
] as const;

export function HeroSection() {
  const siteSettings = useSiteSettings();
  const [activeSlide, setActiveSlide] = useState(0);
  const slides = [
    {
      ...HERO_SLIDES[0],
      eyebrow:
        siteSettings.homepageContent.heroEyebrow === "Computer Hardware & IT Solutions"
          ? "Computer"
          : siteSettings.homepageContent.heroEyebrow,
      titlePrefix: "Build Your",
      titleLineTwoPrefix: "",
      titleHighlight: "Future.",
      subtitle: siteSettings.homepageContent.heroSubtitle,
      image: siteSettings.homepageContent.heroImage,
    },
    {
      ...HERO_SLIDES[1],
      eyebrow: siteSettings.homepageContent.slide2Eyebrow,
      titlePrefix: siteSettings.homepageContent.slide2TitleLine1,
      titleLineTwoPrefix: siteSettings.homepageContent.slide2TitleLine2,
      titleHighlight: siteSettings.homepageContent.slide2TitleHighlight,
      subtitle: siteSettings.homepageContent.slide2Subtitle,
      image: siteSettings.homepageContent.componentsImage,
    },
    {
      ...HERO_SLIDES[2],
      eyebrow: siteSettings.homepageContent.slide3Eyebrow,
      titlePrefix: siteSettings.homepageContent.slide3TitleLine1,
      titleLineTwoPrefix: siteSettings.homepageContent.slide3TitleLine2,
      titleHighlight: siteSettings.homepageContent.slide3TitleHighlight,
      subtitle: siteSettings.homepageContent.slide3Subtitle,
      image: siteSettings.homepageContent.servicesImage,
    },
  ];
  const slide = slides[activeSlide];
  const showSlide = (offset: number) =>
    setActiveSlide((current) => (current + offset + slides.length) % slides.length);

  return (
    <section className="bg-white px-2 pt-2 sm:px-3 sm:pt-3">
      <Container className="px-0">
        <div className="relative isolate overflow-hidden rounded-2xl bg-[linear-gradient(112deg,#171719_0%,#19191c_54%,#a70d15_100%)] shadow-lg shadow-brand-charcoal/15 sm:rounded-3xl">
          <div aria-hidden="true" className="pointer-events-none absolute -right-10 top-0 h-full w-1/3 -skew-x-12 bg-brand-red/30" />
          <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-20 w-28 -translate-x-5 translate-y-6 rotate-45 bg-brand-red sm:h-28 sm:w-40" />
          <div className="relative grid min-h-[340px] items-center gap-1 px-9 pb-12 pt-8 sm:min-h-[470px] sm:px-14 lg:min-h-[325px] lg:grid-cols-[0.9fr_1.1fr] lg:gap-4 lg:px-20 lg:py-8">
            <div className="relative z-10 max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/85 sm:text-xs">{slide.eyebrow}</p>
              <h1 className="mt-2 text-4xl font-extrabold leading-[0.98] tracking-tight text-white sm:text-5xl lg:text-[3.25rem] xl:text-6xl">
                {slide.titlePrefix}
                <br />
                {slide.titleLineTwoPrefix}<span className="text-[#ed101d]">{slide.titleHighlight}</span>
              </h1>
              <p className="mt-3 max-w-md text-sm font-medium leading-relaxed text-white/85 sm:text-base">{slide.subtitle}</p>
              <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-6">
                <Link
                  href="/products"
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-brand-red px-4 py-2 text-xs font-bold text-white shadow-md shadow-black/20 transition hover:-translate-y-0.5 hover:bg-brand-red-dark sm:px-5 sm:text-sm"
                >
                  {siteSettings.homepageContent.heroPrimaryCta}<ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/cables"
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/65 bg-black/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/10 sm:px-5 sm:text-sm"
                >
                  Explore Cables<ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="relative mx-auto hidden h-[190px] w-full max-w-2xl sm:block sm:h-[235px] lg:h-[300px]">
              <SafeImage
                src={slide.image}
                alt={slide.imageAlt}
                fill
                priority={activeSlide === 0}
                sizes="(max-width: 768px) 92vw, (max-width: 1024px) 52vw, 650px"
                className="object-contain object-center"
              />
            </div>

            <button type="button" onClick={() => showSlide(-1)} aria-label="Previous slide" className="absolute left-2 top-3 z-20 grid h-9 w-9 place-items-center rounded-full bg-white text-brand-charcoal shadow-lg transition hover:scale-105 hover:text-brand-red sm:left-4 sm:top-1/2 sm:h-10 sm:w-10 sm:-translate-y-1/2">
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => showSlide(1)} aria-label="Next slide" className="absolute right-2 top-3 z-20 grid h-9 w-9 place-items-center rounded-full bg-white text-brand-charcoal shadow-lg transition hover:scale-105 hover:text-brand-red sm:right-4 sm:top-1/2 sm:h-10 sm:w-10 sm:-translate-y-1/2">
              <ArrowRight className="h-4 w-4" />
            </button>
            <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2" aria-label="Choose slide">
              {HERO_SLIDES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Show slide ${idx + 1}: ${slides[idx].titlePrefix}`}
                  aria-current={idx === activeSlide ? "true" : undefined}
                  className={cn(
                    "h-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-red",
                    idx === activeSlide ? "w-2.5 bg-brand-red" : "w-2.5 bg-white/65 hover:bg-white"
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
