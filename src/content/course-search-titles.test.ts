import { describe, expect, it } from "vitest";

import { courseSearchTitle, courseSlugsWithSearchTitle } from "@/content/course-search-titles";
import { maxSearchTitleLength, publicMetadata } from "@/lib/seo";

describe("courseSearchTitle", () => {
  it.each(courseSlugsWithSearchTitle)("shows a Shia search phrase within the length limit for %s", (slug) => {
    const { title } = publicMetadata({
      locale: "en",
      path: `/courses/${slug}`,
      title: courseSearchTitle({ slug, title: "Course" }),
      description: "x",
    });
    const { absolute } = title as { absolute: string };
    expect(absolute.length).toBeLessThanOrEqual(maxSearchTitleLength);
    expect(absolute).toMatch(/shia|ahlul bayt/i);
  });

  it("falls back to the course name for new courses", () => {
    expect(courseSearchTitle({ slug: "new-course", title: "New Course" })).toBe("New Course Online Course");
    expect(courseSearchTitle({ slug: "constructor", title: "Sample" })).toBe("Sample Online Course");
  });
});
