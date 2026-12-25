import { instagramUrl, whatsappNumber } from "@/content/contact";
import { countries } from "@/content/countries";
import { academyDescription, faqGroups, feesByCurrency } from "@/content/faq";
import { siteName, siteUrl } from "@/lib/seo";
import type { PricingData } from "@/server/repositories/pricing-repository";

type GuideInput = {
  courses: readonly { slug: string; title: string; summary: string }[];
  pricing: Pick<PricingData, "currencies" | "packages">;
};

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

/** The plain-text guide at /llms.txt that tells AI assistants what the academy offers. */
export function academyGuide({ courses, pricing }: GuideInput): string {
  const link = (title: string, path: string, note?: string) => `- [${oneLine(title)}](${siteUrl(path)})${note ? `: ${oneLine(note)}` : ""}`;
  const fees = feesByCurrency(pricing);

  return [
    `# ${siteName}`,
    `> ${academyDescription}`,
    [
      `- Website: ${siteUrl("/en")}`,
      `- WhatsApp: +${whatsappNumber}`,
      `- Instagram: ${instagramUrl}`,
      "- Class format: live, online, one-to-one",
      "- Free trial: 2 days, no payment taken",
      "- Website languages: English, Urdu, Arabic, Farsi",
    ].join("\n"),
    [
      "## Main pages",
      link("Free trial", "/en/free-trial", "Request the 2-day free trial"),
      link("Pricing", "/en/pricing", "Monthly plans and the Family Package"),
      link("Teachers", "/en/teachers"),
      link("How classes work", "/en/how-it-works"),
      link("Frequently asked questions", "/en/faq"),
      link("About", "/en/about"),
      link("Safeguarding", "/en/safeguarding"),
      link("Contact", "/en/contact"),
    ].join("\n"),
    ["## Courses", ...courses.map(({ slug, title, summary }) => link(title, `/en/courses/${slug}`, summary))].join("\n"),
    ...(fees.length
      ? [[
          "## Monthly fees for one student",
          ...fees.map(({ code, name, plans }) => `- ${name} (${code}): ${plans.map((plan) => `${plan.classes} classes ${plan.label}`).join(", ")}`),
        ].join("\n")]
      : []),
    ["## Information by country", ...countries.map(({ slug, names, inPhrase }) => link(names.en, `/en/countries/${slug}`, `Online Shia Quran classes ${inPhrase}`))].join("\n"),
    ["## Questions and answers", ...faqGroups(pricing).flatMap(({ items }) => items.map(({ question, answer }) => `### ${question}\n${answer}`))].join("\n\n"),
  ].join("\n\n") + "\n";
}
