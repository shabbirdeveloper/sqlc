import "server-only";

import { z } from "zod";

import { createServerSupabaseClient } from "@/lib/supabase/server";

/**
 * Read models for the student, parent and teacher portals. The database
 * functions return only the caller's own records (or their linked children's),
 * so nothing here filters by user.
 */

const viewerRole = z.enum(["student", "parent", "teacher"]);

const enrollmentRow = z.object({
  id: z.string().uuid(),
  viewer_role: viewerRole,
  student_user_id: z.string().uuid(),
  student_name: z.string().nullable(),
  course_title: z.string(),
  course_slug: z.string().nullable(),
  teacher_name: z.string().nullable(),
  status: z.enum(["active", "paused", "completed", "withdrawn"]),
  started_on: z.string(),
  completed_on: z.string().nullable(),
});

const classRow = z.object({
  id: z.string().uuid(),
  viewer_role: viewerRole,
  starts_at: z.string(),
  ends_at: z.string(),
  status: z.enum(["scheduled", "completed", "cancelled"]),
  meeting_url: z.string().nullable(),
  course_title: z.string(),
  student_user_id: z.string().uuid(),
  student_name: z.string().nullable(),
  teacher_name: z.string().nullable(),
  attendance_status: z.enum(["present", "late", "absent", "excused"]).nullable(),
  attendance_note: z.string().nullable(),
});

const certificateRow = z.object({
  certificate_code: z.string(),
  viewer_role: z.enum(["student", "parent"]),
  student_user_id: z.string().uuid(),
  kind: z.enum(["completion", "achievement"]),
  recipient_name: z.string(),
  course_title: z.string(),
  achievement_title: z.string().nullable(),
  issued_on: z.string(),
  is_revoked: z.boolean(),
});

export type MyEnrollment = z.infer<typeof enrollmentRow>;
export type MyClassSession = z.infer<typeof classRow>;
export type MyCertificate = z.infer<typeof certificateRow>;

async function call<T extends z.ZodTypeAny>(name: string, schema: T, args?: Record<string, unknown>) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;
  const { data, error } = await supabase.rpc(name, args);
  if (error) return null;
  const parsed = z.array(schema).safeParse(data ?? []);
  return parsed.success ? parsed.data : null;
}

/** Classes from 30 days ago to 60 days ahead, plus the caller's enrollments. */
export async function getMyClassesData() {
  const now = new Date();
  const day = 24 * 60 * 60 * 1000;
  const [sessions, enrollments] = await Promise.all([
    call("my_class_sessions", classRow, {
      p_from: new Date(now.getTime() - 30 * day).toISOString(),
      p_to: new Date(now.getTime() + 60 * day).toISOString(),
    }),
    call("my_enrollments", enrollmentRow),
  ]);
  return {
    ready: Boolean(sessions && enrollments),
    now: now.getTime(),
    sessions: sessions ?? [],
    enrollments: enrollments ?? [],
  };
}

export async function getMyCertificates() {
  const certificates = await call("my_certificates", certificateRow);
  return { ready: Boolean(certificates), certificates: certificates ?? [] };
}
