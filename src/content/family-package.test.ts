import { describe, expect, it } from "vitest";

import { familyFee, familyPackageCopy, familySizes, resolveFamilyFee } from "@/content/family-package";
import { locales } from "@/i18n/config";

describe("family package", () => {
  it("adds up the plan fee for every student without rounding drift", () => {
    expect(familySizes.map((students) => familyFee(30, students))).toEqual([60, 90, 120, 150]);
    expect(familyFee(19.99, 3)).toBe(59.97);
  });

  it("takes the discount off the family total", () => {
    expect(familyFee(30, 2, 10)).toBe(54);
    expect(familyFee(35, 3, 12.5)).toBe(91.88);
  });

  it("uses an exact fee from the admin only for its own plan and currency", () => {
    const tier = {
      student_count: 2,
      discount_percent: 10,
      is_visible: true,
      fees: [{ package_id: "four", currency_code: "USD", amount: 50 }],
    };
    expect(resolveFamilyFee(tier, "four", "USD", 30)).toBe(50);
    expect(resolveFamilyFee(tier, "four", "GBP", 20)).toBe(36);
    expect(resolveFamilyFee(tier, "eight", "USD", 35)).toBe(63);
  });

  it("describes both teacher options and names the family size in every language", () => {
    for (const locale of locales) {
      const copy = familyPackageCopy[locale];
      expect(copy.teachers).toHaveLength(2);
      for (const students of [3, 4, 5]) {
        expect(copy.students(students)).toContain(String(students));
        expect(copy.message(students)).toContain(String(students));
      }
    }
  });
});
