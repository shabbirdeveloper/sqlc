import { describe, expect, it } from "vitest";

import { maxSearchTitleLength, publicMetadata, searchDescription } from "@/lib/seo";

describe("publicMetadata title", () => {
  it("keeps the brand suffix when the title fits in search results", () => {
    const { title } = publicMetadata({ locale: "en", path: "/faq", title: "Short title", description: "x" });
    expect(title).toEqual({ absolute: "Short title | Shia Quran Learning Center" });
  });

  it("drops the brand suffix from long titles but keeps it for link previews", () => {
    const long = "Online Shia Quran Classes for Kids & Adults";
    const metadata = publicMetadata({ locale: "en", path: "", title: long, description: "x" });
    expect(metadata.title).toEqual({ absolute: long });
    expect(`${long} | Shia Quran Learning Center`.length).toBeGreaterThan(maxSearchTitleLength);
    expect(metadata.openGraph?.title).toBe(`${long} | Shia Quran Learning Center`);
  });
});

describe("searchDescription", () => {
  it("adds the ending to a short description when the result fits", () => {
    expect(searchDescription("Follow a realistic Hifz and revision plan.", "Book a free trial."))
      .toBe("Follow a realistic Hifz and revision plan. Book a free trial.");
  });

  it("leaves long enough descriptions alone", () => {
    const text = "a".repeat(120);
    expect(searchDescription(text, "Book a free trial.")).toBe(text);
  });

  it("does not add an ending that would pass 160 characters", () => {
    const text = "a".repeat(100);
    expect(searchDescription(text, "b".repeat(70))).toBe(text);
  });
});
