import { z } from "zod";

export const teamMemberTypes = ["teacher", "staff"] as const;
export const teamGenders = ["male", "female"] as const;

export type TeamMemberType = (typeof teamMemberTypes)[number];
export type TeamGender = (typeof teamGenders)[number];

/** Photos are stored as `<uuid>.<ext>` in the public `team-photos` bucket. */
export const teamPhotoTypes: Readonly<Record<string, "jpg" | "png" | "webp">> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
export const teamPhotoMaxBytes = 2 * 1024 * 1024;

/** Splits "English, Urdu، Arabic" into a clean list; Arabic and Urdu commas count too. */
export function parseLanguages(value: string): string[] {
  return value
    .split(/[,،\n]/)
    .map((part) => part.trim())
    .filter((language, index, all) => language && all.findIndex((other) => other.toLowerCase() === language.toLowerCase()) === index);
}

export const teamProfileSchema = z.object({
  id: z.string().uuid().nullable(),
  member_type: z.enum(teamMemberTypes),
  gender: z.enum(teamGenders),
  full_name: z.string().trim().min(2, "Enter the full name.").max(120),
  role_title: z.string().trim().min(2, "Enter a role, for example Quran teacher.").max(120),
  qualification: z.string().trim().min(2, "Enter the qualification.").max(500),
  experience_years: z.number({ message: "Enter years of experience." }).int().min(0).max(80, "Experience must be 80 years or less."),
  specialization: z.string().trim().min(2, "Enter the specialization.").max(300),
  languages: z.array(z.string().trim().min(2).max(40)).min(1, "Add at least one language.").max(8, "Add up to 8 languages."),
  is_published: z.boolean(),
  display_order: z.number().int().min(0).max(100000),
});

export type TeamProfileInput = z.infer<typeof teamProfileSchema>;

export const teamCommandSchema = z.object({ id: z.string().uuid() });

/** Reads the editor form into the shape the schema checks. */
export function readTeamProfileForm(formData: FormData): unknown {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  const id = text("id");
  return {
    id: id || null,
    member_type: text("member_type"),
    gender: text("gender"),
    full_name: text("full_name"),
    role_title: text("role_title"),
    qualification: text("qualification"),
    experience_years: text("experience_years") === "" ? Number.NaN : Number(text("experience_years")),
    specialization: text("specialization"),
    languages: parseLanguages(text("languages")),
    is_published: formData.get("is_published") === "on",
    display_order: text("display_order") === "" ? 10 : Number(text("display_order")),
  };
}
