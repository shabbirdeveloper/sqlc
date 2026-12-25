import "server-only";

import { cache } from "react";

import { courseFromDatabaseRow, courses, type Course } from "@/content/public-pages";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type PublicTeacher = { teacher_user_id: string; slug: string; display_name: string; headline: string; biography: string; subjects: string[]; languages: string[]; age_groups: string[]; years_experience: number | null; availability_summary: string | null };

export const getPublicCourses = cache(async (): Promise<Course[]> => {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return courses;
  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .eq("is_published", true)
    .is("deleted_at", null)
    .order("title");
  if (error) return courses;
  return (data ?? [])
    .map((row) => courseFromDatabaseRow(row as Record<string, unknown>))
    .filter((course): course is Course => course !== null);
});

export const getPublicCourse = cache(async (slug: string): Promise<Course | null> => {
  const fallback = courses.find((course) => course.slug === slug) ?? null;
  const supabase = createPublicSupabaseClient();
  if (!supabase) return fallback;

  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .is("deleted_at", null)
    .maybeSingle();

  if (error) return fallback;
  return data ? courseFromDatabaseRow(data) : null;
});

export async function getRelatedPublicCourses(course: Course): Promise<Pick<Course, "slug" | "title">[]> {
  const fallback = () => courses
    .filter(({ category, slug }) => category === course.category && slug !== course.slug)
    .slice(0, 3);
  const supabase = createPublicSupabaseClient();
  if (!supabase) return fallback();

  const { data, error } = await supabase
    .from("courses")
    .select("slug,title")
    .eq("category", course.category)
    .neq("slug", course.slug)
    .eq("is_published", true)
    .is("deleted_at", null)
    .order("title")
    .limit(3);

  return error ? fallback() : data ?? [];
}

export const getPublicTeachers = cache(async (): Promise<PublicTeacher[]> => {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];
  const { data } = await supabase.from("public_teacher_profiles").select("teacher_user_id,slug,display_name,headline,biography,subjects,languages,age_groups,years_experience,availability_summary").eq("is_published", true).eq("is_verified", true).is("deleted_at", null).order("display_name");
  return (data ?? []) as PublicTeacher[];
});

export const getPublicTeacher = cache(async (slug: string): Promise<PublicTeacher | null> => {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return null;
  const { data } = await supabase.from("public_teacher_profiles").select("teacher_user_id,slug,display_name,headline,biography,subjects,languages,age_groups,years_experience,availability_summary").eq("slug", slug).eq("is_published", true).eq("is_verified", true).is("deleted_at", null).maybeSingle();
  return data as PublicTeacher | null;
});

export async function getPublicRequestQueues() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { trials: [], inquiries: [] };
  const [trials, inquiries] = await Promise.all([
    supabase.from("free_trial_requests").select("id,request_number,status,full_name,email,phone,country,course_slug,created_at").is("deleted_at", null).order("created_at", { ascending: false }).limit(100),
    supabase.from("contact_inquiries").select("id,inquiry_number,status,full_name,email,phone,subject,created_at").is("deleted_at", null).order("created_at", { ascending: false }).limit(100),
  ]);
  return { trials: trials.data ?? [], inquiries: inquiries.data ?? [] };
}
