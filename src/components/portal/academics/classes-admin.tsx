"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CalendarClockIcon,
  CalendarPlusIcon,
  CalendarXIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClipboardCheckIcon,
  ClipboardListIcon,
  VideoIcon,
} from "lucide-react";

import { useDialogAction } from "@/components/portal/academics/use-dialog-action";
import { ActionFeedback, NativeSelect, StatCard, StatusPill, type Tone } from "@/components/portal/academics/admin-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  cancelClassAction,
  recordAttendanceAction,
  scheduleClassAction,
} from "@/features/academics/actions";
import type { Locale } from "@/i18n/config";
import type { AdminClassSession, AdminEnrollment } from "@/server/repositories/academics-repository";

const attendanceTone: Record<NonNullable<AdminClassSession["attendance_status"]>, Tone> = {
  present: "green",
  late: "amber",
  absent: "red",
  excused: "gray",
};

function ScheduleClassDialog({
  locale,
  enrollments,
  timeZone,
}: {
  locale: Locale;
  enrollments: AdminEnrollment[];
  timeZone: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useDialogAction(scheduleClassAction, () => setOpen(false));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <CalendarPlusIcon data-icon="inline-start" />
          Schedule class
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Schedule a class</DialogTitle>
          <DialogDescription>
            The class goes to the enrollment&apos;s teacher. Overlapping classes for the same teacher or student are refused.
          </DialogDescription>
        </DialogHeader>
        <form action={action} className="flex flex-col gap-4">
          <input type="hidden" name="locale" value={locale} />
          <ActionFeedback state={state} />
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="class-enrollment">Student and course</FieldLabel>
              <NativeSelect id="class-enrollment" name="enrollmentId" required defaultValue="">
                <option value="" disabled>{enrollments.length ? "Choose an enrollment" : "No active enrollments with a teacher"}</option>
                {enrollments.map((enrollment) => (
                  <option key={enrollment.id} value={enrollment.id}>
                    {enrollment.student_name ?? "Student"} — {enrollment.course_title} · {enrollment.teacher_name ?? "Teacher"}
                  </option>
                ))}
              </NativeSelect>
              <FieldDescription>Only active enrollments with an assigned teacher are listed.</FieldDescription>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="class-start">Date and time</FieldLabel>
                <Input id="class-start" name="startsAtLocal" type="datetime-local" required />
              </Field>
              <Field>
                <FieldLabel htmlFor="class-zone">Time zone</FieldLabel>
                <Input id="class-zone" name="timeZone" defaultValue={timeZone} required maxLength={64} />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="class-length">Length</FieldLabel>
              <NativeSelect id="class-length" name="durationMinutes" defaultValue="30">
                {[15, 20, 30, 45, 60, 90, 120].map((minutes) => (
                  <option key={minutes} value={minutes}>{minutes} minutes</option>
                ))}
              </NativeSelect>
            </Field>
            <Field>
              <FieldLabel htmlFor="class-link">Meeting link</FieldLabel>
              <Input id="class-link" name="meetingUrl" type="url" inputMode="url" placeholder="https://" maxLength={500} />
              <FieldDescription>Private: only the student, their parents, the teacher and staff can see it.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="class-notes">Notes (staff only)</FieldLabel>
              <Textarea id="class-notes" name="notes" rows={2} maxLength={1000} />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
            <Button type="submit" disabled={pending || enrollments.length === 0}>{pending ? "Scheduling…" : "Schedule class"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Attendance form. Admin pages use the default action; the teacher portal passes its own. */
export function AttendanceDialog({
  locale,
  session,
  submitAction = recordAttendanceAction,
}: {
  locale: Locale;
  session: Pick<AdminClassSession, "id" | "student_name" | "course_title" | "attendance_status" | "attendance_note">;
  submitAction?: typeof recordAttendanceAction;
}) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useDialogAction(submitAction, () => setOpen(false));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant={session.attendance_status ? "ghost" : "outline"}>
          <ClipboardCheckIcon data-icon="inline-start" />
          {session.attendance_status ? "Edit attendance" : "Attendance"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Attendance</DialogTitle>
          <DialogDescription>{session.student_name ?? "Student"} · {session.course_title}</DialogDescription>
        </DialogHeader>
        <form action={action} className="flex flex-col gap-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="sessionId" value={session.id} />
          <ActionFeedback state={state} />
          <Field>
            <FieldLabel htmlFor={`attendance-${session.id}`}>Student was</FieldLabel>
            <NativeSelect id={`attendance-${session.id}`} name="status" defaultValue={session.attendance_status ?? "present"}>
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="absent">Absent</option>
              <option value="excused">Excused</option>
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor={`attendance-note-${session.id}`}>Note</FieldLabel>
            <Textarea id={`attendance-note-${session.id}`} name="note" rows={2} maxLength={500} defaultValue={session.attendance_note ?? ""} />
          </Field>
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
            <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save attendance"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CancelClassDialog({ locale, session }: { locale: Locale; session: AdminClassSession }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useDialogAction(cancelClassAction, () => setOpen(false));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive">
          <CalendarXIcon data-icon="inline-start" />
          Cancel
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel this class?</DialogTitle>
          <DialogDescription>The time slot becomes free for the teacher and student again.</DialogDescription>
        </DialogHeader>
        <form action={action} className="flex flex-col gap-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="sessionId" value={session.id} />
          <ActionFeedback state={state} />
          <Field>
            <FieldLabel htmlFor={`cancel-${session.id}`}>Reason (optional)</FieldLabel>
            <Textarea id={`cancel-${session.id}`} name="reason" rows={2} maxLength={500} />
          </Field>
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline">Keep class</Button></DialogClose>
            <Button type="submit" variant="destructive" disabled={pending}>{pending ? "Cancelling…" : "Cancel class"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ClassesAdmin({
  locale,
  sessions,
  enrollments,
  timeZone,
  weekStart,
  previousWeek,
  nextWeek,
  nowIso,
}: {
  locale: Locale;
  sessions: AdminClassSession[];
  enrollments: AdminEnrollment[];
  timeZone: string;
  weekStart: string;
  previousWeek: string;
  nextWeek: string;
  nowIso: string;
}) {
  const now = new Date(nowIso).getTime();
  const dayKey = useMemo(
    () => new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }),
    [timeZone]
  );
  const dayLabel = useMemo(() => new Intl.DateTimeFormat(locale, { timeZone, weekday: "long", day: "numeric", month: "long" }), [locale, timeZone]);
  const timeLabel = useMemo(() => new Intl.DateTimeFormat(locale, { timeZone, hour: "2-digit", minute: "2-digit" }), [locale, timeZone]);

  const days = useMemo(() => {
    const groups = new Map<string, AdminClassSession[]>();
    for (const session of sessions) {
      const key = dayKey.format(new Date(session.starts_at));
      groups.set(key, [...(groups.get(key) ?? []), session]);
    }
    return [...groups.entries()];
  }, [sessions, dayKey]);

  const scheduled = sessions.filter((s) => s.status !== "cancelled");
  const pendingAttendance = sessions.filter((s) => s.status === "scheduled" && new Date(s.ends_at).getTime() < now && !s.attendance_status);
  const weekTitle = new Intl.DateTimeFormat(locale, { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${weekStart}T00:00:00Z`));

  return (
    <div className="flex flex-col gap-6">
      <section className="grid gap-3 sm:grid-cols-3" aria-label="Summary">
        <StatCard icon={CalendarClockIcon} label="Classes this week" value={scheduled.length} />
        <StatCard icon={ClipboardCheckIcon} label="Attendance recorded" value={sessions.filter((s) => s.attendance_status).length} />
        <StatCard icon={ClipboardListIcon} label="Waiting for attendance" value={pendingAttendance.length} />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="icon" aria-label="Previous week">
            <Link href={`?week=${previousWeek}`}><ChevronLeftIcon className="rtl:rotate-180" /></Link>
          </Button>
          <p className="min-w-44 text-center text-sm font-semibold">Week of {weekTitle}</p>
          <Button asChild variant="outline" size="icon" aria-label="Next week">
            <Link href={`?week=${nextWeek}`}><ChevronRightIcon className="rtl:rotate-180" /></Link>
          </Button>
          <Button asChild variant="ghost" size="sm"><Link href="?">This week</Link></Button>
        </div>
        <ScheduleClassDialog locale={locale} enrollments={enrollments} timeZone={timeZone} />
      </div>
      <p className="-mt-3 text-xs text-muted-foreground">Times are shown in {timeZone}.</p>

      {days.length ? (
        days.map(([key, daySessions]) => (
          <Card key={key}>
            <CardHeader>
              <CardTitle className="text-lg">{dayLabel.format(new Date(daySessions[0].starts_at))}</CardTitle>
              <CardDescription>{daySessions.length} {daySessions.length === 1 ? "class" : "classes"}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col divide-y p-0">
              {daySessions.map((session) => {
                const started = new Date(session.starts_at).getTime() <= now + 15 * 60 * 1000;
                return (
                  <div key={session.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-6 py-4">
                    <div className="w-28 shrink-0 tabular-nums">
                      <p className="font-semibold">{timeLabel.format(new Date(session.starts_at))}</p>
                      <p className="text-xs text-muted-foreground">to {timeLabel.format(new Date(session.ends_at))}</p>
                    </div>
                    <div className="min-w-48 flex-1">
                      <p className="font-medium">{session.student_name ?? "Student"}</p>
                      <p className="text-sm text-muted-foreground">{session.course_title} · {session.teacher_name ?? "Teacher"}</p>
                      {session.status === "cancelled" && session.cancellation_reason ? (
                        <p className="mt-1 text-xs text-muted-foreground">Cancelled: {session.cancellation_reason}</p>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {session.status === "cancelled" ? (
                        <StatusPill tone="gray">Cancelled</StatusPill>
                      ) : session.attendance_status ? (
                        <StatusPill tone={attendanceTone[session.attendance_status]}>
                          {session.attendance_status.charAt(0).toUpperCase() + session.attendance_status.slice(1)}
                        </StatusPill>
                      ) : started ? (
                        <StatusPill tone="amber">Attendance due</StatusPill>
                      ) : (
                        <StatusPill tone="teal">Scheduled</StatusPill>
                      )}
                    </div>
                    <div className="ms-auto flex flex-wrap items-center gap-1">
                      {session.meeting_url && session.status === "scheduled" ? (
                        <Button asChild size="sm" variant="ghost">
                          <a href={session.meeting_url} target="_blank" rel="noopener noreferrer">
                            <VideoIcon data-icon="inline-start" />
                            Join link
                          </a>
                        </Button>
                      ) : null}
                      {session.status !== "cancelled" && started ? <AttendanceDialog locale={locale} session={session} /> : null}
                      {session.status === "scheduled" && !session.attendance_status ? <CancelClassDialog locale={locale} session={session} /> : null}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        ))
      ) : (
        <Card>
          <CardContent>
            <Empty className="min-h-56">
              <EmptyHeader>
                <EmptyMedia variant="icon"><CalendarClockIcon /></EmptyMedia>
                <EmptyTitle>No classes this week</EmptyTitle>
                <EmptyDescription>Use “Schedule class” to book a lesson for an active enrollment.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
