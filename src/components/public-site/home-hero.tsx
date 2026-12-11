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
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-primary/10 bg-card p-6 transition-[transform,box-shadow,border-color,background-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] outline-none hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-[0_30px_60px_-34px_color-mix(in_oklab,var(--primary)_45%,transparent)] focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-7"
                >
                  {/* Soft brand wash that rises in on hover. */}
                  <span
                    className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.07] via-transparent to-gold/[0.08] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    aria-hidden="true"
                  />

                  <div className="relative flex items-start justify-between gap-4">
                    <span className="flex size-12 items-center justify-center rounded-2xl border border-primary/10 bg-warm-surface text-primary transition-colors duration-500 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground [&_svg]:size-5">
                      <Icon aria-hidden="true" />
                    </span>
                    <span className="font-heading text-sm font-semibold tracking-[0.08em] text-muted-foreground/70 tabular-nums transition-colors duration-500 group-hover:text-gold">
                      {number}
                    </span>
                  </div>

                  <h3 className="relative mt-7 font-heading text-xl font-bold tracking-tight">{step.title}</h3>
                  <p className="relative mt-2 text-sm leading-6 text-muted-foreground">{step.description}</p>

                  <div className="relative mt-auto flex items-center justify-between gap-4 pt-7">
                    <span className="text-sm font-semibold text-primary">{action.label(dictionary)}</span>
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-primary/20 text-primary transition-colors duration-500 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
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
