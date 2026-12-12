"use server";

import { revalidatePath } from "next/cache";

import { PERMISSIONS, type PermissionKey } from "@/config/permissions";
import {
  academySettingsSchema,
  cancelClassSchema,
  enrollStudentSchema,
  issueCertificateSchema,
  recordAttendanceSchema,
  revokeCertificateSchema,
  scheduleClassSchema,
  signatureUploadLimits,
  updateEnrollmentSchema,
  zonedLocalToUtc,
} from "@/features/academics/schemas";
import { getLocalizedPath, isLocale, type Locale } from "@/i18n/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCurrentUserAccess } from "@/server/authorization/access";
import { hasPermission } from "@/server/authorization/permissions";

export type AcademicActionState = {
  success?: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string[]>;
  /** Set after a certificate is issued, so the form can link to it. */
  certificateCode?: string;
};

type Supabase = NonNullable<Awaited<ReturnType<typeof createServerSupabaseClient>>>;

// Messages raised by the database functions that are safe to show as-is.
const knownDatabaseMessages: Record<string, string> = {
  "Student not found": "This student could not be found.",
  "Course not found": "This course could not be found.",
  "Teacher is not approved": "Only approved teachers can be assigned.",
  "Start date is too far ahead": "The start date is more than a year ahead.",
  "Enrollment not found": "This enrollment could not be found.",
  "Invalid enrollment status": "Choose a valid status.",
  "Completion date cannot be in the future": "The completion date cannot be in the future.",
  "Enrollment is not completed": "Mark the enrollment as completed before issuing a completion certificate.",
  "Enrollment was withdrawn": "This enrollment was withdrawn.",
  "Achievement title is required": "Write what the award is for.",
  "Issue date cannot be in the future": "The issue date cannot be in the future.",
  "Completion certificate already issued": "A completion certificate was already issued for this enrollment. Revoke it first to issue a new one.",
  "Student name is missing": "The student has no name on their profile. Type the name to print.",
  "Certificate not found": "This certificate could not be found.",
  "Certificate is already revoked": "This certificate is already revoked.",
  "A revocation reason is required": "Write a short reason.",
  "Enrollment is not active": "Only active enrollments can be scheduled.",
  "Assign a teacher first": "Assign a teacher to this enrollment first.",
  "Class length must be between 15 and 240 minutes": "Class length must be between 15 and 240 minutes.",
  "Class time is out of range": "Choose a time within the last 30 days or the next year.",
  "Class not found": "This class could not be found.",
  "Only scheduled classes can be cancelled": "Only scheduled classes can be cancelled.",
  "Class was cancelled": "This class was cancelled.",
  "Class has not started yet": "Attendance can be recorded once the class has started.",
  "Unknown time zone": "Use a valid time zone, for example Asia/Karachi.",
  "Signature image not found": "The signature upload could not be found. Try again.",
};

function databaseError(error: { code?: string; message?: string }): AcademicActionState {
  if (error.code === "42501") return { error: "You do not have permission to do this." };
  if (error.code === "23P01") {
    return { error: "This time overlaps another class for the same teacher or student." };
  }
  if (error.code === "23505") {
    return {
      error:
        knownDatabaseMessages[error.message ?? ""] ??
        "This student already has an open enrollment in this course.",
    };
  }
  if (error.code === "PGRST202" || error.code === "42883" || error.code === "42P01") {
    return { error: "The academic database migrations have not been applied yet." };
  }
  const known = error.message ? knownDatabaseMessages[error.message] : undefined;
  return { error: known ?? "The change could not be saved. Please try again." };
}

function fieldFailure(error: { flatten(): { fieldErrors: Record<string, string[] | undefined> } }): AcademicActionState {
  const fieldErrors = Object.fromEntries(
    Object.entries(error.flatten().fieldErrors).filter((entry): entry is [string, string[]] => Boolean(entry[1]?.length))
  );
  const first = Object.values(fieldErrors)[0]?.[0];
  return { error: first ?? "Check the form and try again.", fieldErrors };
}

/** Admin portal access plus the module permission; the database checks again. */
async function authorizedClient(permission: PermissionKey): Promise<Supabase | null> {
  const access = await getCurrentUserAccess();
  if (
    !access ||
    !hasPermission(access, PERMISSIONS.PORTAL_ADMIN_VIEW) ||
    !hasPermission(access, permission)
  ) {
    return null;
  }
  return createServerSupabaseClient();
}

function refresh(locale: Locale, ...paths: string[]): void {
  for (const path of paths) revalidatePath(getLocalizedPath(locale, path));
}

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

const unauthorized: AcademicActionState = { error: "You do not have permission to do this." };

export async function enrollStudentAction(_state: AcademicActionState, formData: FormData): Promise<AcademicActionState> {
  const parsed = enrollStudentSchema.safeParse({
    locale: text(formData, "locale"),
    studentUserId: text(formData, "studentUserId"),
    courseId: text(formData, "courseId"),
    teacherUserId: text(formData, "teacherUserId"),
    startedOn: text(formData, "startedOn"),
    notes: text(formData, "notes"),
  });
  if (!parsed.success) return fieldFailure(parsed.error);
  const supabase = await authorizedClient(PERMISSIONS.COURSES_MANAGE);
  if (!supabase) return unauthorized;
  const { locale, studentUserId, courseId, teacherUserId, startedOn, notes } = parsed.data;
  const { error } = await supabase.rpc("admin_enroll_student", {
    p_student_user_id: studentUserId,
    p_course_id: courseId,
    p_teacher_user_id: teacherUserId,
    p_started_on: startedOn,
    p_notes: notes,
  });
  if (error) return databaseError(error);
  refresh(locale, "/admin/students", "/admin/dashboard");
  return { success: true, message: "Student enrolled." };
}

export async function updateEnrollmentAction(_state: AcademicActionState, formData: FormData): Promise<AcademicActionState> {
  const parsed = updateEnrollmentSchema.safeParse({
    locale: text(formData, "locale"),
    enrollmentId: text(formData, "enrollmentId"),
    status: text(formData, "status"),
    teacherUserId: text(formData, "teacherUserId"),
    completedOn: text(formData, "completedOn"),
  });
  if (!parsed.success) return fieldFailure(parsed.error);
  const supabase = await authorizedClient(PERMISSIONS.COURSES_MANAGE);
  if (!supabase) return unauthorized;
  const { locale, enrollmentId, status, teacherUserId, completedOn } = parsed.data;
  const { error } = await supabase.rpc("admin_update_enrollment", {
    p_enrollment_id: enrollmentId,
    p_status: status,
    p_teacher_user_id: teacherUserId,
    p_completed_on: completedOn,
  });
  if (error) return databaseError(error);
  refresh(locale, "/admin/students", "/admin/certificates", "/admin/classes", "/admin/dashboard");
  return { success: true, message: "Enrollment updated." };
}

export async function issueCertificateAction(_state: AcademicActionState, formData: FormData): Promise<AcademicActionState> {
  const parsed = issueCertificateSchema.safeParse({
    locale: text(formData, "locale"),
    enrollmentId: text(formData, "enrollmentId"),
    kind: text(formData, "kind"),
    achievementTitle: text(formData, "achievementTitle"),
    issuedOn: text(formData, "issuedOn"),
    recipientName: text(formData, "recipientName"),
  });
  if (!parsed.success) return fieldFailure(parsed.error);
  const supabase = await authorizedClient(PERMISSIONS.COURSES_MANAGE);
  if (!supabase) return unauthorized;
  const { locale, enrollmentId, kind, achievementTitle, issuedOn, recipientName } = parsed.data;
  const { data, error } = await supabase.rpc("admin_issue_certificate", {
    p_enrollment_id: enrollmentId,
    p_kind: kind,
    p_achievement_title: achievementTitle,
    p_issued_on: issuedOn,
    p_recipient_name: recipientName,
  });
  if (error) return databaseError(error);
  refresh(locale, "/admin/certificates", "/admin/dashboard");
  return {
    success: true,
    message: "Certificate issued.",
    certificateCode: typeof data === "string" ? data : undefined,
  };
}

export async function revokeCertificateAction(_state: AcademicActionState, formData: FormData): Promise<AcademicActionState> {
  const parsed = revokeCertificateSchema.safeParse({
    locale: text(formData, "locale"),
    certificateId: text(formData, "certificateId"),
    reason: text(formData, "reason"),
  });
  if (!parsed.success) return fieldFailure(parsed.error);
  const supabase = await authorizedClient(PERMISSIONS.COURSES_MANAGE);
  if (!supabase) return unauthorized;
  const { locale, certificateId, reason } = parsed.data;
  const { error } = await supabase.rpc("admin_revoke_certificate", {
    p_certificate_id: certificateId,
    p_reason: reason,
  });
  if (error) return databaseError(error);
  refresh(locale, "/admin/certificates", "/admin/dashboard");
  return { success: true, message: "Certificate revoked." };
}

export async function scheduleClassAction(_state: AcademicActionState, formData: FormData): Promise<AcademicActionState> {
  const parsed = scheduleClassSchema.safeParse({
    locale: text(formData, "locale"),
    enrollmentId: text(formData, "enrollmentId"),
    startsAtLocal: text(formData, "startsAtLocal"),
    timeZone: text(formData, "timeZone"),
    durationMinutes: text(formData, "durationMinutes"),
    meetingUrl: text(formData, "meetingUrl"),
    notes: text(formData, "notes"),
  });
  if (!parsed.success) return fieldFailure(parsed.error);
  const startsAt = zonedLocalToUtc(parsed.data.startsAtLocal, parsed.data.timeZone);
  if (!startsAt) return { error: "Choose a date and time.", fieldErrors: { startsAtLocal: ["Choose a date and time."] } };
  const supabase = await authorizedClient(PERMISSIONS.SCHEDULING_MANAGE);
  if (!supabase) return unauthorized;
  const { locale, enrollmentId, durationMinutes, meetingUrl, notes } = parsed.data;
  const { error } = await supabase.rpc("admin_schedule_class", {
    p_enrollment_id: enrollmentId,
    p_starts_at: startsAt.toISOString(),
    p_duration_minutes: durationMinutes,
    p_meeting_url: meetingUrl,
    p_notes: notes,
  });
  if (error) return databaseError(error);
  refresh(locale, "/admin/classes", "/admin/dashboard");
  return { success: true, message: "Class scheduled." };
}

export async function cancelClassAction(_state: AcademicActionState, formData: FormData): Promise<AcademicActionState> {
  const parsed = cancelClassSchema.safeParse({
    locale: text(formData, "locale"),
    sessionId: text(formData, "sessionId"),
    reason: text(formData, "reason"),
  });
  if (!parsed.success) return fieldFailure(parsed.error);
  const supabase = await authorizedClient(PERMISSIONS.SCHEDULING_MANAGE);
  if (!supabase) return unauthorized;
  const { locale, sessionId, reason } = parsed.data;
  const { error } = await supabase.rpc("admin_cancel_class", { p_session_id: sessionId, p_reason: reason });
  if (error) return databaseError(error);
  refresh(locale, "/admin/classes", "/admin/dashboard");
  return { success: true, message: "Class cancelled." };
}

export async function recordAttendanceAction(_state: AcademicActionState, formData: FormData): Promise<AcademicActionState> {
  const parsed = recordAttendanceSchema.safeParse({
    locale: text(formData, "locale"),
    sessionId: text(formData, "sessionId"),
    status: text(formData, "status"),
    note: text(formData, "note"),
  });
  if (!parsed.success) return fieldFailure(parsed.error);
  const supabase = await authorizedClient(PERMISSIONS.ATTENDANCE_MANAGE);
  if (!supabase) return unauthorized;
  const { locale, sessionId, status, note } = parsed.data;
  const { error } = await supabase.rpc("record_class_attendance", {
    p_session_id: sessionId,
    p_status: status,
    p_note: note,
  });
  if (error) return databaseError(error);
  refresh(locale, "/admin/classes", "/admin/dashboard");
  return { success: true, message: "Attendance saved." };
}

/**
 * Attendance from the teacher portal. The database only lets a teacher mark
 * classes they teach, so this does not need the admin portal permission.
 */
export async function teacherRecordAttendanceAction(_state: AcademicActionState, formData: FormData): Promise<AcademicActionState> {
  const parsed = recordAttendanceSchema.safeParse({
    locale: text(formData, "locale"),
    sessionId: text(formData, "sessionId"),
    status: text(formData, "status"),
    note: text(formData, "note"),
  });
  if (!parsed.success) return fieldFailure(parsed.error);
  const access = await getCurrentUserAccess();
  if (
    !access ||
    !hasPermission(access, PERMISSIONS.PORTAL_TEACHER_VIEW) ||
    !hasPermission(access, PERMISSIONS.ATTENDANCE_MANAGE)
  ) {
    return unauthorized;
  }
  const supabase = await createServerSupabaseClient();
  if (!supabase) return unauthorized;
  const { locale, sessionId, status, note } = parsed.data;
  const { error } = await supabase.rpc("record_class_attendance", {
    p_session_id: sessionId,
    p_status: status,
    p_note: note,
  });
  if (error) return databaseError(error);
  refresh(locale, "/teacher/classes");
  return { success: true, message: "Attendance saved." };
}

export async function saveAcademySettingsAction(_state: AcademicActionState, formData: FormData): Promise<AcademicActionState> {
  const parsed = academySettingsSchema.safeParse({
    locale: text(formData, "locale"),
    supportEmail: text(formData, "supportEmail"),
    whatsappE164: text(formData, "whatsappE164"),
    defaultTimeZone: text(formData, "defaultTimeZone"),
    signatoryName: text(formData, "signatoryName"),
    signatoryTitle: text(formData, "signatoryTitle"),
  });
  if (!parsed.success) return fieldFailure(parsed.error);
  const supabase = await authorizedClient(PERMISSIONS.SETTINGS_MANAGE);
  if (!supabase) return unauthorized;
  const { locale, supportEmail, whatsappE164, defaultTimeZone, signatoryName, signatoryTitle } = parsed.data;
  const { error } = await supabase.rpc("admin_update_academy_settings", {
    p_support_email: supportEmail,
    p_whatsapp_e164: whatsappE164,
    p_default_time_zone: defaultTimeZone,
    p_signatory_name: signatoryName,
    p_signatory_title: signatoryTitle,
  });
  if (error) return databaseError(error);
  refresh(locale, "/admin/settings");
  return { success: true, message: "Settings saved." };
}

/** PNG files start with these 8 bytes; WebP files with "RIFF....WEBP". */
function hasImageSignature(bytes: Uint8Array, extension: "png" | "webp"): boolean {
  if (extension === "png") {
    return [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((byte, index) => bytes[index] === byte);
  }
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.slice(start, end));
  return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
}

export async function uploadSignatureAction(_state: AcademicActionState, formData: FormData): Promise<AcademicActionState> {
  const localeValue = text(formData, "locale");
  if (!isLocale(localeValue)) return { error: "Check the form and try again." };
  const file = formData.get("signature");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a PNG or WebP image." };
  const extension = signatureUploadLimits.types[file.type];
  if (!extension) return { error: "Use a PNG or WebP image (a transparent PNG looks best)." };
  if (file.size > signatureUploadLimits.maxBytes) return { error: "The image must be 512 KB or smaller." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!hasImageSignature(bytes, extension)) return { error: "This file is not a valid PNG or WebP image." };

  const supabase = await authorizedClient(PERMISSIONS.SETTINGS_MANAGE);
  if (!supabase) return unauthorized;

  const path = `signatures/${crypto.randomUUID()}.${extension}`;
  const upload = await supabase.storage.from("academy-public").upload(path, bytes, {
    contentType: file.type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (upload.error) return { error: "The image could not be uploaded. Check that the migrations have been applied." };

  const { error } = await supabase.rpc("admin_set_certificate_signature", { p_object_path: path });
  if (error) {
    await supabase.storage.from("academy-public").remove([path]);
    return databaseError(error);
  }
  // The previous file is kept: certificates already issued store their own
  // copy of the signature path and must keep showing it.
  refresh(localeValue, "/admin/settings");
  return { success: true, message: "Signature uploaded." };
}

export async function removeSignatureAction(_state: AcademicActionState, formData: FormData): Promise<AcademicActionState> {
  const localeValue = text(formData, "locale");
  if (!isLocale(localeValue)) return { error: "Check the form and try again." };
  const supabase = await authorizedClient(PERMISSIONS.SETTINGS_MANAGE);
  if (!supabase) return unauthorized;
  const { error } = await supabase.rpc("admin_set_certificate_signature", { p_object_path: null });
  if (error) return databaseError(error);
  refresh(localeValue, "/admin/settings");
  return { success: true, message: "Signature removed from new certificates." };
}
