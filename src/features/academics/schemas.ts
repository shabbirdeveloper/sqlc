import { z } from "zod";

import { locales } from "@/i18n/config";

const uuid = z.string().uuid("Choose an item from the list.");
const optionalUuid = z
  .string()
  .trim()
  .transform((value) => (value === "" || value === "none" ? null : value))
  .pipe(z.string().uuid().nullable());
const optionalText = (maximum: number) =>
  z
    .string()
    .trim()
    .max(maximum, `Use ${maximum} characters or fewer.`)
    .transform((value) => (value.length === 0 ? null : value));
const isoDate = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date.")
  .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), "Use a valid date.");
const optionalIsoDate = z
  .string()
  .trim()
  .transform((value) => (value === "" ? null : value))
  .pipe(isoDate.nullable());

export const timeZoneSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .refine((value) => {
    try {
      new Intl.DateTimeFormat("en", { timeZone: value }).format();
      return true;
    } catch {
      return false;
    }
  }, "Use a valid IANA time zone, for example Asia/Karachi.");

const localeField = z.enum(locales);

export const enrollStudentSchema = z.object({
  locale: localeField,
  studentUserId: uuid,
  courseId: uuid,
  teacherUserId: optionalUuid,
  startedOn: optionalIsoDate,
  notes: optionalText(1000),
});

export const enrollmentStatuses = ["active", "paused", "completed", "withdrawn"] as const;

export const updateEnrollmentSchema = z.object({
  locale: localeField,
  enrollmentId: uuid,
  status: z.enum(enrollmentStatuses),
  teacherUserId: optionalUuid,
  completedOn: optionalIsoDate,
});

export const certificateKinds = ["completion", "achievement"] as const;

export const issueCertificateSchema = z
  .object({
    locale: localeField,
    enrollmentId: uuid,
    kind: z.enum(certificateKinds),
    achievementTitle: optionalText(160),
    issuedOn: optionalIsoDate,
    recipientName: optionalText(160),
  })
  .superRefine((value, context) => {
    if (value.kind === "achievement" && (!value.achievementTitle || value.achievementTitle.length < 2)) {
      context.addIssue({ code: "custom", path: ["achievementTitle"], message: "Write what the award is for." });
    }
  });

export const revokeCertificateSchema = z.object({
  locale: localeField,
  certificateId: uuid,
  reason: z.string().trim().min(3, "Write a short reason.").max(500, "Use 500 characters or fewer."),
});

/**
 * `startsAtLocal` comes from <input type="datetime-local"> (no zone); the
 * form also sends the zone the admin picked, and the action converts it to UTC.
 */
export const scheduleClassSchema = z.object({
  locale: localeField,
  enrollmentId: uuid,
  startsAtLocal: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Choose a date and time."),
  timeZone: timeZoneSchema,
  durationMinutes: z.coerce.number().int().min(15, "At least 15 minutes.").max(240, "At most 240 minutes."),
  meetingUrl: z
    .string()
    .trim()
    .max(500)
    .refine((value) => value === "" || /^https:\/\/\S+$/.test(value), "Use a secure https:// meeting link.")
    .transform((value) => (value === "" ? null : value)),
  notes: optionalText(1000),
});

export const cancelClassSchema = z.object({
  locale: localeField,
  sessionId: uuid,
  reason: optionalText(500),
});

export const attendanceStatuses = ["present", "late", "absent", "excused"] as const;

export const recordAttendanceSchema = z.object({
  locale: localeField,
  sessionId: uuid,
  status: z.enum(attendanceStatuses),
  note: optionalText(500),
});

export const academySettingsSchema = z.object({
  locale: localeField,
  supportEmail: z
    .string()
    .trim()
    .max(320)
    .refine((value) => value === "" || z.string().email().safeParse(value).success, "Use a valid email address.")
    .transform((value) => (value === "" ? null : value.toLowerCase())),
  whatsappE164: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ""))
    .refine((value) => value === "" || /^\+[1-9]\d{7,14}$/.test(value), "Use international format, for example +923001234567.")
    .transform((value) => (value === "" ? null : value)),
  defaultTimeZone: timeZoneSchema,
  signatoryName: optionalText(120),
  signatoryTitle: optionalText(120),
});

export const signatureUploadLimits = {
  maxBytes: 512 * 1024,
  types: { "image/png": "png", "image/webp": "webp" } as Record<string, "png" | "webp">,
};

/** Converts a wall-clock time in an IANA zone to a UTC Date. */
export function zonedLocalToUtc(localDateTime: string, timeZone: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(localDateTime);
  if (!match) return null;
  const [, y, mo, d, h, mi] = match.map(Number);
  const asUtc = Date.UTC(y, mo - 1, d, h, mi);
  const offsetAt = (instant: number) => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).formatToParts(new Date(instant));
    const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);
    return Date.UTC(value("year"), value("month") - 1, value("day"), value("hour"), value("minute")) - instant;
  };
  // Two passes settle the offset across daylight-saving changes.
  let utc = asUtc - offsetAt(asUtc);
  utc = asUtc - offsetAt(utc);
  const result = new Date(utc);
  return Number.isNaN(result.getTime()) ? null : result;
}
