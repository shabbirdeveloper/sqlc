import { whatsappNumber } from "@/content/contact";
import type { Locale } from "@/i18n/config";

export type CountryRegion = "americas" | "europe" | "oceania" | "gulf";

export type Country = {
  slug: string;
  /** ISO 3166-1 alpha-2, lower case; matches /public/flags/<code>.svg. */
  code: string;
  region: CountryRegion;
  names: Record<Locale, string>;
  /** Short English phrase used inside sentences, e.g. "in the UK". */
  inPhrase: string;
  cities: readonly string[];
  timeZones: string;
  /** Short label for the at-a-glance panel. */
  zoneShort: string;
  scheduling: string;
  fees: string;
  intro: string;
  courseSlugs: readonly string[];
};

export function countryWhatsappHref(country: Country): string {
  const message = `Assalamu Alaikum, I am contacting you from ${country.names.en}. I would like to book the 2-day free trial at Shia Quran Learning Center.`;
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

const coreCourses = ["quran-foundations", "quran-reading", "quran-with-tajweed", "quran-memorization"] as const;

export const countries: readonly Country[] = [
  {
    slug: "australia",
    code: "au",
    region: "oceania",
    names: { en: "Australia", ur: "آسٹریلیا", ar: "أستراليا", fa: "استرالیا" },
    inPhrase: "in Australia",
    cities: ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide"],
    zoneShort: "AEST · ACST · AWST",
    timeZones: "Australia spans several time zones: AEST/AEDT (Sydney, Melbourne), AEST all year (Brisbane), ACST (Adelaide) and AWST (Perth).",
    scheduling: "Tell us your city as well as your preferred local time, because Queensland and Western Australia do not change their clocks for daylight saving. Weekday evenings after school and weekend mornings are the most common choices.",
    fees: "Monthly plans can be compared in Australian dollars (AUD) on the pricing page.",
    intro: "Live one-to-one Shia Quran and Islamic studies classes for children and adults across Australia, scheduled in your own local time.",
    courseSlugs: [...coreCourses, "islamic-studies-children", "duas-ziyarat"],
  },
  {
    slug: "canada",
    code: "ca",
    region: "americas",
    names: { en: "Canada", ur: "کینیڈا", ar: "كندا", fa: "کانادا" },
    inPhrase: "in Canada",
    cities: ["Toronto", "Montreal", "Vancouver", "Calgary", "Ottawa"],
    zoneShort: "ET · CT · MT · PT",
    timeZones: "Canada covers six time zones, including Eastern (Toronto, Ottawa, Montreal), Central (Winnipeg), Mountain (Calgary, Edmonton) and Pacific (Vancouver).",
    scheduling: "Share your city and two possible lesson times. Classes can sit after school on weekdays or on weekend mornings, and the academy confirms every time in your local Canadian time.",
    fees: "Monthly plans can be compared in Canadian dollars (CAD) on the pricing page.",
    intro: "Online Shia Quran, Tajweed and Islamic studies classes for Canadian families, with live teachers and lesson times that fit Canadian school and work days.",
    courseSlugs: [...coreCourses, "islamic-beliefs", "islamic-studies-children"],
  },
  {
    slug: "usa",
    code: "us",
    region: "americas",
    names: { en: "United States", ur: "امریکہ", ar: "الولايات المتحدة", fa: "ایالات متحده" },
    inPhrase: "in the USA",
    cities: ["New York", "Houston", "Chicago", "Los Angeles", "Detroit"],
    zoneShort: "ET · CT · MT · PT",
    timeZones: "The USA has several time zones: Eastern, Central, Mountain and Pacific, plus Alaska and Hawaii. Arizona (mostly) does not observe daylight saving.",
    scheduling: "Give your city or state and your preferred local time rather than a broad label such as “US time”. The academy confirms each class in your own time zone.",
    fees: "Monthly plans can be compared in US dollars (USD) on the pricing page.",
    intro: "Live online Shia Quran classes for kids and adults in the United States, from first Arabic letters to Tajweed, Hifz and Islamic studies.",
    courseSlugs: [...coreCourses, "islamic-studies-children", "shia-fiqh"],
  },
  {
    slug: "uk",
    code: "gb",
    region: "europe",
    names: { en: "United Kingdom", ur: "برطانیہ", ar: "المملكة المتحدة", fa: "بریتانیا" },
    inPhrase: "in the UK",
    cities: ["London", "Birmingham", "Manchester", "Leicester", "Bradford"],
    zoneShort: "GMT / BST",
    timeZones: "The UK uses Greenwich Mean Time (GMT) in winter and British Summer Time (BST) in summer.",
    scheduling: "Choose a weekday slot after school or a weekend lesson. Classes are agreed in UK local time, so the lesson stays at the same clock time when the clocks change.",
    fees: "Monthly plans can be compared in British pounds (GBP) on the pricing page.",
    intro: "Online Shia Quran and Tajweed lessons for UK families. Children who already attend a local madrasah can use online classes for extra reading and Tajweed practice.",
    courseSlugs: [...coreCourses, "duas-ziyarat", "lives-of-ahlul-bayt"],
  },
  {
    slug: "germany",
    code: "de",
    region: "europe",
    names: { en: "Germany", ur: "جرمنی", ar: "ألمانيا", fa: "آلمان" },
    inPhrase: "in Germany",
    cities: ["Berlin", "Hamburg", "Munich", "Frankfurt", "Cologne"],
    zoneShort: "CET / CEST",
    timeZones: "Germany uses Central European Time (CET) and Central European Summer Time (CEST).",
    scheduling: "Afternoon slots after school and weekend lessons work well. Classes are confirmed in German local time.",
    fees: "Monthly plans can be compared in euros (EUR) on the pricing page.",
    intro: "Live online Shia Quran and Islamic studies classes for families in Germany, with one-to-one lessons arranged around school and work.",
    courseSlugs: [...coreCourses, "arabic-for-quran", "islamic-beliefs"],
  },
  {
    slug: "france",
    code: "fr",
    region: "europe",
    names: { en: "France", ur: "فرانس", ar: "فرنسا", fa: "فرانسه" },
    inPhrase: "in France",
    cities: ["Paris", "Lyon", "Marseille", "Toulouse", "Lille"],
    zoneShort: "CET / CEST",
    timeZones: "France uses Central European Time (CET) and Central European Summer Time (CEST).",
    scheduling: "Wednesday afternoons, evenings after school and weekends are popular. Every class is confirmed in French local time.",
    fees: "Monthly plans can be compared in euros (EUR) on the pricing page.",
    intro: "Online Shia Quran classes for children and adults in France, with live teachers, flexible times and a clear plan for each learner.",
    courseSlugs: [...coreCourses, "arabic-for-quran", "akhlaq-character"],
  },
  {
    slug: "italy",
    code: "it",
    region: "europe",
    names: { en: "Italy", ur: "اٹلی", ar: "إيطاليا", fa: "ایتالیا" },
    inPhrase: "in Italy",
    cities: ["Rome", "Milan", "Brescia", "Bologna", "Turin"],
    zoneShort: "CET / CEST",
    timeZones: "Italy uses Central European Time (CET) and Central European Summer Time (CEST).",
    scheduling: "Lessons are usually booked in the afternoon or evening after school, or at weekends, and confirmed in Italian local time.",
    fees: "Monthly plans can be compared in euros (EUR) on the pricing page.",
    intro: "Live one-to-one Shia Quran and Islamic studies classes for families in Italy, from first reading lessons to Tajweed and memorisation.",
    courseSlugs: [...coreCourses, "islamic-studies-children", "duas-ziyarat"],
  },
  {
    slug: "new-zealand",
    code: "nz",
    region: "oceania",
    names: { en: "New Zealand", ur: "نیوزی لینڈ", ar: "نيوزيلندا", fa: "نیوزیلند" },
    inPhrase: "in New Zealand",
    cities: ["Auckland", "Wellington", "Christchurch", "Hamilton"],
    zoneShort: "NZST / NZDT",
    timeZones: "New Zealand uses New Zealand Standard Time (NZST) and New Zealand Daylight Time (NZDT).",
    scheduling: "New Zealand is one of the first countries to start each day, so early-evening and weekend slots are usually the easiest to arrange. Times are confirmed in New Zealand local time.",
    fees: "Monthly plans are listed on the pricing page. Ask the academy which currency to use from New Zealand.",
    intro: "Online Shia Quran and Islamic studies classes for families in New Zealand, with live teachers and lesson times arranged around your day.",
    courseSlugs: [...coreCourses, "islamic-studies-children", "islamic-beliefs"],
  },
  {
    slug: "uae",
    code: "ae",
    region: "gulf",
    names: { en: "United Arab Emirates", ur: "متحدہ عرب امارات", ar: "الإمارات العربية المتحدة", fa: "امارات متحده عربی" },
    inPhrase: "in the UAE",
    cities: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Al Ain"],
    zoneShort: "GST · UTC+4",
    timeZones: "The UAE uses Gulf Standard Time (GST, UTC+4) all year, with no daylight saving.",
    scheduling: "Because the UAE does not change its clocks, a weekly class stays at the same time all year. Evening and weekend lessons are the most common choice.",
    fees: "Monthly plans are listed on the pricing page. Ask the academy which currency to use from the UAE.",
    intro: "Live online Shia Quran, Tajweed and Islamic studies classes for families in the UAE, for children and adults alike.",
    courseSlugs: [...coreCourses, "quran-with-tafseer", "nahjul-balagha"],
  },
  {
    slug: "saudi-arabia",
    code: "sa",
    region: "gulf",
    names: { en: "Saudi Arabia", ur: "سعودی عرب", ar: "المملكة العربية السعودية", fa: "عربستان سعودی" },
    inPhrase: "in Saudi Arabia",
    cities: ["Riyadh", "Jeddah", "Dammam", "Al-Khobar", "Qatif"],
    zoneShort: "AST · UTC+3",
    timeZones: "Saudi Arabia uses Arabia Standard Time (AST, UTC+3) all year, with no daylight saving.",
    scheduling: "Lessons are often booked after school or in the evening, and stay at the same local time all year because the clocks do not change.",
    fees: "Monthly plans are listed on the pricing page. Ask the academy which currency to use from Saudi Arabia.",
    intro: "Online Shia Quran and Islamic studies classes for families in Saudi Arabia, with one-to-one live lessons for children and adults.",
    courseSlugs: [...coreCourses, "quran-with-tafseer", "sahifa-sajjadiya"],
  },
  {
    slug: "kuwait",
    code: "kw",
    region: "gulf",
    names: { en: "Kuwait", ur: "کویت", ar: "الكويت", fa: "کویت" },
    inPhrase: "in Kuwait",
    cities: ["Kuwait City", "Hawalli", "Salmiya", "Jahra"],
    zoneShort: "AST · UTC+3",
    timeZones: "Kuwait uses Arabia Standard Time (AST, UTC+3) all year, with no daylight saving.",
    scheduling: "Evening lessons after school and weekend classes are the usual choice. Your class time stays the same all year.",
    fees: "Monthly plans are listed on the pricing page. Ask the academy which currency to use from Kuwait.",
    intro: "Live online Shia Quran, Tajweed and Islamic studies classes for families in Kuwait, taught one-to-one by caring teachers.",
    courseSlugs: [...coreCourses, "duas-ziyarat", "lives-of-ahlul-bayt"],
  },
  {
    slug: "oman",
    code: "om",
    region: "gulf",
    names: { en: "Oman", ur: "عمان", ar: "عُمان", fa: "عمان" },
    inPhrase: "in Oman",
    cities: ["Muscat", "Sohar", "Salalah", "Nizwa"],
    zoneShort: "GST · UTC+4",
    timeZones: "Oman uses Gulf Standard Time (GST, UTC+4) all year, with no daylight saving.",
    scheduling: "Afternoon and evening lessons fit well around school and work, and the time stays fixed all year.",
    fees: "Monthly plans are listed on the pricing page. Ask the academy which currency to use from Oman.",
    intro: "Online Shia Quran and Islamic studies classes for families in Oman, with live teachers and a learning plan for every student.",
    courseSlugs: [...coreCourses, "islamic-studies-children", "shia-fiqh"],
  },
  {
    slug: "qatar",
    code: "qa",
    region: "gulf",
    names: { en: "Qatar", ur: "قطر", ar: "قطر", fa: "قطر" },
    inPhrase: "in Qatar",
    cities: ["Doha", "Al Rayyan", "Al Wakrah", "Al Khor"],
    zoneShort: "AST · UTC+3",
    timeZones: "Qatar uses Arabia Standard Time (AST, UTC+3) all year, with no daylight saving.",
    scheduling: "Evening and weekend lessons are the most popular, and your class stays at the same local time all year.",
    fees: "Monthly plans are listed on the pricing page. Ask the academy which currency to use from Qatar.",
    intro: "Live one-to-one Shia Quran, Tajweed and Islamic studies classes for families in Qatar, for children and adults.",
    courseSlugs: [...coreCourses, "quran-with-tafseer", "islamic-beliefs"],
  },
];

export function getCountry(slug: string): Country | undefined {
  return countries.find((country) => country.slug === slug);
}

type CountriesIndexCopy = {
  eyebrow: string;
  title: string;
  description: string;
  regions: Record<CountryRegion, string>;
  viewCountry: string;
  trialBadge: string;
  helpTitle: string;
  helpDescription: string;
  whatsapp: string;
  bookTrial: string;
};

export const countriesIndexCopy: Record<Locale, CountriesIndexCopy> = {
  en: {
    eyebrow: "Countries we serve",
    title: "Online Shia Quran classes, wherever your family lives",
    description: "Choose your country to see the courses, teachers, class times and admission steps for families there. Every learner can start with a 2-day free trial.",
    regions: { americas: "North America", europe: "Europe", oceania: "Australia & New Zealand", gulf: "Gulf countries" },
    viewCountry: "View classes",
    trialBadge: "2-day free trial",
    helpTitle: "Don’t see your country?",
    helpDescription: "We teach families around the world. Message us on WhatsApp and we will arrange classes in your local time.",
    whatsapp: "Chat on WhatsApp",
    bookTrial: "Book a free trial",
  },
  ur: {
    eyebrow: "جن ممالک میں ہم پڑھاتے ہیں",
    title: "آپ کا خاندان جہاں بھی ہو، آن لائن شیعہ قرآن کلاسز",
    description: "اپنا ملک منتخب کریں اور وہاں کے خاندانوں کے لیے کورسز، اساتذہ، کلاس کے اوقات اور داخلے کا طریقہ دیکھیں۔ ہر طالب علم دو دن کے مفت ٹرائل سے آغاز کر سکتا ہے۔",
    regions: { americas: "شمالی امریکہ", europe: "یورپ", oceania: "آسٹریلیا اور نیوزی لینڈ", gulf: "خلیجی ممالک" },
    viewCountry: "کلاسز دیکھیں",
    trialBadge: "دو دن کا مفت ٹرائل",
    helpTitle: "آپ کا ملک فہرست میں نہیں؟",
    helpDescription: "ہم دنیا بھر کے خاندانوں کو پڑھاتے ہیں۔ واٹس ایپ پر پیغام بھیجیں، ہم آپ کے مقامی وقت کے مطابق کلاسز ترتیب دیں گے۔",
    whatsapp: "واٹس ایپ پر رابطہ کریں",
    bookTrial: "مفت ٹرائل بک کریں",
  },
  ar: {
    eyebrow: "الدول التي نخدمها",
    title: "دروس القرآن الشيعية عبر الإنترنت أينما كانت عائلتك",
    description: "اختر بلدك لتطّلع على الدورات والمعلمين ومواعيد الدروس وخطوات التسجيل للعائلات هناك. يمكن لكل طالب البدء بتجربة مجانية لمدة يومين.",
    regions: { americas: "أمريكا الشمالية", europe: "أوروبا", oceania: "أستراليا ونيوزيلندا", gulf: "دول الخليج" },
    viewCountry: "عرض الدروس",
    trialBadge: "تجربة مجانية ليومين",
    helpTitle: "لا تجد بلدك؟",
    helpDescription: "نعلّم عائلات في أنحاء العالم. راسلنا عبر واتساب وسنرتّب الدروس حسب توقيتك المحلي.",
    whatsapp: "تواصل عبر واتساب",
    bookTrial: "احجز تجربة مجانية",
  },
  fa: {
    eyebrow: "کشورهایی که در آن‌ها آموزش می‌دهیم",
    title: "کلاس آنلاین قرآن شیعه، هر جا که خانواده شما زندگی کند",
    description: "کشور خود را انتخاب کنید تا دوره‌ها، اساتید، زمان کلاس‌ها و مراحل ثبت‌نام را ببینید. هر دانش‌آموز می‌تواند با دو روز آزمایشی رایگان شروع کند.",
    regions: { americas: "آمریکای شمالی", europe: "اروپا", oceania: "استرالیا و نیوزیلند", gulf: "کشورهای حاشیه خلیج فارس" },
    viewCountry: "مشاهده کلاس‌ها",
    trialBadge: "دو روز آزمایشی رایگان",
    helpTitle: "کشور شما در فهرست نیست؟",
    helpDescription: "ما به خانواده‌هایی در سراسر جهان آموزش می‌دهیم. در واتساپ پیام دهید تا کلاس‌ها را به وقت محلی شما تنظیم کنیم.",
    whatsapp: "گفتگو در واتساپ",
    bookTrial: "رزرو جلسه آزمایشی رایگان",
  },
};

export const countryRegionOrder: readonly CountryRegion[] = ["americas", "europe", "gulf", "oceania"];
