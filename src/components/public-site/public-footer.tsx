import Link from "next/link";
import { ArrowRightIcon, MailIcon } from "lucide-react";

import { AcademyBrand } from "@/components/brand/academy-brand";
import { FooterWordmark } from "@/components/public-site/footer-wordmark";
import { CookieSettingsButton } from "@/components/public-site/google-analytics";
import { InstagramIcon } from "@/components/public-site/instagram-icon";
import { Separator } from "@/components/ui/separator";
import { instagramUrl } from "@/content/contact";
import { countries } from "@/content/countries";
import { priorityCountries } from "@/content/priority-countries";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";
import { siteName } from "@/lib/seo";

const footerFallback: Record<Locale, Dictionary["common"]["footer"]> = {
  en: {
    resources: "Student resources",
    howItWorks: "How it works",
    learningPlans: "Learning plans",
    safeguarding: "Safeguarding",
    freeTrial: "Free trial",
    contactAcademy: "Contact the academy",
  },
  ur: {
    resources: "طلبہ کے وسائل",
    howItWorks: "طریقۂ کار",
    learningPlans: "تعلیمی منصوبے",
    safeguarding: "تحفظ",
    freeTrial: "مفت آزمائشی سبق",
    contactAcademy: "اکیڈمی سے رابطہ کریں",
  },
  ar: {
    resources: "موارد الطلاب",
    howItWorks: "كيف نعمل",
    learningPlans: "خطط التعلّم",
    safeguarding: "الحماية",
    freeTrial: "حصة تجريبية مجانية",
    contactAcademy: "تواصل مع الأكاديمية",
  },
  fa: {
    resources: "منابع دانش‌آموزان",
    howItWorks: "روش کار",
    learningPlans: "برنامه‌های آموزشی",
    safeguarding: "حفاظت از دانش‌آموزان",
    freeTrial: "جلسه آزمایشی رایگان",
    contactAcademy: "تماس با آکادمی",
  },
};

const countriesLabel: Record<Locale, string> = {
  en: "Countries we serve",
  ur: "جن ممالک میں ہم پڑھاتے ہیں",
  ar: "الدول التي نخدمها",
  fa: "کشورهایی که آموزش می‌دهیم",
};

const questionsLabel: Record<Locale, string> = {
  en: "Questions and answers",
  ur: "سوالات اور جوابات",
  ar: "الأسئلة الشائعة",
  fa: "پرسش‌های متداول",
};

// The first four homepage courses, in the same order as the dictionaries list them.
const footerCourseSlugs = ["quran-foundations", "quran-reading", "quran-with-tajweed", "quran-memorization"] as const;

const allCountriesLabel: Record<Locale, string> = {
  en: "All countries",
  ur: "تمام ممالک",
  ar: "جميع الدول",
  fa: "همه کشورها",
};

const internationalGuidesLabel: Record<Locale, string> = {
  en: "International class guides",
  ur: "بین الاقوامی کلاسز کی رہنمائی",
  ar: "أدلة الدروس الدولية",
  fa: "راهنمای کلاس‌های بین‌المللی",
};

export function PublicFooter({
  locale,
  dictionary,
}: {
  locale: Locale;
  dictionary: Dictionary;
}) {
  const footer = dictionary.common.footer ?? footerFallback[locale];

  return (
    <footer className="relative overflow-hidden bg-sidebar text-sidebar-foreground">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent" />
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-32 sm:px-6 md:pb-0 lg:px-8 lg:pt-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10 xl:grid-cols-[1.2fr_0.65fr_0.85fr_0.85fr_1fr]">
          <div className="max-w-sm">
            <AcademyBrand href={`/${locale}`} name={dictionary.common.brandName} inverse />
            <p className="mt-5 text-sm leading-7 text-sidebar-foreground/60">
              {dictionary.home.heroDescription}
            </p>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-11 items-center gap-2.5 text-sm font-semibold transition-colors hover:text-gold"
            >
              <InstagramIcon className="size-5" />
              Instagram
            </a>
          </div>

          <nav aria-label={dictionary.common.menu}>
            <h2 className="font-heading text-sm font-semibold tracking-wide text-sidebar-foreground">
              {dictionary.common.menu}
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-sidebar-foreground/60">
              {dictionary.common.navigation.map((item) => (
                <li key={item.href || "home"}>
                  <Link href={`/${locale}${item.href}`} className="transition-colors hover:text-sidebar-foreground">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="font-heading text-sm font-semibold tracking-wide text-sidebar-foreground">
              {dictionary.home.popularCoursesTitle}
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-sidebar-foreground/60">
              {dictionary.home.courses.slice(0, footerCourseSlugs.length).map((course, index) => (
                <li key={course.title}>
                  <Link href={`/${locale}/courses/${footerCourseSlugs[index]}`} className="transition-colors hover:text-sidebar-foreground">
                    {course.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-heading text-sm font-semibold tracking-wide text-sidebar-foreground">
              {footer.resources}
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-sidebar-foreground/60">
              <li><Link href={`/${locale}/how-it-works`} className="transition-colors hover:text-sidebar-foreground">{footer.howItWorks}</Link></li>
              <li><Link href={`/${locale}/faq`} className="transition-colors hover:text-sidebar-foreground">{questionsLabel[locale]}</Link></li>
              <li><Link href={`/${locale}/pricing`} className="transition-colors hover:text-sidebar-foreground">{footer.learningPlans}</Link></li>
              <li><Link href={`/${locale}/countries`} className="transition-colors hover:text-sidebar-foreground">{countriesLabel[locale]}</Link></li>
              <li><Link href={`/${locale}/safeguarding`} className="transition-colors hover:text-sidebar-foreground">{footer.safeguarding}</Link></li>
              <li><Link href={`/${locale}/free-trial`} className="transition-colors hover:text-sidebar-foreground">{footer.freeTrial}</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-heading text-sm font-semibold tracking-wide text-sidebar-foreground">
              {dictionary.home.finalTitle}
            </h2>
            <p className="mt-5 text-sm leading-7 text-sidebar-foreground/60">
              {dictionary.home.finalDescription}
            </p>
            <Link
              href={`/${locale}/free-trial`}
              className="group mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gold transition-colors hover:text-sidebar-foreground"
            >
              {dictionary.common.bookTrial}
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </Link>
            <Link href={`/${locale}/contact`} className="mt-4 flex items-center gap-2 text-sm text-sidebar-foreground/60 transition-colors hover:text-sidebar-foreground">
              <MailIcon className="size-4 text-gold" aria-hidden="true" />
              {footer.contactAcademy}
            </Link>
          </div>
        </div>

        <nav aria-label={internationalGuidesLabel[locale]} className="mt-10 border-t border-sidebar-border pt-6 text-sm">
          <p className="font-semibold">{internationalGuidesLabel[locale]}</p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sidebar-foreground/65">
            {countries.filter(({ slug }) => priorityCountries[slug]).map(({ slug, names }) => (
              <li key={slug}>
                <Link href={`/en/countries/${slug}`} hrefLang="en" lang="en" className="hover:text-sidebar-foreground">
                  {names.en}
                </Link>
              </li>
            ))}
            <li>
              <Link href={`/${locale}/countries`} className="hover:text-sidebar-foreground">
                {allCountriesLabel[locale]}
              </Link>
            </li>
          </ul>
        </nav>
        <Separator className="my-6 bg-sidebar-border" />
        <div className="flex flex-col gap-3 text-sm text-sidebar-foreground/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getUTCFullYear()} {dictionary.common.brandName}</p>
          <div className="flex flex-wrap gap-5"><Link href={`/${locale}/privacy`} className="transition-colors hover:text-sidebar-foreground">Privacy</Link><Link href={`/${locale}/terms`} className="transition-colors hover:text-sidebar-foreground">Terms</Link><Link href={`/${locale}/safeguarding`} className="transition-colors hover:text-sidebar-foreground">Safeguarding</Link><CookieSettingsButton locale={locale} /><Link href={`/${locale}/become-a-tutor`} className="transition-colors hover:text-sidebar-foreground">Apply as tutor</Link><Link href={`/${locale}/login`} className="transition-colors hover:text-sidebar-foreground">{dictionary.common.signIn}</Link></div>
        </div>
        <p className="mt-6 text-center text-xs text-sidebar-foreground/70">
          Powered by{" "}
          <a
            href="https://www.northdigitaltech.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-sky-300 transition-colors hover:text-sky-200"
          >
            North Digital Tech
          </a>
        </p>
        <FooterWordmark name={siteName} />
      </div>
    </footer>
  );
}
