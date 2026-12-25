import { describe, expect, it } from "vitest";

import { academyDescription, faqGroups, feesByCurrency } from "./faq";
import { academyGuide } from "./academy-guide";

function plan(classes: number, amount: number) {
  return {
    id: `p${classes}`, slug: `p${classes}`, title: `${classes} classes`, description: "", classes_per_month: classes, class_duration_minutes: 30,
    class_type: "", badge_text: null, is_featured: false, cta_label: "", cta_url: "", billing_period_label: "", display_order: classes, is_active: true,
    deleted_at: null, features: [], prices: [{ id: `x${classes}`, package_id: `p${classes}`, currency_code: "GBP", amount, is_active: true }],
  };
}

const pricing = {
  currencies: [
    { code: "GBP", name: "British Pound", symbol: "£", display_order: 1, is_active: true },
    { code: "USD", name: "US Dollar", symbol: "$", display_order: 2, is_active: true },
  ],
  packages: [plan(4, 21), plan(8, 24.5)],
};

describe("frequently asked questions", () => {
  it("answers the fee question from the live prices and skips currencies without fees", () => {
    expect(feesByCurrency(pricing).map(({ code }) => code)).toEqual(["GBP"]);
    const questions = faqGroups(pricing).flatMap(({ items }) => items);
    expect(questions.find(({ question }) => question.includes("cost"))?.answer).toContain("£21 for 4 classes to £24.50 for 8 classes (GBP)");
    expect(new Set(questions.map(({ question }) => question)).size).toBe(questions.length);
  });

  it("leaves fees out when there are none to show", () => {
    const questions = faqGroups({ currencies: [], packages: [] }).flatMap(({ items }) => items);
    expect(questions.some(({ question }) => /cost|How long/.test(question))).toBe(false);
  });

  it("writes the guide for AI assistants with courses, fees and country pages", () => {
    const guide = academyGuide({ courses: [{ slug: "quran-reading", title: "Quran Reading", summary: "Read\nfluently." }], pricing });
    expect(guide).toMatch(/^# Shia Quran Learning Center\n\n> /);
    expect(guide).toContain(academyDescription);
    expect(guide).toMatch(/- \[Quran Reading\]\(https?:\/\/[^)]+\/en\/courses\/quran-reading\): Read fluently\./);
    expect(guide).toContain("4 classes £21");
    expect(guide).toContain("/en/countries/uk)");
  });
});
