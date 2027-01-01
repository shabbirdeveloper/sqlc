/**
 * Search result titles for courses, by URL slug. Parents search for "Shia Quran classes", which the
 * visible course names leave out. Keep each title within 60 characters.
 */
const courseSearchTitles: Readonly<Record<string, string>> = {
  "quran-foundations": "Online Shia Quran Classes for Beginners",
  "quran-reading": "Online Shia Quran Reading Classes",
  "quran-with-tajweed": "Online Shia Quran Classes with Tajweed",
  "quran-memorization": "Online Shia Quran Memorization (Hifz) Classes",
  "quran-with-tafseer": "Online Shia Quran Tafseer Course",
  "nahjul-balagha": "Online Nahjul Balagha Course",
  "sahifa-sajjadiya": "Online Sahifa Sajjadiya Course",
  "islamic-beliefs": "Online Shia Islamic Beliefs Course",
  "shia-fiqh": "Online Shia Fiqh Classes",
  "akhlaq-character": "Online Shia Akhlaq & Character Course",
  "seerah-prophet": "Seerah of the Prophet Course",
  "lives-of-ahlul-bayt": "Online Ahlul Bayt History Course",
  "arabic-for-quran": "Online Arabic for Quran Course",
  "duas-ziyarat": "Online Duas & Ziyarat Course",
  "islamic-studies-children": "Online Shia Islamic Studies for Children",
};

export function courseSearchTitle({ slug, title }: { slug: string; title: string }): string {
  return Object.hasOwn(courseSearchTitles, slug) ? courseSearchTitles[slug] : `${title} Online Course`;
}

export const courseSlugsWithSearchTitle = Object.keys(courseSearchTitles);
