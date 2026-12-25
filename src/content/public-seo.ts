import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getPublicCopy } from "@/content/public-pages";
import { countriesIndexCopy } from "@/content/countries";
import { defaultLocale, isLocale, locales, type Locale } from "@/i18n/config";
import { publicMetadata } from "@/lib/seo";

type LocaleTitles = { en: string } & Partial<Record<Locale, string>>;

const home = {
  en: ["Online Shia Quran Classes for Kids & Adults", "Learn Quran reading, Tajweed, Hifz and Shia Islamic studies in live online classes for children and adults. Book a free trial with Shia Quran Learning Center."],
  ur: ["بچوں اور بڑوں کے لیے آن لائن شیعہ قرآن کلاسز", "براہ راست آن لائن کلاسز میں قرآن پڑھنا، تجوید، حفظ اور شیعہ اسلامیات سیکھیں۔ بچوں اور بڑوں کے لیے مفت آزمائشی سبق دستیاب ہے۔"],
  ar: ["دروس القرآن الشيعية عبر الإنترنت للأطفال والكبار", "تعلّم قراءة القرآن والتجويد والحفظ والدراسات الإسلامية الشيعية في دروس مباشرة للأطفال والكبار. احجز حصة تجريبية مجانية."],
  fa: ["کلاس آنلاین قرآن شیعه برای کودکان و بزرگسالان", "روخوانی، تجوید، حفظ قرآن و معارف اسلامی شیعه را در کلاس زنده آنلاین بیاموزید. برای کودکان و بزرگسالان جلسه آزمایشی رایگان رزرو کنید."],
} as const;

const titles = {
  about: {
    en: "About Our Online Shia Quran Academy",
  },
  courses: {
    en: "Online Quran & Shia Islamic Studies Courses",
  },
  teachers: {
    en: "Online Shia Quran Teachers",
    ur: "آن لائن شیعہ قرآن اساتذہ",
    ar: "معلّمو القرآن الشيعة عبر الإنترنت",
    fa: "اساتید آنلاین قرآن شیعه",
  },
  "how-it-works": {
    en: "How Online Quran Classes Work",
    ur: "آن لائن قرآن کلاسز کا طریقۂ کار",
    ar: "كيف تُقدَّم دروس القرآن عبر الإنترنت؟",
    fa: "کلاس آنلاین قرآن چگونه برگزار می‌شود؟",
  },
  pricing: {
    en: "Online Quran Class Fees & Monthly Plans",
  },
  "free-trial": {
    en: "Book a Free Online Quran Trial Class",
    ur: "مفت آن لائن آزمائشی قرآن کلاس بک کریں",
    ar: "احجز حصة قرآن تجريبية مجانية",
    fa: "رزرو جلسه آزمایشی رایگان قرآن",
  },
  contact: {
    en: "Contact the Quran Academy",
    ur: "قرآن اکیڈمی سے رابطہ کریں",
    ar: "تواصل مع أكاديمية القرآن",
    fa: "تماس با آکادمی قرآن",
  },
  "become-a-tutor": {
    en: "Apply to Teach Quran Online",
    ur: "آن لائن قرآن پڑھانے کے لیے درخواست",
    ar: "قدّم طلبًا لتدريس القرآن عبر الإنترنت",
    fa: "درخواست تدریس آنلاین قرآن",
  },
  faq: {
    en: "Online Shia Quran Classes: Questions & Answers",
  },
  countries: {
    en: "Online Shia Quran Classes by Country",
    ur: "ملک کے لحاظ سے آن لائن شیعہ قرآن کلاسز",
    ar: "دروس القرآن الشيعية عبر الإنترنت حسب الدولة",
    fa: "کلاس آنلاین قرآن شیعه بر اساس کشور",
  },
  privacy: {
    en: "Privacy Policy",
    fa: "سیاست حریم خصوصی",
  },
  terms: {
    en: "Terms of Service",
    fa: "شرایط استفاده",
  },
  safeguarding: {
    en: "Safeguarding & Learner Wellbeing",
    fa: "حفاظت و سلامت دانش‌آموزان",
  },
} satisfies Record<string, LocaleTitles>;

type PublicPage = "home" | keyof typeof titles;
type LocaleParams = { params: Promise<{ locale: string }> };

// The About, Pricing, and course catalog show shared, untranslated content.
// The policy pages have distinct English and Farsi copy.
export const publicPagesForSitemap = {
  "": locales,
  "/about": [defaultLocale],
  "/courses": [defaultLocale],
  "/teachers": locales,
  "/how-it-works": locales,
  "/pricing": [defaultLocale],
  "/free-trial": locales,
  "/contact": locales,
  "/become-a-tutor": locales,
  "/faq": [defaultLocale],
  "/countries": locales,
  "/privacy": ["en", "fa"],
  "/terms": ["en", "fa"],
  "/safeguarding": ["en", "fa"],
} satisfies Record<string, readonly Locale[]>;

function getPageDescription(page: Exclude<PublicPage, "home">, locale: Locale): string {
  const { hero, policy } = getPublicCopy(locale);

  switch (page) {
    case "about":
      return "Get to know Shia Quran Learning Center, an online Quran and Islamic academy for families worldwide. Learn about teacher review, individual lessons and student progress.";
    case "pricing":
      return "Compare monthly packages for online Quran classes, including lesson frequency, class length and fees in the currencies listed by Shia Quran Learning Center.";
    case "faq":
      return "Answers about online Shia Quran classes: how lessons work, fees, female teachers, age, languages, the family package and the 2-day free trial.";
    case "courses":
      return hero.courses[2];
    case "teachers":
      return locale === "en"
        ? "Explore public profiles of Shia Quran and Islamic studies teachers. See their subjects, languages and availability before requesting a free trial."
        : hero.teachers[2];
    case "how-it-works":
      return hero.how[2];
    case "free-trial":
      return hero.trial[2];
    case "contact":
      return hero.contact[2];
    case "become-a-tutor":
      return hero.tutor[2];
    case "countries":
      return countriesIndexCopy[locale].description;
    case "privacy":
    case "terms":
    case "safeguarding":
      return policy[page][1];
  }
}

export function metadataForPublicPage(page: PublicPage) {
  return async ({ params }: LocaleParams): Promise<Metadata> => {
    const { locale } = await params;
    if (!isLocale(locale)) notFound();

    if (page === "home") {
      const [title, description] = home[locale];
      return publicMetadata({ locale, path: "", title, description, alternateLocales: locales });
    }

    const path = `/${page}` as const;
    const available: readonly Locale[] = publicPagesForSitemap[path];
    const contentLocale = available.includes(locale) ? locale : defaultLocale;
    const pageTitles: LocaleTitles = titles[page];

    return publicMetadata({
      locale: contentLocale,
      path,
      title: pageTitles[contentLocale] ?? pageTitles.en,
      description: getPageDescription(page, contentLocale),
      alternateLocales: locale === contentLocale ? available : [],
    });
  };
}
