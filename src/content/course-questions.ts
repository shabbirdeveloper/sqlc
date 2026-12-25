import type { Question } from "@/content/faq";
import type { Course } from "@/content/public-pages";

/** The questions answered on every course page. */
export function courseQuestions(course: Pick<Course, "title" | "classType" | "duration" | "level" | "ageGroup" | "languages">): Question[] {
  return [
    { question: `Who is the ${course.title} course for?`, answer: `Learners: ${course.ageGroup}. Level: ${course.level}.` },
    { question: "What is the class format?", answer: `${course.classType} online lessons, ${course.duration} per lesson.` },
    ...(course.languages.length ? [{ question: "Which languages is it taught in?", answer: `${course.languages.join(", ")}. Tell us your preference and we will confirm which teacher is available.` }] : []),
    { question: "How do I know where to start?", answer: "Use the 2-day free trial to talk through your goals and current level with a teacher. No payment is taken for the trial." },
  ];
}
