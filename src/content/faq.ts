import { countries } from "@/content/countries";
import { siteName } from "@/lib/seo";
import type { PricingData } from "@/server/repositories/pricing-repository";

export type Question = { question: string; answer: string };
export type QuestionGroup = { title: string; items: Question[] };

/** One factual sentence that defines the academy, reused wherever machines read about it. */
export const academyDescription =
  `${siteName} is an online academy offering live one-to-one Shia Quran, Tajweed, Hifz and Islamic studies classes for children and adults, with male and female teachers.`;

export type CurrencyFees = { code: string; name: string; plans: { classes: number; minutes: number; amount: number; label: string }[] };

/** Current monthly fees for one student, by currency. */
export function feesByCurrency({ currencies, packages }: Pick<PricingData, "currencies" | "packages">): CurrencyFees[] {
  const format = new Intl.NumberFormat("en", { minimumFractionDigits: 2, maximumFractionDigits: 2, trailingZeroDisplay: "stripIfInteger" });
  return currencies.flatMap(({ code, name, symbol }) => {
    const plans = packages.flatMap((plan) => {
      const price = plan.prices.find(({ currency_code }) => currency_code === code);
      return price
        ? [{ classes: plan.classes_per_month, minutes: plan.class_duration_minutes, amount: price.amount, label: `${symbol}${format.format(price.amount)}` }]
        : [];
    });
    return plans.length ? [{ code, name, plans }] : [];
  });
}

function feeAnswer(fees: CurrencyFees[]): string {
  const ranges = fees.map(({ code, plans }) => {
    const [lowest, highest] = [plans.reduce((a, b) => (b.amount < a.amount ? b : a)), plans.reduce((a, b) => (b.amount > a.amount ? b : a))];
    return lowest.amount === highest.amount
      ? `${lowest.label} (${code})`
      : `${lowest.label} for ${lowest.classes} classes to ${highest.label} for ${highest.classes} classes (${code})`;
  });
  return `Monthly fees for one student are ${ranges.join("; ")}. The Pricing page shows every plan.`;
}

export function faqGroups(pricing: Pick<PricingData, "currencies" | "packages">): QuestionGroup[] {
  const fees = feesByCurrency(pricing);
  const minutes = [...new Set(fees.flatMap(({ plans }) => plans.map((plan) => plan.minutes)))].sort((a, b) => a - b);
  const plans = [...new Set(fees.flatMap(({ plans: list }) => list.map((plan) => plan.classes)))].sort((a, b) => a - b);

  return [
    {
      title: "About the academy",
      items: [
        { question: `What is ${siteName}?`, answer: academyDescription },
        {
          question: "Is this a Shia Quran academy?",
          answer: "Yes. Teaching is rooted in the teachings of the Ahlul Bayt (A.S.). Alongside the Quran, learners can study Shia beliefs, Shia Fiqh, Nahjul Balagha, Sahifa Sajjadiya, and Duas and Ziyarat.",
        },
        {
          question: "Which countries do you teach in?",
          answer: `Classes are online, so learners can join from anywhere with a stable internet connection. We have local information for families in ${countries.map(({ names }) => names.en).join(", ")}.`,
        },
        {
          question: "Are there Shia Quran classes near me?",
          answer: "All our classes are online, so there is no centre to travel to. A teacher meets the learner live on video at a time agreed in your local time zone.",
        },
      ],
    },
    {
      title: "Classes and courses",
      items: [
        {
          question: "How do online Quran classes work?",
          answer: "The learner joins a live one-to-one video lesson from home on a laptop, tablet or phone. The teacher listens, corrects and explains, and then sets practice for the next lesson.",
        },
        {
          question: "What age can children start, and can adults join?",
          answer: "Classes are open to children, teenagers and adults. The trial lessons show whether a young child is ready and where each learner should begin.",
        },
        {
          question: "Can a complete beginner learn to read the Quran?",
          answer: "Yes. Beginners start from Arabic letters and Noorani Qaida, then learn to join letters and read the Quran step by step.",
        },
        {
          question: "What is the difference between Quran reading, Tajweed and Hifz?",
          answer: "Quran reading teaches letters, joining and fluent recitation. Tajweed teaches the rules for pronouncing each letter correctly. Hifz is memorising the Quran with regular revision. Most learners begin with reading, then add Tajweed or Hifz.",
        },
        ...(minutes.length
          ? [{ question: "How long is each online Quran class?", answer: `Each class is ${minutes.join(" or ")} minutes. You can choose ${new Intl.ListFormat("en", { type: "disjunction" }).format(plans.map(String))} classes a month.` }]
          : []),
        {
          question: "Which languages do you teach in?",
          answer: "Our course listings include English, Urdu, Arabic and Farsi. Tell us which language you prefer when you book the trial and we will confirm a suitable teacher.",
        },
      ],
    },
    {
      title: "Teachers and safety",
      items: [
        {
          question: "Can I choose a female Quran teacher?",
          answer: "Yes. The academy has both male and female teachers. Tell us your preference when you book the trial and we will match the learner with a suitable teacher.",
        },
        {
          question: "Can parents follow their child’s progress?",
          answer: "Yes. Teachers give feedback on lessons, and family accounts are designed to show schedules, attendance and published progress reports.",
        },
      ],
    },
    {
      title: "Fees and free trial",
      items: [
        ...(fees.length ? [{ question: "How much do online Shia Quran classes cost?", answer: feeAnswer(fees) }] : []),
        {
          question: "Is there a free trial?",
          answer: "Yes. The trial is free for 2 days. The teacher checks the starting level and recommends a course and weekly plan. No payment is taken for the trial.",
        },
        {
          question: "Is there a family package for siblings?",
          answer: "Yes. Two to five students can enrol together. Every student has separate one-to-one classes and can start at their own level.",
        },
        {
          question: "How do I enrol?",
          answer: "Send us a WhatsApp message or fill in the free trial form with the learner’s age, level and preferred times. We match a teacher, you attend the 2-day trial, and then you choose a monthly plan.",
        },
      ],
    },
  ];
}
