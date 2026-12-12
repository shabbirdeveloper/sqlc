import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import { getSupabasePublicConfig } from "@/config/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

/**
 * Read models for the academic admin pages. Every list comes from a
 * security-definer RPC that checks the caller's permissions in the database,
 * so these functions never widen access on their own.
 *
 * `ready: false` means the RPC failed, which in practice means the academic
 * migrations have not been applied to this Supabase project yet.
 */

const nullableText = z.string().nullable();
const count = z.union([z.number(), z.string()]).transform((value) => Number(value));

const studentRow = z.object({
  user_id: z.string().uuid(),
  full_name: nullableText,
  email: nullableText,
  student_number: nullableText,
  enrollment_status: z.string(),
  open_enrollments: count,
  completed_enrollments: count,
  created_at: z.string(),
});

const enrollmentRow = z.object({
  id: z.string().uuid(),
  student_user_id: z.string().uuid(),
  student_name: nullableText,
  student_number: nullableText,
  course_id: z.string().uuid(),
  course_title: z.string(),
  teacher_user_id: z.string().uuid().nullable(),
  teacher_name: nullableText,
  status: z.enum(["active", "paused", "completed", "withdrawn"]),
  started_on: z.string(),
  completed_on: nullableText,
  notes: nullableText,
  updated_at: z.string(),
});

const teacherRow = z.object({ user_id: z.string().uuid(), full_name: nullableText, teacher_number: nullableText });
const courseRow = z.object({ id: z.string().uuid(), title: z.string(), is_published: z.boolean() });

const certificateRow = z.object({
  id: z.string().uuid(),
  certificate_code: z.string(),
  kind: z.enum(["completion", "achievement"]),
  enrollment_id: z.string().uuid(),
  student_user_id: z.string().uuid(),
  recipient_name: z.string(),
  course_title: z.string(),
  achievement_title: nullableText,
  issued_on: z.string(),
  revoked_at: nullableText,
  revocation_reason: nullableText,
  created_at: z.string(),
});

const classRow = z.object({
  id: z.string().uuid(),
  enrollment_id: z.string().uuid(),
  starts_at: z.string(),
  ends_at: z.string(),
  status: z.enum(["scheduled", "completed", "cancelled"]),
  meeting_url: nullableText,
  notes: nullableText,
  cancellation_reason: nullableText,
  student_user_id: z.string().uuid(),
  student_name: nullableText,
  teacher_user_id: z.string().uuid(),
  teacher_name: nullableText,
  course_title: z.string(),
  attendance_status: z.enum(["present", "late", "absent", "excused"]).nullable(),
  attendance_note: nullableText,
});

const settingsRow = z.object({
  support_email: nullableText,
  whatsapp_e164: nullableText,
  default_time_zone: z.string(),
  certificate_signatory_name: nullableText,
  certificate_signatory_title: nullableText,
  certificate_signature_path: nullableText,
  updated_at: z.string(),
});

const auditRow = z.object({
  id: z.string().uuid(),
  created_at: z.string(),
  action: z.string(),
  target_table: nullableText,
  target_id: z.string().uuid().nullable(),
  actor_user_id: z.string().uuid().nullable(),
  actor_name: nullableText,
  actor_email: nullableText,
});

const summaryRow = z.object({
  open_enrollments: count,
  completed_enrollments: count,
  valid_certificates: count,
  classes_next_7_days: count,
  attendance_pending: count,
});

export type AdminStudent = z.infer<typeof studentRow>;
export type AdminEnrollment = z.infer<typeof enrollmentRow>;
export type AssignableTeacher = z.infer<typeof teacherRow>;
export type CourseOption = z.infer<typeof courseRow>;
export type AdminCertificate = z.infer<typeof certificateRow>;
export type AdminClassSession = z.infer<typeof classRow>;
export type AuditEntry = z.infer<typeof auditRow>;
export type OperationsSummary = z.infer<typeof summaryRow>;
export type AcademySettings = {
  supportEmail: string | null;
  whatsappE164: string | null;
  defaultTimeZone: string;
  signatoryName: string | null;
  signatoryTitle: string | null;
  signaturePath: string | null;
  signatureUrl: string | null;
  updatedAt: string | null;
};

async function rpcList<T extends z.ZodTypeAny>(
  supabase: SupabaseClient,
  name: string,
  schema: T,
  args?: Record<string, unknown>
): Promise<z.infer<T>[] | null> {
  const { data, error } = await supabase.rpc(name, args);
  if (error) return null;
  const parsed = z.array(schema).safeParse(data ?? []);
  return parsed.success ? parsed.data : null;
}

/** Public URL of an object in the public "academy-public" bucket. */
export function academyPublicAssetUrl(path: string | null): string | null {
  if (!path || !/^signatures\/[0-9a-f-]{36}\.(png|webp)$/.test(path)) return null;
  const config = getSupabasePublicConfig();
  if (!config) return null;
  return `${config.url.replace(/\/$/, "")}/storage/v1/object/public/academy-public/${path}`;
}

export async function getAdminStudentsData() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ready: false as const, students: [], enrollments: [], teachers: [], courses: [] };
  const [students, enrollments, teachers, courses] = await Promise.all([
    rpcList(supabase, "admin_list_students", studentRow),
    rpcList(supabase, "admin_list_enrollments", enrollmentRow),
    rpcList(supabase, "admin_list_assignable_teachers", teacherRow),
    rpcList(supabase, "admin_list_course_options", courseRow),
  ]);
  const ready = Boolean(students && enrollments && teachers && courses);
  return {
    ready,
    students: students ?? [],
    enrollments: enrollments ?? [],
    teachers: teachers ?? [],
    courses: courses ?? [],
  };
}

export async function getAdminCertificatesData() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ready: false as const, certificates: [], enrollments: [] };
  const [certificates, enrollments] = await Promise.all([
    rpcList(supabase, "admin_list_certificates", certificateRow),
    rpcList(supabase, "admin_list_enrollments", enrollmentRow),
  ]);
  return {
    ready: Boolean(certificates && enrollments),
    certificates: certificates ?? [],
    enrollments: enrollments ?? [],
  };
}

export async function getAdminClassesData(from: Date, to: Date) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ready: false as const, sessions: [], enrollments: [] };
  const [sessions, enrollments] = await Promise.all([
    rpcList(supabase, "admin_list_class_sessions", classRow, { p_from: from.toISOString(), p_to: to.toISOString() }),
    rpcList(supabase, "admin_list_enrollments", enrollmentRow),
  ]);
  return {
    ready: Boolean(sessions && enrollments),
    sessions: sessions ?? [],
    enrollments: (enrollments ?? []).filter((row) => row.status === "active" && row.teacher_user_id),
  };
}

export async function getAcademySettings(): Promise<AcademySettings | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("academy_settings")
    .select(
      "support_email,whatsapp_e164,default_time_zone,certificate_signatory_name,certificate_signatory_title,certificate_signature_path,updated_at"
    )
    .maybeSingle();
  if (error || !data) return null;
  const parsed = settingsRow.safeParse(data);
  if (!parsed.success) return null;
  const row = parsed.data;
  return {
    supportEmail: row.support_email,
    whatsappE164: row.whatsapp_e164,
    defaultTimeZone: row.default_time_zone,
    signatoryName: row.certificate_signatory_name,
    signatoryTitle: row.certificate_signatory_title,
    signaturePath: row.certificate_signature_path,
    signatureUrl: academyPublicAssetUrl(row.certificate_signature_path),
    updatedAt: row.updated_at,
  };
}

export async function getAuditLog(options: { before?: string | null; actionPrefix?: string | null }) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ready: false as const, entries: [] };
  const entries = await rpcList(supabase, "admin_list_audit_logs", auditRow, {
    p_limit: 100,
    p_before: options.before ?? null,
    p_action_prefix: options.actionPrefix ?? null,
  });
  return { ready: Boolean(entries), entries: entries ?? [] };
}

export async function getOperationsSummary(): Promise<OperationsSummary | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;
  const rows = await rpcList(supabase, "admin_operations_summary", summaryRow);
  return rows?.[0] ?? null;
}
