/**
 * The search phrase a course page is built around, for courses where families search with
 * different words than the course name (Ahrefs, December 2026: "online tajweed classes" and
 * "online hifz classes" have low difficulty in the US and UK).
 */
type CourseSearchFocus = {
  /** Short line shown above the course name. */
  label: string;
  title: string;
  description: string;
};

export const courseSearchFocus: Partial<Record<string, CourseSearchFocus>> = {
  "quran-with-tajweed": {
    label: "Online Tajweed classes",
    title: "Online Tajweed Classes for Kids & Adults",
    description:
      "Online Tajweed classes for kids and adults: apply practical Tajweed rules verse by verse with a live one-to-one teacher, male or female. Book a free trial.",
  },
  "quran-memorization": {
    label: "Online Hifz classes",
    title: "Online Hifz Classes for Kids & Adults",
    description:
      "Online Hifz classes for kids and adults: follow a realistic memorization and revision plan with a live one-to-one Quran teacher, male or female.",
  },
};
