import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheckIcon } from "lucide-react";

import { AdminPageHeader, MigrationNotice } from "@/components/portal/academics/admin-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PERMISSIONS } from "@/config/permissions";
import { isLocale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { requireAdminPermission } from "@/server/authorization/admin-access";
import { getAuditLog } from "@/server/repositories/academics-repository";

const filters = [
  { key: "", label: "All activity" },
  { key: "enrollment", label: "Enrollments" },
  { key: "certificate", label: "Certificates" },
  { key: "class", label: "Classes" },
  { key: "attendance", label: "Attendance" },
  { key: "settings", label: "Settings" },
  { key: "profile", label: "Profiles" },
  { key: "teacher_application", label: "Teacher reviews" },
  { key: "parent_link", label: "Parent links" },
  { key: "staff", label: "Staff" },
] as const;

function describe(action: string): string {
  const words = action.replace(/_/g, " ").split(".");
  const [subject, ...rest] = words;
  const sentence = `${subject} ${rest.join(" ")}`.trim();
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminSecurityPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ action?: string | string[]; before?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireAdminPermission(locale, PERMISSIONS.AUDIT_READ, `/${locale}/admin/security`);

  const query = await searchParams;
  const actionValue = first(query.action) ?? "";
  const action = filters.some((filter) => filter.key === actionValue) ? actionValue : "";
  const beforeValue = first(query.before);
  const before = beforeValue && !Number.isNaN(Date.parse(beforeValue)) ? new Date(beforeValue).toISOString() : null;
  const log = await getAuditLog({ actionPrefix: action || null, before });

  const dateTime = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });
  const older = log.entries.length === 100 ? log.entries[log.entries.length - 1]?.created_at : null;
  const href = (params: Record<string, string | null>) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) if (value) search.set(key, value);
    const text = search.toString();
    return text ? `?${text}` : "?";
  };

  return (
    <main id="main-content" className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <AdminPageHeader
        icon={ShieldCheckIcon}
        title="Security & audit log"
        description="Every important change is recorded with who made it and when. This log is read-only and cannot be edited or deleted from the website."
      />
      {log.ready ? (
        <>
          <nav aria-label="Filter activity" className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <Link
                key={filter.key || "all"}
                href={href({ action: filter.key || null })}
                aria-current={filter.key === action ? "page" : undefined}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                  filter.key === action ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {filter.label}
              </Link>
            ))}
          </nav>
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Recent activity</CardTitle>
              <CardDescription>Newest first. Personal details inside each change stay in the database and are not shown here.</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto p-0">
              {log.entries.length ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>When</TableHead>
                      <TableHead>Activity</TableHead>
                      <TableHead>By</TableHead>
                      <TableHead>Record</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {log.entries.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell className="whitespace-nowrap text-muted-foreground">{dateTime.format(new Date(entry.created_at))}</TableCell>
                        <TableCell>
                          <p className="font-medium">{describe(entry.action)}</p>
                          <p className="font-mono text-xs text-muted-foreground">{entry.action}</p>
                        </TableCell>
                        <TableCell>
                          {entry.actor_user_id ? (
                            <>
                              <p>{entry.actor_name ?? "—"}</p>
                              <p className="text-xs text-muted-foreground">{entry.actor_email ?? ""}</p>
                            </>
                          ) : (
                            <span className="text-muted-foreground">System</span>
                          )}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {entry.target_table ?? "—"}
                          {entry.target_id ? <span className="block">{entry.target_id.slice(0, 8)}…</span> : null}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <Empty className="min-h-56">
                  <EmptyHeader>
                    <EmptyMedia variant="icon"><ShieldCheckIcon /></EmptyMedia>
                    <EmptyTitle>No activity recorded</EmptyTitle>
                    <EmptyDescription>Changes made in the admin panel will appear here.</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
            </CardContent>
          </Card>
          <div className="flex gap-2">
            {before ? <Button asChild variant="outline"><Link href={href({ action: action || null })}>Newest</Link></Button> : null}
            {older ? <Button asChild variant="outline"><Link href={href({ action: action || null, before: older })}>Older activity</Link></Button> : null}
          </div>
        </>
      ) : (
        <MigrationNotice />
      )}
    </main>
  );
}
