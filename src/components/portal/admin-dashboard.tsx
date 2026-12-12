import Link from "next/link";
import {
  CalendarClockIcon,
  ClipboardListIcon,
  FileBadgeIcon,
  FileSearchIcon,
  GraduationCapIcon,
  Link2Icon,
  ShieldCheckIcon,
  UserRoundCheckIcon,
  UsersIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";
import type { OperationsSummary } from "@/server/repositories/academics-repository";

const metricIcons = [UsersIcon, ShieldCheckIcon, Link2Icon, UserRoundCheckIcon];

export function AdminDashboard({
  locale,
  summary,
  operations = null,
  dictionary,
}: {
  locale: Locale;
  summary: {
    activeStudents: number | null;
    verifiedTeachers: number | null;
    pendingParentLinks: number | null;
    teacherApplications: number | null;
  };
  operations?: OperationsSummary | null;
  dictionary: Dictionary;
}) {
  const operationCards = [
    { label: "Open enrollments", value: operations?.open_enrollments, href: `/${locale}/admin/students`, icon: GraduationCapIcon },
    { label: "Classes in the next 7 days", value: operations?.classes_next_7_days, href: `/${locale}/admin/classes`, icon: CalendarClockIcon },
    { label: "Classes waiting for attendance", value: operations?.attendance_pending, href: `/${locale}/admin/classes`, icon: ClipboardListIcon },
    { label: "Valid certificates", value: operations?.valid_certificates, href: `/${locale}/admin/certificates`, icon: FileBadgeIcon },
  ];
  const metricLabels = [
    dictionary.portal.metrics.activeStudents,
    dictionary.portal.metrics.verifiedTeachers,
    dictionary.portal.metrics.pendingParentLinks,
    dictionary.portal.metrics.teacherApplications,
  ];
  const metricValues = [
    summary.activeStudents,
    summary.verifiedTeachers,
    summary.pendingParentLinks,
    summary.teacherApplications,
  ];
  const copy = dictionary.portal.phase2;

  return (
    <main id="main-content" className="flex flex-1 flex-col gap-5 p-4 sm:p-6 lg:p-8">
      <section aria-label={dictionary.portal.academyOverview} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metricLabels.map((label, index) => {
          const Icon = metricIcons[index] ?? GraduationCapIcon;
          return (
            <Card key={label} size="sm">
              <CardHeader>
                <div className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground"><Icon aria-hidden="true" /></div>
                <CardDescription>{label}</CardDescription>
                <CardTitle className="text-3xl">{metricValues[index] ?? "—"}</CardTitle>
              </CardHeader>
              <CardContent />
            </Card>
          );
        })}
      </section>

      <section aria-label="Academic operations" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {operationCards.map(({ label, value, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="group flex items-center gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-primary/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-2xl font-semibold tabular-nums">{value ?? "—"}</span>
              <span className="block text-xs text-muted-foreground">{label}</span>
            </span>
          </Link>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Card>
          <CardHeader><CardTitle className="text-xl">{copy.adminPeopleTitle}</CardTitle><CardDescription>{dictionary.portal.emptyDescription}</CardDescription></CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <Button asChild variant="outline" className="h-auto justify-start py-4"><Link href={`/${locale}/admin/parent-links`}><Link2Icon data-icon="inline-start" />{copy.parentLinkReviews}</Link></Button>
            <Button asChild variant="outline" className="h-auto justify-start py-4"><Link href={`/${locale}/admin/teachers`}><UserRoundCheckIcon data-icon="inline-start" />{copy.teacherApplicationReviews}</Link></Button>
            <Button asChild variant="outline" className="h-auto justify-start py-4"><Link href={`/${locale}/admin/staff`}><UsersIcon data-icon="inline-start" />{copy.staffDirectory}</Link></Button>
            <Button asChild variant="outline" className="h-auto justify-start py-4"><Link href={`/${locale}/admin/courses`}><GraduationCapIcon data-icon="inline-start" />Manage courses</Link></Button>
            <Button asChild variant="outline" className="h-auto justify-start py-4"><Link href={`/${locale}/admin/students`}><GraduationCapIcon data-icon="inline-start" />Students & enrollment</Link></Button>
            <Button asChild variant="outline" className="h-auto justify-start py-4"><Link href={`/${locale}/admin/certificates`}><FileBadgeIcon data-icon="inline-start" />Issue certificates</Link></Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-xl">{dictionary.portal.recentActivity}</CardTitle></CardHeader>
          <CardContent><Empty className="min-h-40"><EmptyHeader><EmptyMedia variant="icon"><FileSearchIcon /></EmptyMedia><EmptyTitle>{dictionary.portal.emptyTitle}</EmptyTitle><EmptyDescription>{dictionary.portal.emptyDescription}</EmptyDescription></EmptyHeader></Empty></CardContent>
        </Card>
      </section>
    </main>
  );
}
