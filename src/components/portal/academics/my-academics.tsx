import Link from "next/link";
import { AwardIcon, CalendarClockIcon, FileBadgeIcon, LibraryBigIcon, VideoIcon } from "lucide-react";

import { AdminPageHeader, StatusPill, type Tone } from "@/components/portal/academics/admin-ui";
import { AttendanceDialog } from "@/components/portal/academics/classes-admin";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { myAcademicsCopy } from "@/content/my-academics";
import { teacherRecordAttendanceAction } from "@/features/academics/actions";
import type { Locale } from "@/i18n/config";
import type { MyCertificate, MyClassSession, MyEnrollment } from "@/server/repositories/my-academics-repository";

type Role = "student" | "parent" | "teacher";

const attendanceTone: Record<NonNullable<MyClassSession["attendance_status"]>, Tone> = {
  present: "green",
  late: "amber",
  absent: "red",
  excused: "gray",
};

const enrollmentTone: Record<MyEnrollment["status"], Tone> = {
  active: "teal",
  paused: "amber",
  completed: "green",
  withdrawn: "gray",
};

function dateOnly(locale: Locale, value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
}

function NotReady({ locale }: { locale: Locale }) {
  return (
    <Alert>
      <AlertDescription>{myAcademicsCopy[locale].notReady}</AlertDescription>
    </Alert>
  );
}

function ClassRow({
  locale,
  role,
  session,
  timeZone,
  now,
}: {
  locale: Locale;
  role: Role;
  session: MyClassSession;
  timeZone: string;
  now: number;
}) {
  const copy = myAcademicsCopy[locale];
  const start = new Date(session.starts_at);
  const end = new Date(session.ends_at);
  const day = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", timeZone }).format(start);
  const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone });
  const started = start.getTime() <= now;
  const joinable = session.status === "scheduled" && session.meeting_url && end.getTime() > now;
  const person = role === "teacher" || role === "parent" ? `${copy.student}: ${session.student_name ?? "—"}` : `${copy.teacher}: ${session.teacher_name ?? "—"}`;

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
      <div className="flex min-w-0 items-start gap-4">
        <div className="w-24 shrink-0">
          <p className="text-sm font-semibold">{day}</p>
          <p className="text-xs text-muted-foreground tabular-nums" dir="ltr">
            {time.format(start)} – {time.format(end)}
          </p>
        </div>
        <div className="min-w-0">
          <p className="font-medium">{session.course_title}</p>
          <p className="text-sm text-muted-foreground">{person}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {session.status === "cancelled" ? (
          <StatusPill tone="gray">{copy.classStatus.cancelled}</StatusPill>
        ) : session.attendance_status ? (
          <StatusPill tone={attendanceTone[session.attendance_status]}>{copy.attendance[session.attendance_status]}</StatusPill>
        ) : started ? (
          <StatusPill tone="amber">{copy.attendance.pending}</StatusPill>
        ) : (
          <StatusPill tone="teal">{copy.classStatus.scheduled}</StatusPill>
        )}
        {joinable ? (
          <Button asChild size="sm">
            <a href={session.meeting_url ?? undefined} target="_blank" rel="noopener noreferrer">
              <VideoIcon data-icon="inline-start" />
              {copy.join}
            </a>
          </Button>
        ) : null}
        {role === "teacher" && started && session.status !== "cancelled" ? (
          <AttendanceDialog locale={locale} session={session} submitAction={teacherRecordAttendanceAction} />
        ) : null}
      </div>
    </li>
  );
}

export function MyClassesView({
  locale,
  role,
  ready,
  sessions,
  enrollments,
  timeZone,
  now,
}: {
  locale: Locale;
  role: Role;
  ready: boolean;
  sessions: MyClassSession[];
  enrollments: MyEnrollment[];
  timeZone: string;
  now: number;
}) {
  const copy = myAcademicsCopy[locale];
  const upcoming = sessions.filter((s) => new Date(s.ends_at).getTime() > now);
  const past = sessions.filter((s) => new Date(s.ends_at).getTime() <= now).reverse();

  return (
    <main id="main-content" className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <AdminPageHeader icon={CalendarClockIcon} title={copy.classesTitle} description={copy.classesDescription[role]} />
      {!ready ? (
        <NotReady locale={locale} />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="flex flex-col gap-6">
            {[
              { title: copy.upcoming, rows: upcoming, empty: copy.noUpcoming },
              { title: copy.past, rows: past, empty: copy.noPast },
            ].map((group) => (
              <section key={group.title} aria-labelledby={`group-${group.title}`} className="flex flex-col gap-3">
                <h3 id={`group-${group.title}`} className="font-heading text-xl font-semibold">
                  {group.title}
                </h3>
                {group.rows.length ? (
                  <ul className="flex flex-col gap-2">
                    {group.rows.map((session) => (
                      <ClassRow key={session.id} locale={locale} role={role} session={session} timeZone={timeZone} now={now} />
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">{group.empty}</p>
                )}
              </section>
            ))}
            <p className="text-xs text-muted-foreground">
              {copy.timesShownIn} <span dir="ltr">{timeZone}</span>
            </p>
          </div>
          <Card className="self-start">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <LibraryBigIcon className="size-5 text-primary" aria-hidden="true" />
                {copy.courses}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {enrollments.length ? (
                <ul className="flex flex-col divide-y">
                  {enrollments.map((enrollment) => (
                    <li key={enrollment.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium">{enrollment.course_title}</p>
                        <StatusPill tone={enrollmentTone[enrollment.status]}>{copy.enrollmentStatus[enrollment.status]}</StatusPill>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {role === "student"
                          ? `${copy.teacher}: ${enrollment.teacher_name ?? "—"}`
                          : `${copy.student}: ${enrollment.student_name ?? "—"}`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {copy.started}: {dateOnly(locale, enrollment.started_on)}
                        {enrollment.completed_on ? ` · ${copy.completed}: ${dateOnly(locale, enrollment.completed_on)}` : ""}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">{copy.noCourses}</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </main>
  );
}

export function MyCertificatesView({
  locale,
  ready,
  certificates,
}: {
  locale: Locale;
  ready: boolean;
  certificates: MyCertificate[];
}) {
  const copy = myAcademicsCopy[locale];

  return (
    <main id="main-content" className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <AdminPageHeader icon={FileBadgeIcon} title={copy.certificatesTitle} description={copy.certificatesDescription} />
      {!ready ? (
        <NotReady locale={locale} />
      ) : certificates.length ? (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {certificates.map((certificate) => {
            const Icon = certificate.kind === "achievement" ? AwardIcon : FileBadgeIcon;
            return (
              <li key={certificate.certificate_code}>
                <Card className="h-full">
                  <CardContent className="flex h-full flex-col gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-gold/15 text-primary ring-1 ring-gold/40">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      {certificate.is_revoked ? <StatusPill tone="red">{copy.revoked}</StatusPill> : null}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                        {certificate.kind === "achievement" ? copy.achievement : copy.completion}
                      </p>
                      <p className="mt-1 font-heading text-lg font-semibold">
                        {certificate.achievement_title ?? certificate.course_title}
                      </p>
                      {certificate.achievement_title ? (
                        <p className="text-sm text-muted-foreground">{certificate.course_title}</p>
                      ) : null}
                      <p className="mt-2 text-sm">{certificate.recipient_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {copy.issued}: {dateOnly(locale, certificate.issued_on)}
                      </p>
                      <p className="mt-1 font-mono text-xs text-muted-foreground" dir="ltr">
                        {certificate.certificate_code}
                      </p>
                    </div>
                    {!certificate.is_revoked ? (
                      <Button asChild variant="outline">
                        <Link href={`/${locale}/certificates/verify/${certificate.certificate_code}`}>{copy.view}</Link>
                      </Button>
                    ) : null}
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      ) : (
        <Card>
          <CardContent>
            <Empty className="min-h-56">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <FileBadgeIcon />
                </EmptyMedia>
                <EmptyTitle>{copy.noCertificates}</EmptyTitle>
                <EmptyDescription>{copy.noCertificatesHint}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
