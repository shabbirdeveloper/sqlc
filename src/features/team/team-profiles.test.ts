import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { parseLanguages, readTeamProfileForm, teamProfileSchema } from "@/features/team/schemas";

const migration = readFileSync(join(process.cwd(), "supabase", "migrations", "202701010001_team_profiles.sql"), "utf8");

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

const valid = {
  member_type: "teacher",
  gender: "female",
  full_name: "Sample Teacher",
  role_title: "Quran teacher",
  qualification: "Alimah course",
  experience_years: "6",
  specialization: "Tajweed and Hifz",
  languages: "English, Urdu",
  is_published: "on",
};

describe("team profile database security", () => {
  it("protects the table with forced RLS and the staff permission", () => {
    expect(migration).toContain("alter table public.team_profiles enable row level security;");
    expect(migration).toContain("alter table public.team_profiles force row level security;");
    expect(migration).toContain("create policy team_profiles_admin_all");
    expect(migration).toMatch(/team_profiles_public_read[\s\S]*using \(is_published and deleted_at is null\)/);
  });

  it("lets only directory managers upload or delete photos, with a size and type limit", () => {
    expect(migration).toContain("'team-photos', 'team-photos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']");
    expect(migration).toMatch(/team_photos_manager_insert[\s\S]*staff\.manage/);
    expect(migration).toMatch(/team_photos_manager_delete[\s\S]*staff\.manage/);
    expect(migration).not.toMatch(/on storage\.objects for (update|select)/);
  });
});

describe("team profile form", () => {
  it("accepts a complete profile", () => {
    const parsed = teamProfileSchema.safeParse(readTeamProfileForm(form(valid)));
    expect(parsed.success).toBe(true);
    expect(parsed.data).toMatchObject({ id: null, languages: ["English", "Urdu"], experience_years: 6, is_published: true, display_order: 10 });
  });

  it("rejects missing experience, unknown genders and empty languages", () => {
    expect(teamProfileSchema.safeParse(readTeamProfileForm(form({ ...valid, experience_years: "" }))).success).toBe(false);
    expect(teamProfileSchema.safeParse(readTeamProfileForm(form({ ...valid, gender: "other" }))).success).toBe(false);
    expect(teamProfileSchema.safeParse(readTeamProfileForm(form({ ...valid, languages: " , " }))).success).toBe(false);
  });

  it("keeps a profile hidden unless publish is ticked", () => {
    const hidden = form(valid);
    hidden.delete("is_published");
    expect(readTeamProfileForm(hidden)).toMatchObject({ is_published: false });
  });

  it("splits languages on English and Urdu commas and drops repeats", () => {
    expect(parseLanguages("English، Urdu, english,\nArabic")).toEqual(["English", "Urdu", "Arabic"]);
  });
});
