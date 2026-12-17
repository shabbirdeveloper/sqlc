import type { Locale } from "@/i18n/config";

export const familySizes = [2, 3, 4, 5] as const;

export type FamilyFee = { package_id: string; currency_code: string; amount: number };

export type FamilyTier = {
  student_count: number;
  discount_percent: number;
  is_visible: boolean;
  /** Exact fees set in the admin. Every other fee is worked out from the plan. */
  fees: FamilyFee[];
};

/** Used until the family pricing tables exist: every size shown, no discount. */
export const defaultFamilyTiers: FamilyTier[] = familySizes.map((students) => ({
  student_count: students,
  discount_percent: 0,
  is_visible: true,
  fees: [],
}));

/** The plan's own fee for every student, less the family discount. */
export function familyFee(feePerStudent: number, students: number, discountPercent = 0): number {
  return Math.round((feePerStudent * 100 * students * (100 - discountPercent)) / 100) / 100;
}

/** The fee to show for a family: the exact fee from the admin, or the worked-out one. */
export function resolveFamilyFee(tier: FamilyTier, packageId: string, currencyCode: string, feePerStudent: number): number {
  const exact = tier.fees.find((fee) => fee.package_id === packageId && fee.currency_code === currencyCode);
  return exact ? exact.amount : familyFee(feePerStudent, tier.student_count, tier.discount_percent);
}

type FamilyPackageCopy = {
  eyebrow: string;
  title: string;
  description: string;
  currency: string;
  students: (count: number) => string;
  classesEach: (count: number) => string;
  classesTotal: (count: number) => string;
  points: string[];
  perMonth: string;
  action: string;
  message: (count: number) => string;
  teachersTitle: string;
  teachersDescription: string;
  teachers: { title: string; description: string }[];
};

export const familyPackageCopy: Record<Locale, FamilyPackageCopy> = {
  en: {
    eyebrow: "Family Package",
    title: "One plan for the whole family",
    description: "Enrol two to five students together. Each card shows the total monthly fee and classes for the family.",
    currency: "Show fees in",
    students: (count) => `${count} Students`,
    classesEach: (count) => `${count} classes per student`,
    classesTotal: (count) => `${count} classes in total`,
    points: ["Separate one-to-one classes for every student", "Each student can start at their own level"],
    perMonth: "/month",
    action: "Ask on WhatsApp",
    message: (count) => `Assalamu Alaikum, I would like to ask about the Family Package for ${count} students.`,
    teachersTitle: "Female and male Quran teachers available",
    teachersDescription: "Tell us your preference for each student when you book the free trial. It applies to every package on this page.",
    teachers: [
      { title: "Female Quran teachers", description: "For girls, sisters and young children" },
      { title: "Male Quran teachers", description: "For boys, brothers and adult learners" },
    ],
  },
  ur: {
    eyebrow: "فیملی پیکج",
    title: "پورے خاندان کے لیے ایک پیکج",
    description: "دو سے پانچ طلبہ کو ایک ساتھ داخل کروائیں۔ ہر کارڈ میں پورے خاندان کی کل ماہانہ فیس اور کلاسز درج ہیں۔",
    currency: "فیس کی کرنسی",
    students: (count) => `${count} طلبہ`,
    classesEach: (count) => `فی طالب علم ${count} کلاسز`,
    classesTotal: (count) => `کل ${count} کلاسز`,
    points: ["ہر طالب علم کی الگ انفرادی کلاس", "ہر طالب علم اپنی سطح سے آغاز کر سکتا ہے"],
    perMonth: "ماہانہ",
    action: "واٹس ایپ پر پوچھیں",
    message: (count) => `السلام علیکم، میں ${count} طلبہ کے فیملی پیکج کے بارے میں معلومات چاہتا/چاہتی ہوں۔`,
    teachersTitle: "خواتین اور مرد قرآن ٹیچرز دستیاب ہیں",
    teachersDescription: "مفت ٹرائل بک کرتے وقت ہر طالب علم کے لیے اپنی ترجیح بتائیں۔ یہ سہولت اس صفحے کے ہر پیکج میں شامل ہے۔",
    teachers: [
      { title: "خواتین قرآن ٹیچرز", description: "بچیوں، خواتین اور چھوٹے بچوں کے لیے" },
      { title: "مرد قرآن ٹیچرز", description: "لڑکوں، مردوں اور بالغ طلبہ کے لیے" },
    ],
  },
  ar: {
    eyebrow: "باقة العائلة",
    title: "باقة واحدة لجميع أفراد العائلة",
    description: "سجّلوا من طالبين إلى خمسة طلاب معًا. تعرض كل بطاقة إجمالي الرسوم الشهرية وعدد الحصص للعائلة.",
    currency: "عملة الرسوم",
    students: (count) => (count === 2 ? "طالبان" : `${count} طلاب`),
    classesEach: (count) => `لكل طالب: ${count} حصة`,
    classesTotal: (count) => `الإجمالي: ${count} حصة`,
    points: ["حصص فردية مستقلة لكل طالب", "يمكن لكل طالب أن يبدأ من مستواه"],
    perMonth: "شهريًا",
    action: "اسألوا عبر واتساب",
    message: (count) => `السلام عليكم، أود الاستفسار عن باقة العائلة (عدد الطلاب: ${count}).`,
    teachersTitle: "تتوفر معلمات ومعلمون للقرآن الكريم",
    teachersDescription: "أخبرونا بتفضيلكم لكل طالب عند حجز الحصة التجريبية المجانية. ينطبق ذلك على جميع الباقات في هذه الصفحة.",
    teachers: [
      { title: "معلمات القرآن", description: "للبنات والنساء والأطفال الصغار" },
      { title: "معلمو القرآن", description: "للأولاد والرجال والمتعلمين البالغين" },
    ],
  },
  fa: {
    eyebrow: "بسته خانواده",
    title: "یک بسته برای همه خانواده",
    description: "دو تا پنج دانش‌آموز را با هم ثبت‌نام کنید. هر کارت مجموع شهریه ماهانه و کلاس‌های خانواده را نشان می‌دهد.",
    currency: "واحد پول شهریه",
    students: (count) => `${count} دانش‌آموز`,
    classesEach: (count) => `${count} کلاس برای هر دانش‌آموز`,
    classesTotal: (count) => `در مجموع ${count} کلاس`,
    points: ["کلاس خصوصی جداگانه برای هر دانش‌آموز", "هر دانش‌آموز می‌تواند از سطح خود شروع کند"],
    perMonth: "ماهانه",
    action: "پرسش در واتساپ",
    message: (count) => `سلام علیکم، درباره بسته خانواده برای ${count} دانش‌آموز سؤال دارم.`,
    teachersTitle: "معلمان زن و مرد قرآن در دسترس هستند",
    teachersDescription: "هنگام رزرو کلاس آزمایشی رایگان، ترجیح خود را برای هر دانش‌آموز بگویید. این امکان برای همه بسته‌های این صفحه است.",
    teachers: [
      { title: "معلمان زن قرآن", description: "برای دختران، بانوان و کودکان خردسال" },
      { title: "معلمان مرد قرآن", description: "برای پسران، آقایان و بزرگسالان" },
    ],
  },
};
