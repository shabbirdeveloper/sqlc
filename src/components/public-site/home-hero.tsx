import { BookOpenIcon, ClipboardListIcon, UserRoundCheckIcon } from "lucide-react";

import { HomeHeroCarousel } from "@/components/public-site/home-hero-carousel";
import { QuranAyahTicker } from "@/components/public-site/quran-ayah-ticker";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

const journeyIcons = [ClipboardListIcon, UserRoundCheckIcon, BookOpenIcon];

export function HomeHero({ locale, dictionary }: { locale: Locale; dictionary: Dictionary }) {
  const slides = dictionary.home.heroSlides ?? [{
    title: dictionary.home.heroTitle,
    description: dictionary.home.heroDescription,
    imageAlt: dictionary.home.heroImageAlt,
  }];
  const labels = dictionary.home.heroCarousel ?? {
    label: "Featured learning journeys",
    previous: "Previous slide",
    next: "Next slide",
    pause: "Pause slides",
    play: "Play slides",
    goToSlide: "Go to slide",
  };

  return (
    <>
      <HomeHeroCarousel
        locale={locale}
        slides={slides}
        labels={labels}
        bookTrialLabel={dictionary.common.bookTrial}
        exploreCoursesLabel={dictionary.common.exploreCourses}
      />

      <QuranAyahTicker locale={locale} />

      <section id="how-it-works" className="border-b border-border/70 bg-warm-surface py-10 sm:py-14">
        <h2 className="sr-only">{dictionary.home.howItWorksTitle}</h2>
        <ol className="mx-auto grid max-w-7xl gap-5 px-4 sm:px-6 lg:grid-cols-3 lg:gap-6 lg:px-8">
          {dictionary.home.steps.map((step, index) => {
            const Icon = journeyIcons[index] ?? BookOpenIcon;
            const number = String(index + 1).padStart(2, "0");
            return (
              <li
                key={step.title}
                className="group relative overflow-hidden rounded-3xl border border-border/80 bg-card p-6 shadow-[0_24px_60px_-42px_oklch(0.19_0.04_248_/_50%)] transition-[transform,box-shadow,border-color] duration-500 hover:-translate-y-1.5 hover:border-gold/60 hover:shadow-[0_34px_70px_-38px_oklch(0.19_0.04_248_/_60%)] sm:p-7"
              >
                <span
                  className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-primary via-gold to-primary transition-transform duration-500 group-hover:scale-x-100 rtl:origin-right"
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute -top-2 end-4 font-heading text-[5.5rem] leading-none font-extrabold text-primary/[0.06] transition-colors duration-500 select-none group-hover:text-gold/30"
                  aria-hidden="true"
                >
                  {number}
                </span>
                <div className="relative flex items-start gap-5">
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-sidebar text-primary-foreground shadow-lg shadow-primary/25 ring-1 ring-gold/50 transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-3 rtl:group-hover:rotate-3 [&_svg]:size-6">
                    <Icon aria-hidden="true" />
                  </span>
                  <div>
                    <p className="flex items-center gap-2 font-heading text-xs font-semibold tracking-[0.2em] text-primary">
                      <span className="h-px w-6 bg-gold" aria-hidden="true" />
                      {number}
                    </p>
                    <h3 className="mt-2 font-heading text-lg font-semibold tracking-tight">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{step.description}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
