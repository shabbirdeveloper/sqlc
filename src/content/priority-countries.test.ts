import { describe, expect, it } from "vitest";

import nextConfig from "../../next.config";
import { getCountry } from "./countries";
import { priorityCountries } from "./priority-countries";

const entries = Object.entries(priorityCountries).flatMap(([slug, entry]) => (entry ? [{ slug, ...entry }] : []));

describe("priority country pages", () => {
  it("covers the four target countries with their own language tag, currency and wording", () => {
    expect(entries.map(({ slug }) => slug).sort()).toEqual(["australia", "canada", "uk", "usa"]);
    for (const field of ["hreflang", "currency", "title", "description"] as const) {
      expect(new Set(entries.map((entry) => entry[field])).size).toBe(4);
    }
    const bodies = entries.flatMap(({ sections }) => sections.map(({ body }) => body));
    expect(new Set(bodies).size).toBe(bodies.length);
    for (const { slug, description } of entries) {
      expect(getCountry(slug)).toBeDefined();
      expect(description.length).toBeLessThanOrEqual(160);
    }
  });

  it("sends the old guide of every priority country to its country page", async () => {
    const [redirect] = await nextConfig.redirects!();
    expect(redirect).toMatchObject({ destination: "/en/countries/:country", permanent: true });
    for (const { slug } of entries) expect(redirect!.source).toMatch(new RegExp(`[(|]${slug}[)|]`));
  });
});
