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
  usa: {
    label: "United States",
    title: "Online Shia Quran Classes in the USA",
    description:
      "Find live Shia Quran lessons for children and adults in the United States. Plan around your local time zone and request a free trial.",
    scheduling:
      "Start with a time that works after school, work or weekend activities. Include your city or the time zone shown on your device, such as America/New_York or America/Los_Angeles, plus two possible lesson times. The academy can then check those windows with a suitable teacher.",
    fees:
      "Check the USD line on the fees page and compare the number of classes per month. Families booking for more than one child can ask about each learner’s starting level and schedule in the trial request.",
    courseSlugs: ["quran-foundations", "quran-reading", "islamic-studies-children"],
    questions: [
      { question: "Can siblings start at different levels?", answer: "Yes. Let the academy know what each learner can already read and what they want to learn. The trial helps identify a starting point for each learner." },
      { question: "How should I request a lesson from Arizona or Hawaii?", answer: "Give your city and your preferred local time. The academy can use that information to confirm the right time instead of relying on a broad label such as US time." },
    ],
  },
  uk: {
    label: "United Kingdom",
    title: "Online Shia Quran Classes in the UK",
    description:
      "Explore live Quran and Tajweed lessons for UK families. Compare fees in GBP and ask for a free trial around your family’s timetable.",
    scheduling:
      "Use Europe/London and say whether your preference is a weekday after school or a weekend. For a weekly class, ask for confirmation in UK local time. This keeps the intended lesson time clear when the clocks change between GMT and British Summer Time.",
    fees:
      "Look for the GBP price in the current monthly packages. If your child already attends a madrasah, let the teacher know what they are learning there so the online trial can focus on the reading or Tajweed practice they need.",
    courseSlugs: ["quran-foundations", "quran-with-tajweed", "duas-ziyarat"],
    questions: [
      { question: "Where should my child start if they already read short surahs?", answer: "Tell the teacher what your child reads comfortably and where they hesitate. They can use the trial to decide whether Quran Reading or Tajweed is the better fit." },
      { question: "What if our school-holiday routine is different?", answer: "Include any dates when your usual schedule changes and discuss them with the academy before you confirm a monthly plan." },
    ],
  },
  canada: {
    label: "Canada",
    title: "Online Shia Quran Classes in Canada",
    description:
      "Plan an online Shia Quran trial in your Canadian time zone. Explore courses, see where to find CAD fees, and share your preferred learning language.",
    scheduling:
      "Include your city alongside your preferred days and times. A lesson requested after school in Vancouver, Toronto or St. John’s needs a different time-zone setting. Give the academy a backup window in case your first choice is unavailable.",
    fees:
      "Check for CAD beside the package you are considering. If a learner understands instructions best in a particular language, include it in the request so the academy can check teacher availability.",
    courseSlugs: ["quran-reading", "quran-memorization", "islamic-studies-children"],
    questions: [
      { question: "Can an adult restart Quran memorization after a break?", answer: "Yes. In the trial request, mention the passages you already know and how much revision time you can set aside. The teacher can use that to suggest an achievable starting plan." },
      { question: "Can a parent attend the trial with a child?", answer: "A parent can help explain the child’s goals and availability. Contact the academy when booking to confirm how you would like to take part." },
    ],
  },
  australia: {
    label: "Australia",
    title: "Online Shia Quran Classes in Australia",
    description:
      "Explore online Shia Quran lessons from Australia. Share your local time when requesting a free trial and compare packages in AUD.",
    scheduling:
      "Use a city-based time zone such as Australia/Perth, Australia/Brisbane or Australia/Sydney. If weekends suit you, include the local day as well as the time. A proposed slot can fall on a different calendar day for the teacher, so check the written confirmation.",
    fees:
      "Look for the AUD line and compare class frequency. Start by choosing a time you can repeat during a normal school or working week, then discuss which package fits after the trial.",
    courseSlugs: ["quran-with-tajweed", "quran-memorization", "arabic-for-quran"],
    questions: [
      { question: "What if clocks change in my state?", answer: "Tell the academy your city and ask for the recurring lesson time to be confirmed in that time zone. Check your calendar again when local clocks change." },
      { question: "Can I request a Saturday or Sunday lesson?", answer: "Include your preferred weekend day and one backup option in the request. The academy will confirm which options match teacher availability." },
    ],
  },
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
