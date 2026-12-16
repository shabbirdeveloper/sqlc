import type { Locale } from "@/i18n/config";

/**
 * Verses and narrations about the Quran and knowledge for the home page strip.
 *
 * Arabic wording checked on 2026-12-16 against:
 * - Quran: api.alquran.cloud, "quran-simple" edition (some entries quote part of the verse)
 * - al-Kafi vol. 1, Book of Knowledge, ch. 1, no. 1: thaqalayn.com/hadith/1/2/1/1 (opening clause)
 * - al-Kafi vol. 2, Book of the Virtue of the Quran, ch. 2, no. 2: thaqalayn.com/chapter/2/3/2
 *
 * Do not add an entry without checking its text and reference at the source.
 */
type SacredQuote = {
  id: string;
  arabic: string;
  copy: Record<Locale, { translation: string; reference: string }>;
};

export const sacredQuotesLabel: Record<Locale, string> = {
  en: "Quran verses and narrations about knowledge",
  ur: "علم اور قرآن سے متعلق آیات اور احادیث",
  ar: "آيات وأحاديث عن العلم والقرآن",
  fa: "آیات و احادیث درباره علم و قرآن",
};

export const sacredQuotes: readonly SacredQuote[] = [
  {
    id: "quran-55-13",
    arabic: "فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ",
    copy: {
      en: { translation: "So which of your Lord’s favors will you both deny?", reference: "Surah Ar-Rahman · 55:13" },
      ur: { translation: "پس تم اپنے رب کی کون کون سی نعمتوں کو جھٹلاؤ گے؟", reference: "سورۃ الرحمٰن · 55:13" },
      ar: { translation: "فأي نعم ربكما تكذبان؟", reference: "سورة الرحمن · 55:13" },
      fa: { translation: "پس کدام‌یک از نعمت‌های پروردگارتان را انکار می‌کنید؟", reference: "سوره الرحمن · ۵۵:۱۳" },
    },
  },
  {
    id: "kafi-1-knowledge-1-1",
    arabic: "طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ",
    copy: {
      en: { translation: "Seeking knowledge is an obligation upon every Muslim.", reference: "Prophet Muhammad (s) · Al-Kafi, vol. 1" },
      ur: { translation: "علم حاصل کرنا ہر مسلمان پر فرض ہے۔", reference: "رسول اللہ ﷺ · الکافی، جلد 1" },
      ar: { translation: "السعي في تحصيل العلم واجب على كل مسلم.", reference: "رسول الله ﷺ · الكافي، ج 1" },
      fa: { translation: "طلب علم بر هر مسلمانی واجب است.", reference: "پیامبر اکرم ﷺ · الکافی، ج ۱" },
    },
  },
  {
    id: "quran-20-114",
    arabic: "وَقُلْ رَبِّ زِدْنِي عِلْمًا",
    copy: {
      en: { translation: "And say: My Lord, increase me in knowledge.", reference: "Surah Ta-Ha · 20:114" },
      ur: { translation: "اور کہو: اے میرے رب! میرے علم میں اضافہ فرما۔", reference: "سورۃ طٰہٰ · 20:114" },
      ar: { translation: "ادعُ ربك أن يزيدك علمًا.", reference: "سورة طه · 20:114" },
      fa: { translation: "و بگو: پروردگارا، بر دانش من بیفزا.", reference: "سوره طه · ۲۰:۱۱۴" },
    },
  },
  {
    id: "kafi-2-quran-2-2",
    arabic: "الْحَافِظُ لِلْقُرْآنِ الْعَامِلُ بِهِ مَعَ السَّفَرَةِ الْكِرَامِ الْبَرَرَةِ",
    copy: {
      en: {
        translation: "One who memorizes the Quran and acts upon it is with the noble, virtuous angelic scribes.",
        reference: "Imam al-Sadiq (a) · Al-Kafi, vol. 2",
      },
      ur: {
        translation: "قرآن کا حافظ جو اس پر عمل کرے، وہ معزز اور نیک فرشتوں کے ساتھ ہوگا۔",
        reference: "امام جعفر صادقؑ · الکافی، جلد 2",
      },
      ar: { translation: "حافظ القرآن العامل به مع الملائكة الكرام الأبرار.", reference: "الإمام الصادق (ع) · الكافي، ج 2" },
      fa: {
        translation: "حافظ قرآن که به آن عمل کند، همراه فرشتگان بزرگوار و نیکوکار است.",
        reference: "امام صادق (ع) · الکافی، ج ۲",
      },
    },
  },
  {
    id: "quran-73-4",
    arabic: "وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا",
    copy: {
      en: { translation: "And recite the Quran in a measured way.", reference: "Surah Al-Muzzammil · 73:4" },
      ur: { translation: "اور قرآن کو ٹھہر ٹھہر کر پڑھو۔", reference: "سورۃ المزمل · 73:4" },
      ar: { translation: "اقرأ القرآن بتمهّل وتبيين.", reference: "سورة المزمل · 73:4" },
      fa: { translation: "و قرآن را شمرده و با تأنی بخوان.", reference: "سوره مزمل · ۷۳:۴" },
    },
  },
  {
    id: "quran-39-9",
    arabic: "هَلْ يَسْتَوِي الَّذِينَ يَعْلَمُونَ وَالَّذِينَ لَا يَعْلَمُونَ",
    copy: {
      en: { translation: "Are those who know equal to those who do not know?", reference: "Surah Az-Zumar · 39:9" },
      ur: { translation: "کیا جاننے والے اور نہ جاننے والے برابر ہو سکتے ہیں؟", reference: "سورۃ الزمر · 39:9" },
      ar: { translation: "لا يستوي العالم والجاهل.", reference: "سورة الزمر · 39:9" },
      fa: { translation: "آیا کسانی که می‌دانند با کسانی که نمی‌دانند برابرند؟", reference: "سوره زمر · ۳۹:۹" },
    },
  },
];
