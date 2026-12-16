"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRightIcon } from "lucide-react";

import { brandLogoSrc } from "@/components/brand/academy-brand";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";
import { cn } from "@/lib/utils";

const heroMedia = [
  // Transparent illustration: shown whole on the dark backdrop, purely decorative.
  { src: "/images/quran-trial-art.png", position: "object-contain object-center p-6 sm:p-10", sizes: "(min-width: 768px) 56rem, 90vw", quality: 60, decorative: true },
  { src: "/images/sqlc-quran-teacher.webp", position: "object-cover object-[36%_27%]", sizes: "100vw", quality: 75, decorative: false },
  { src: "/images/sqlc-student-online-class.webp", position: "object-cover object-[60%_35%]", sizes: "100vw", quality: 75, decorative: false },
] as const;

const slideIntervalMs = 6500;

export function HomeHeroCarousel({
  locale,
  slides,
  labels,
  bookTrialLabel,
  exploreCoursesLabel,
}: {
  locale: Locale;
  slides: Dictionary["home"]["heroSlides"];
  labels: Dictionary["home"]["heroCarousel"];
  bookTrialLabel: string;
  exploreCoursesLabel: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [interactionPaused, setInteractionPaused] = useState(false);
  const slideCount = slides.length;
  const activeSlide = slides[activeIndex] ?? slides[0];

  useEffect(() => {
    if (
      !playing ||
      interactionPaused ||
      slideCount < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slideCount);
    }, slideIntervalMs);
    return () => window.clearInterval(timer);
  }, [interactionPaused, playing, slideCount]);

  if (!activeSlide) return null;

  return (
    <section
      aria-label={labels.label}
      aria-roledescription="carousel"
      data-home-hero
      className="relative isolate flex min-h-[clamp(34rem,calc(100svh-14rem),52rem)] md:min-h-[clamp(38rem,calc(100svh-8rem),52rem)] w-full overflow-hidden border-b border-border/70 bg-sidebar"
      onMouseEnter={() => setInteractionPaused(true)}
      onMouseLeave={() => setInteractionPaused(false)}
      onFocusCapture={() => setInteractionPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setInteractionPaused(false);
        }
      }}
    >
      <div className="home-entrance-overlay pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
        <div className="home-entrance-panel home-entrance-panel-start" />
        <div className="home-entrance-panel home-entrance-panel-end" />
        <div className="home-entrance-brand">
          <span className="relative block size-24 drop-shadow-2xl">
            <Image
              src={brandLogoSrc}
              alt=""
              fill
              unoptimized
              sizes="96px"
              className="object-contain"
            />
          </span>
          <span className="font-heading text-sm font-semibold tracking-[0.24em] text-white">
            SHIA QURAN LEARNING CENTER
          </span>
        </div>
      </div>

      <div className="home-hero-sheen pointer-events-none absolute inset-y-0 z-20 w-1/3" aria-hidden="true" />

      <div data-hero-media-parallax className="absolute inset-0 -z-20">
        {slides.map(({ imageAlt }, index) => {
          const media = heroMedia[index] ?? heroMedia[0];
          return (
            <Image
              key={media.src}
              src={media.src}
              alt={media.decorative ? "" : imageAlt}
              fill
              sizes={media.sizes}
              quality={media.quality}
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "low"}
              aria-hidden={media.decorative ? undefined : index !== activeIndex}
              className={cn(
                "motion-safe:transition-[opacity,transform] motion-safe:duration-1000 motion-safe:ease-out motion-reduce:transition-none",
                media.position,
                index === activeIndex ? "home-hero-active-media scale-100 opacity-100" : "scale-[1.025] opacity-0"
              )}
            />
          );
        })}
      </div>
      {/* Even scrim plus a soft centre glow keep centred text readable on every slide. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-sidebar/85 via-sidebar/70 to-sidebar/95" />
      <div
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--gold)_14%,transparent),transparent_62%)]"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 -z-10 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
        aria-hidden="true"
      />

      <button
        type="button"
        onClick={() => setPlaying((current) => !current)}
        className="sr-only focus:absolute focus:start-4 focus:top-4 focus:z-30 focus:not-sr-only focus:rounded-lg focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:shadow-lg"
      >
        {playing ? labels.pause : labels.play}
      </button>

      <div data-hero-parallax className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div key={activeIndex} className="flex w-full max-w-6xl flex-col items-center gap-7 text-center motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-700">
          <h1 className="font-heading text-[clamp(1.6rem,7vw,2.25rem)] leading-[1.12] font-extrabold tracking-[-0.04em] text-balance text-white drop-shadow-md sm:text-5xl lg:text-6xl">
            {activeSlide.title}
          </h1>
          <span
            className="h-0.5 w-24 rounded-full bg-gradient-to-r from-transparent via-gold to-transparent"
            aria-hidden="true"
          />
          <p className="max-w-2xl text-base leading-7 text-pretty text-white/85 drop-shadow-sm sm:text-lg sm:leading-8">
            {activeSlide.description}
          </p>
          <div className="flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Button size="xl" variant="gold" className="rounded-full px-8 shadow-xl shadow-black/30" asChild>
              <Link href={`/${locale}/free-trial`}>
                {bookTrialLabel}
                <ArrowRightIcon data-icon="inline-end" className="rtl:rotate-180" />
              </Link>
            </Button>
            <Button size="xl" variant="outline" className="rounded-full border-white/45 bg-white/10 px-8 text-white backdrop-blur-md hover:bg-white hover:text-sidebar" asChild>
              <Link href={`/${locale}/courses`}>
                {exploreCoursesLabel}
                <ArrowRightIcon data-icon="inline-end" className="rtl:rotate-180" />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {slideCount > 1 ? (
        <div className="absolute inset-x-0 bottom-6 z-10 flex justify-center gap-1">
          {slides.map((slide, index) => (
            <button
              key={slide.title}
              type="button"
              aria-label={`${index + 1} / ${slideCount}`}
              aria-current={index === activeIndex ? "true" : undefined}
              onClick={() => setActiveIndex(index)}
              className="group flex h-11 items-center px-1.5"
            >
              <span
                className={cn(
                  "block h-1.5 rounded-full transition-all duration-500",
                  index === activeIndex ? "w-9 bg-gold" : "w-3 bg-white/45 group-hover:bg-white/80"
                )}
              />
            </button>
          ))}
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {activeIndex + 1} / {slideCount}: {activeSlide.title}
      </p>
    </section>
  );
}
