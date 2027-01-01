import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getPublicCopy } from "@/content/public-pages";
import { countriesIndexCopy } from "@/content/countries";
import { defaultLocale, isLocale, locales, type Locale } from "@/i18n/config";
import { publicMetadata } from "@/lib/seo";

type LocaleTitles = { en: string } & Partial<Record<Locale, string>>;

const home = {
  en: ["Shia Online Quran Academy for Kids & Adults", "Shia online Quran academy with live one-to-one Quran reading, Tajweed, Hifz and Islamic studies classes for kids and adults. Male and female teachers."],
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
    en: "Online Quran Teachers, Male & Female",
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

// Search snippets written for each page, 110 to 160 characters. Pages without an entry use their hero text.
const searchDescriptions: Partial<Record<Exclude<PublicPage, "home">, Partial<Record<Locale, string>>>> = {
  about: {
    en: "Meet Shia Quran Learning Center, an online Quran and Islamic academy for families worldwide, with reviewed teachers, one-to-one lessons and clear progress.",
  },
  courses: {
    en: "Explore online Quran reading, Tajweed, Hifz and Shia Islamic studies courses for children, teens and adults, taught live one-to-one. Book a free trial.",
  },
  teachers: {
    ur: "شیعہ قرآن اور اسلامیات کے منظور شدہ اساتذہ کے پروفائل دیکھیں، مضمون، زبان، عمر اور دستیابی کے مطابق تلاش کریں اور مفت آزمائشی کلاس بک کریں۔",
    ar: "تصفّح ملفات معلّمي القرآن والدراسات الإسلامية الشيعية المعتمدين، وابحث حسب المادة واللغة والعمر والتوفر، ثم احجز حصة تجريبية مجانية.",
    fa: "پروفایل اساتید تأییدشده قرآن و معارف شیعه را ببینید، بر اساس موضوع، زبان، سن و زمان آزاد جست‌وجو کنید و جلسه آزمایشی رایگان رزرو کنید.",
  },
  "how-it-works": {
    en: "How our online Quran classes work, step by step: your first enquiry, a free trial, a matched teacher, a fixed weekly schedule and visible progress.",
    ur: "آن لائن قرآن کلاسز کیسے ہوتی ہیں: پہلی درخواست، مفت آزمائشی کلاس، موزوں استاد کا انتخاب، ہفتہ وار وقت اور واضح پیش رفت، سب مرحلہ وار۔",
    ar: "تعرّف على طريقة دروس القرآن عبر الإنترنت خطوة بخطوة: أول استفسار، حصة تجريبية مجانية، اختيار المعلم المناسب، جدول أسبوعي وتقدم واضح.",
    fa: "کلاس آنلاین قرآن چگونه برگزار می‌شود: از نخستین درخواست و جلسه آزمایشی رایگان تا انتخاب استاد مناسب، برنامه هفتگی و پیشرفت روشن.",
  },
  "free-trial": {
    en: "Book a free online Quran trial class. Tell us about the learner and we will arrange a suitable teacher, a time in your time zone and the right level.",
    ur: "مفت آن لائن قرآن آزمائشی کلاس بک کریں۔ طالب علم کے بارے میں بتائیں، ہم موزوں استاد، آپ کے وقت کے مطابق کلاس اور صحیح ابتدائی سطح طے کریں گے۔",
    ar: "احجز حصة قرآن تجريبية مجانية عبر الإنترنت. أخبرنا عن الطالب وسنرتب معلماً مناسباً ووقتاً يوافق منطقتك الزمنية ومستوى بداية ملائماً.",
    fa: "جلسه آزمایشی رایگان قرآن را آنلاین رزرو کنید. درباره دانش‌آموز بگویید تا استاد مناسب، زمانی هماهنگ با منطقه زمانی شما و سطح شروع درست را تنظیم کنیم.",
  },
  contact: {
    en: "Contact Shia Quran Learning Center with questions about online Quran courses, admissions, class times, safeguarding or your academy account.",
    ur: "آن لائن قرآن کورسز، داخلہ، کلاس کے اوقات، بچوں کی حفاظت یا اپنے اکاؤنٹ کے بارے میں سوال ہو تو اکیڈمی سے رابطہ کریں اور اپنا پیغام بھیجیں۔",
    ar: "تواصل مع الأكاديمية بشأن دورات القرآن عبر الإنترنت أو القبول أو مواعيد الحصص أو حماية الطلاب أو حسابك، وأرسل سؤالك من خلال النموذج.",
    fa: "درباره دوره‌های آنلاین قرآن، ثبت‌نام، زمان کلاس‌ها، حفاظت از دانش‌آموزان یا حساب کاربری خود با آکادمی تماس بگیرید و پرسش خود را بفرستید.",
  },
  "become-a-tutor": {
    ur: "شیعہ قرآن یا اسلامیات آن لائن پڑھانا چاہتے ہیں؟ اپنا تجربہ اور دستیابی بتائیں۔ پروفائل شائع ہونے سے پہلے ہر درخواست کی نجی جانچ ہوتی ہے۔",
    ar: "هل تريد تدريس القرآن أو الدراسات الإسلامية الشيعية عبر الإنترنت؟ شارك خبرتك وأوقاتك المتاحة، ويُراجَع كل طلب بشكل خاص قبل نشر أي ملف.",
    fa: "می‌خواهید قرآن یا معارف شیعه را آنلاین تدریس کنید؟ تجربه و زمان‌های آزاد خود را معرفی کنید. هر درخواست پیش از انتشار پروفایل به‌صورت خصوصی بررسی می‌شود.",
  },
  privacy: {
    en: "How Shia Quran Learning Center collects, uses and protects information for enquiries, lessons and accounts, and who can see private application documents.",
  },
  safeguarding: {
    en: "How we protect learners: respectful conduct, verified teacher workflows and appropriate family visibility. Report any concern through the contact form.",
    fa: "سلامت دانش‌آموز، رفتار محترمانه، بررسی استاد و دسترسی مناسب خانواده راهنمای کار آکادمی است. هر نگرانی را از راه فرم تماس گزارش دهید.",
  },
};

function getPageDescription(page: Exclude<PublicPage, "home">, locale: Locale): string {
  const written = searchDescriptions[page]?.[locale];
  if (written) return written;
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
        ? "Find an online Quran teacher, male or female, for Shia Quran reading, Tajweed, Hifz and Islamic studies. See subjects, languages and availability."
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
