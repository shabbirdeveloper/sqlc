import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import sitemap from "@/app/sitemap";
import { getPublicBlogPost } from "@/server/repositories/content-library-repository";
import { getPublicCourse, getPublicTeacher } from "@/server/repositories/public-site-repository";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabaseClient: vi.fn() }));

const published = { is_published: true, deleted_at: null };
const course = {
  ...published,
  title: "Sample course",
  summary: "Guided practice and teacher feedback.",
  category: "Quran",
  level: "Beginner",
  age_group: "All ages",
  class_type: "One-to-one",
  duration_minutes: 30,
};
const post = {
  ...published,
  title: "Sample article",
  body: "Planning the first lesson.",
  author_name: "SHIA TALEEM Academic Team",
  reading_time_minutes: 5,
  updated_at: "2026-08-21T10:00:00.000Z",
};

const tables: Record<string, Array<Record<string, unknown>>> = {
  courses: [
    { ...course, slug: "sample-published-course" },
    { ...course, slug: "quran-reading", is_published: false },
  ],
  public_teacher_profiles: [
    { ...published, slug: "sample-teacher", is_verified: true, display_name: "Sample Teacher" },
    { ...published, slug: "unverified-teacher", is_verified: false },
  ],
  blog_posts: [
    { ...post, slug: "sample-english-article", locale: "en" },
    { ...post, slug: "sample-arabic-article", locale: "ar" },
    { ...post, slug: "sample-draft", locale: "en", is_published: false },
  ],
  gallery_items: [],
};

describe("public content discovery", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://seo-test.invalid");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "test-key");
    vi.stubEnv("SITE_URL", "https://academy.example");
    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(String(input));
      expect(url.origin).toBe("https://seo-test.invalid");
      const table = url.pathname.split("/").at(-1) ?? "";
      const filters = Array.from(url.searchParams).filter(([, value]) =>
        value.startsWith("eq.") || value === "is.null"
      );
      const rows = (tables[table] ?? []).filter((row) => filters.every(([field, value]) =>
        value === "is.null" ? row[field] === null : String(row[field]) === value.slice(3)
      ));
      return Response.json(rows);
    }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("lists published records at their canonical URLs", async () => {
    const entries = await sitemap();
    const paths = entries.map(({ url }) => new URL(url).pathname);
    expect(paths).toEqual(expect.arrayContaining([
      "/en/courses/sample-published-course", "/en/teachers/sample-teacher",
      "/en/blog/sample-english-article", "/ar/blog/sample-arabic-article", "/ar/blog",
    ]));
    expect(paths).not.toContain("/en/courses/quran-reading");
    expect(paths).not.toContain("/fa/courses/sample-published-course");
    expect(paths).not.toContain("/en/teachers/unverified-teacher");
    expect(paths).not.toContain("/en/blog/sample-draft");
    expect(paths).not.toContain("/ur/blog/sample-english-article");
    expect(entries.find(({ url }) => url.endsWith("/ar/blog/sample-arabic-article"))?.lastModified).toBe(post.updated_at);
  });

  it("shows the academy's current name and an honest reading time on articles", async () => {
    expect(await getPublicBlogPost("en", "sample-english-article")).toMatchObject({
      author_name: "Shia Quran Learning Center Academic Team",
      reading_time_minutes: 1,
    });
  });

  it("does not restore unpublished seed courses or advertise fallback articles as translations", async () => {
    expect(await getPublicCourse("quran-reading")).toBeNull();
    expect(await getPublicTeacher("unverified-teacher")).toBeNull();
    expect(await getPublicBlogPost("en", "sample-draft")).toBeNull();
    expect((await getPublicBlogPost("ur", "sample-english-article"))?.locale).toBe("en");
    expect((await getPublicBlogPost("ar", "sample-arabic-article"))?.locale).toBe("ar");
  });
});
