import Link from "next/link";
import { ArrowUpRightIcon, BookOpenIcon, ClipboardListIcon, UserRoundCheckIcon } from "lucide-react";

import { HomeHeroCarousel } from "@/components/public-site/home-hero-carousel";
import { QuranAyahTicker } from "@/components/public-site/quran-ayah-ticker";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

const journeyIcons = [ClipboardListIcon, UserRoundCheckIcon, BookOpenIcon];
// The next real action for each step, using labels that are already translated.
const stepActions = [
  { href: "/contact", label: (dictionary: Dictionary) => dictionary.common.footer.contactAcademy },
  { href: "/free-trial", label: (dictionary: Dictionary) => dictionary.common.bookTrial },
  { href: "/pricing", label: (dictionary: Dictionary) => dictionary.common.footer.learningPlans },
];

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

      <section id="how-it-works" className="border-b border-border/70 bg-warm-surface py-12 sm:py-16">
        <h2 className="sr-only">{dictionary.home.howItWorksTitle}</h2>
        <ol className="mx-auto grid max-w-7xl gap-5 px-4 sm:px-6 lg:grid-cols-3 lg:gap-6 lg:px-8">
          {dictionary.home.steps.map((step, index) => {
            const Icon = journeyIcons[index] ?? BookOpenIcon;
            const action = stepActions[index] ?? stepActions[0];
            const number = String(index + 1).padStart(2, "0");
            return (
              <li key={step.title}>
                <Link
                  href={`/${locale}${action.href}`}
                  className="group public-page-hero-pattern relative flex h-full flex-col overflow-hidden rounded-3xl border border-gold/25 p-6 text-sidebar-foreground shadow-[0_18px_40px_-28px_color-mix(in_oklab,var(--sidebar)_80%,transparent)] transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] outline-none hover:-translate-y-1.5 hover:border-gold/70 hover:shadow-[0_30px_60px_-28px_color-mix(in_oklab,var(--sidebar)_90%,transparent)] focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-7"
                >
                  {/* Soft gold light in the corner that brightens on hover. */}
                  <span
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_100%_0%,color-mix(in_oklab,var(--gold)_22%,transparent),transparent_55%)] opacity-40 transition-opacity duration-500 group-hover:opacity-100"
                    aria-hidden="true"
                  />

                  <div className="relative flex items-start justify-between gap-4">
                    <span className="flex size-12 items-center justify-center rounded-2xl border border-gold/40 bg-white/10 text-gold transition-colors duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-sidebar [&_svg]:size-5">
                      <Icon aria-hidden="true" />
                    </span>
                    <span className="font-heading text-sm font-semibold tracking-[0.08em] text-gold tabular-nums">
                      {number}
                    </span>
                  </div>

                  <h3 className="relative mt-7 font-heading text-xl font-bold tracking-tight text-white">{step.title}</h3>
                  <p className="relative mt-2 text-sm leading-6 text-white/80">{step.description}</p>

                  <div className="relative mt-auto flex items-center justify-between gap-4 pt-7">
                    <span className="text-sm font-semibold text-gold">{action.label(dictionary)}</span>
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold transition-colors duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-sidebar">
                      <ArrowUpRightIcon
                        className="size-4 transition-transform duration-500 group-hover:rotate-45 rtl:-scale-x-100 rtl:group-hover:-rotate-45"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
