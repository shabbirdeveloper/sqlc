import { describe, expect, it } from "vitest";

import { estimateReadingMinutes, parseArticleBody } from "@/lib/article-body";

describe("parseArticleBody", () => {
  it("keeps plain articles as paragraphs", () => {
    expect(parseArticleBody("First paragraph.\n\nSecond - with a dash.")).toEqual([
      { type: "paragraph", content: [{ text: "First paragraph." }] },
      { type: "paragraph", content: [{ text: "Second - with a dash." }] },
    ]);
  });

  it("reads headings and lists", () => {
    expect(parseArticleBody("## Main\n\n### Detail\n\n- One\n- Two\n\n1. First\n2. Second")).toEqual([
      { type: "heading", level: 2, content: [{ text: "Main" }] },
      { type: "heading", level: 3, content: [{ text: "Detail" }] },
      { type: "list", ordered: false, items: [[{ text: "One" }], [{ text: "Two" }]] },
      { type: "list", ordered: true, items: [[{ text: "First" }], [{ text: "Second" }]] },
    ]);
  });

  it("links to this site and to https addresses only", () => {
    expect(parseArticleBody("See [fees](/en/pricing) and [Google](https://www.google.com/).")).toEqual([
      {
        type: "paragraph",
        content: [
          { text: "See " },
          { text: "fees", href: "/en/pricing" },
          { text: " and " },
          { text: "Google", href: "https://www.google.com/" },
          { text: "." },
        ],
      },
    ]);
    for (const href of ["javascript:alert", "//evil.example", "/\\evil.example", "http://plain.example"]) {
      expect(parseArticleBody(`[x](${href})`)).toEqual([{ type: "paragraph", content: [{ text: `[x](${href})` }] }]);
    }
  });
});

describe("estimateReadingMinutes", () => {
  it("rounds up and never returns less than one minute", () => {
    expect(estimateReadingMinutes("a few words")).toBe(1);
    expect(estimateReadingMinutes("word ".repeat(201))).toBe(2);
  });
});
