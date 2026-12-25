import type { Region } from "@/i18n/regions";

type GuideQuestion = { question: string; answer: string };

type InternationalGuide = {
  label: string;
  title: string;
  description: string;
  scheduling: string;
  fees: string;
  courseSlugs: readonly string[];
  questions: readonly GuideQuestion[];
};

export const internationalGuides = {
  europe: {
    label: "Europe",
    title: "Online Shia Quran Classes in Europe",
    description:
      "Find live Quran and Shia Islamic studies online from Europe. Check the available currencies and request a trial in your local time zone.",
    scheduling:
      "Enter your country and city rather than a single Europe time. For example, a learner may use Europe/Paris or Europe/Helsinki. If you travel between countries, note the time zone where you will usually attend classes.",
    fees:
      "Look for EUR on the pricing page where offered. If you live in a country that uses a different currency, ask the academy about the available payment currency before you choose a package.",
    courseSlugs: ["quran-reading", "shia-fiqh", "lives-of-ahlul-bayt"],
    questions: [
      { question: "Can we request a teacher who explains in a familiar language?", answer: "Add the learner’s preferred teaching language in the trial request. Course listings show teaching languages and the academy confirms the available teacher when arranging the lesson." },
      { question: "Can I study Shia Islamic subjects as well as recitation?", answer: "Yes. Browse separate courses in Quran Reading, Shia Fiqh and the lives of the Ahlul Bayt, and tell the academy which subject you are interested in." },
    ],
  },
} satisfies Record<Region, InternationalGuide>;
