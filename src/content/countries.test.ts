import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { countries, countryWhatsappHref, getCountry } from "./countries";
import { courses } from "./public-pages";

describe("countries content", () => {
  it("lists the 13 requested countries with unique slugs", () => {
    expect(countries).toHaveLength(13);
    expect(new Set(countries.map(({ slug }) => slug)).size).toBe(13);
    for (const slug of ["australia", "canada", "usa", "uk", "germany", "france", "italy", "new-zealand", "uae", "saudi-arabia", "kuwait", "oman", "qatar"]) {
      expect(getCountry(slug)).toBeDefined();
    }
  });

  it("has a flag file for every country", () => {
    for (const { code } of countries) {
      expect(existsSync(join(process.cwd(), "public", "flags", `${code}.svg`))).toBe(true);
    }
  });

  it("only suggests courses that exist in the catalogue", () => {
    const known = new Set(courses.map(({ slug }) => slug));
    for (const country of countries) {
      for (const slug of country.courseSlugs) expect(known.has(slug)).toBe(true);
    }
  });

  it("builds an encoded WhatsApp link that names the country", () => {
    const href = countryWhatsappHref(getCountry("saudi-arabia")!);
    expect(href.startsWith("https://wa.me/923706882004?text=")).toBe(true);
    expect(decodeURIComponent(href.split("text=")[1]!)).toContain("Saudi Arabia");
  });
});
