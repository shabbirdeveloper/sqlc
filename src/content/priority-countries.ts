/**
 * Extra content for the four countries the academy focuses on. The search phrases come from
 * docs/international-seo.md. Fees are never written here: the page reads them from Pricing.
 */
type PriorityCountry = {
  /** Tells search engines which country's English speakers a page is for. */
  hreflang: string;
  currency: string;
  title: string;
  description: string;
  sections: readonly { title: string; body: string }[];
  questions: readonly { question: string; answer: string }[];
};

export const priorityCountries: Partial<Record<string, PriorityCountry>> = {
  uk: {
    hreflang: "en-GB",
    currency: "GBP",
    title: "Online Shia Quran Classes in the UK for Kids & Adults",
    description:
      "Live one-to-one Shia Quran classes for UK families with male and female teachers. See fees in pounds, UK lesson times and book a 2-day free trial.",
    sections: [
      {
        title: "Shia Quran classes for children in the UK",
        body: "Children can start with Arabic letters, move on to fluent reading, or work on Tajweed and memorisation. Lessons are one-to-one, so a child who is shy in a busy group has the teacher’s full attention. Brothers and sisters can each start at their own level.",
      },
      {
        title: "Lessons alongside your local madrasah",
        body: "Many children already go to a madrasah or weekend school. Tell the teacher which surahs, Qaida page or Tajweed rules they are on, and use the online lesson for the extra reading practice they need between sessions.",
      },
      {
        title: "Quran lessons for adults",
        body: "Adults can begin from the first letters, return to reading after a long break, or study Tajweed, Tafseer and Shia Fiqh. Evening and weekend times can be requested around work and family.",
      },
      {
        title: "Lesson times in the UK",
        body: "Lessons are agreed in UK time. When the clocks move between GMT and British Summer Time, in March and October, your lesson keeps the same UK clock time. Tell us in advance about school holidays or a different routine in Ramadan and Muharram.",
      },
    ],
    questions: [
      {
        question: "Where should my child start if they already read short surahs?",
        answer: "Tell the teacher what your child reads comfortably and where they hesitate. The trial shows whether Quran Reading or Tajweed is the better place to start.",
      },
      {
        question: "Do you have Shia Quran classes near me in London, Birmingham or Manchester?",
        answer: "Classes are online, so you can join from home in London, Birmingham, Manchester or any other part of the UK. There is no travel, and the teacher meets the learner live on video.",
      },
    ],
  },
  usa: {
    hreflang: "en-US",
    currency: "USD",
    title: "Shia Quran Classes Online in the USA for Kids & Adults",
    description:
      "Live one-to-one Shia Quran classes online for US families with male and female teachers. See fees in dollars, times in your state and book a 2-day free trial.",
    sections: [
      {
        title: "Shia Quran classes for kids in the USA",
        body: "When the nearest Islamic center is a long drive away, a live lesson at home makes a weekly routine easier to keep. Kids can start with Arabic letters, build fluent reading, or work on Tajweed and memorization with a teacher who works only with them.",
      },
      {
        title: "Shia Quran classes for adults",
        body: "Adults and college students can start from the beginning, correct their recitation, or study Tafseer, Nahjul Balagha and Shia Fiqh. You can ask for early morning, evening or weekend times.",
      },
      {
        title: "A time that works in your state",
        body: "Send us your city, not just “US time”. After school in New York is three hours earlier than after school in Los Angeles. Most states change their clocks in March and November, while Hawaii and most of Arizona do not, so we confirm every lesson in your own local time.",
      },
      {
        title: "Lessons for siblings",
        body: "Brothers and sisters often read at different levels. Each one can have a separate lesson and plan, and parents can ask for times close together so the whole family is finished in one evening.",
      },
    ],
    questions: [
      {
        question: "Can siblings start at different levels?",
        answer: "Yes. Tell us what each child can already read and what they want to learn. The trial finds the right starting point for each of them.",
      },
      {
        question: "Can I take Shia Quran classes from any US state?",
        answer: "Yes. Classes are online, so you can join from any state with a stable internet connection. Give us your city and preferred local time, and we will confirm the lesson in that time zone.",
      },
    ],
  },
  canada: {
    hreflang: "en-CA",
    currency: "CAD",
    title: "Online Shia Quran Classes in Canada for Kids & Adults",
    description:
      "Live one-to-one Shia Quran classes for families across Canada with male and female teachers. See fees in Canadian dollars and book a 2-day free trial.",
    sections: [
      {
        title: "Online Quran classes for kids in Canada",
        body: "Learning from home helps families keep a steady routine through snow days, school activities and long drives. Children can learn Arabic letters, fluent reading, Tajweed or short surahs with a teacher who gives them the whole lesson.",
      },
      {
        title: "Adults and returning learners",
        body: "If you memorized parts of the Quran years ago, tell the teacher which passages you still know. A plan can begin with revision and then add new verses. Adults can also study Tajweed, Islamic beliefs and Shia Fiqh.",
      },
      {
        title: "Teaching language",
        body: "Some children follow instructions best in English, while others are used to another language at home. Write the language you prefer in the trial form and we will check which teacher is available.",
      },
      {
        title: "Lesson times from Vancouver to St. John’s",
        body: "Canada spans several time zones, so share your city and two possible times. Most provinces change their clocks in March and November, while most of Saskatchewan does not. We confirm your lesson in your own local time.",
      },
    ],
    questions: [
      {
        question: "Can an adult restart Quran memorization after a break?",
        answer: "Yes. In the trial request, mention the passages you already know and how much time you have for revision. The teacher uses that to suggest a starting plan you can keep up with.",
      },
      {
        question: "Can a parent attend the trial with a child?",
        answer: "A parent can help explain the child’s goals and availability. Tell us when you book how you would like to take part.",
      },
    ],
  },
  australia: {
    hreflang: "en-AU",
    currency: "AUD",
    title: "Online Shia Quran Classes in Australia for Kids & Adults",
    description:
      "Live one-to-one Shia Quran classes for Australian families with male and female teachers. See fees in Australian dollars and book a 2-day free trial.",
    sections: [
      {
        title: "Online Quran classes for kids in Australia",
        body: "Children can learn Arabic letters, reading, Tajweed and short surahs in a live lesson at home. The teacher works with one child at a time and shows parents what to practise before the next class.",
      },
      {
        title: "Online Quran classes for adults",
        body: "Adults can start with the alphabet, improve their recitation, or learn Quranic Arabic and the meaning of daily duas. Choose a time you can keep every week, even if it is one short lesson.",
      },
      {
        title: "Daylight saving and your lesson time",
        body: "New South Wales, Victoria, South Australia, Tasmania and the ACT change their clocks in October and April. Queensland, Western Australia and the Northern Territory do not. Tell us your city and we will confirm the lesson in that local time.",
      },
      {
        title: "Weekend lessons",
        body: "If weekdays are full, ask for a Saturday or Sunday. Australia is ahead of most of the world, so your lesson can fall on a different calendar day for the teacher. Check the day as well as the time in your confirmation.",
      },
    ],
    questions: [
      {
        question: "Can I request a Saturday or Sunday lesson?",
        answer: "Yes. Send us your preferred weekend day and one backup time. We will confirm which one matches a teacher’s availability.",
      },
      {
        question: "Can we join from a regional town?",
        answer: "Yes. Classes are online, so learners can join from Sydney, Melbourne, Brisbane, Perth, Adelaide or a regional town, as long as the internet connection is stable.",
      },
    ],
  },
};
