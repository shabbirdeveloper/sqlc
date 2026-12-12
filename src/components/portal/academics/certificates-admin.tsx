"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AwardIcon, BadgeCheckIcon, BanIcon, ExternalLinkIcon, FileBadgeIcon, PlusIcon, SearchIcon } from "lucide-react";

import { useDialogAction } from "@/components/portal/academics/use-dialog-action";
import { ActionFeedback, NativeSelect, StatCard, StatusPill, formatDate } from "@/components/portal/academics/admin-ui";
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { issueCertificateAction, revokeCertificateAction } from "@/features/academics/actions";
import type { Locale } from "@/i18n/config";
import type { AdminCertificate, AdminEnrollment } from "@/server/repositories/academics-repository";

function certificateHref(locale: Locale, code: string) {
  return `/${locale}/certificates/verify/${encodeURIComponent(code)}`;
}

function IssueCertificateDialog({
  locale,
  enrollments,
  hasSignatory,
}: {
  locale: Locale;
  enrollments: AdminEnrollment[];
  hasSignatory: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"completion" | "achievement">("completion");
  const [issuedCode, setIssuedCode] = useState<string | null>(null);
  const [state, action, pending] = useDialogAction(issueCertificateAction, (result) => setIssuedCode(result.certificateCode ?? null));

  const choices = enrollments.filter((enrollment) =>
    kind === "completion" ? enrollment.status === "completed" : enrollment.status !== "withdrawn"
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setIssuedCode(null);
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <PlusIcon data-icon="inline-start" />
          Issue certificate
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Issue a certificate</DialogTitle>
          <DialogDescription>
            The certificate gets a unique ID and QR code. Its details are fixed once issued; revoke and re-issue to correct one.
          </DialogDescription>
        </DialogHeader>

        {issuedCode ? (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <BadgeCheckIcon className="size-7" aria-hidden="true" />
            </span>
            <div>
              <p className="font-heading text-xl font-semibold">Certificate issued</p>
              <p className="mt-1 font-mono text-sm tracking-wider text-muted-foreground">{issuedCode}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild>
                <Link href={certificateHref(locale, issuedCode)} target="_blank" rel="noopener">
                  <ExternalLinkIcon data-icon="inline-start" />
                  Open and download PDF
                </Link>
              </Button>
              <Button type="button" variant="outline" onClick={() => setIssuedCode(null)}>Issue another</Button>
            </div>
          </div>
        ) : (
          <form action={action} className="flex flex-col gap-4">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="kind" value={kind} />
            <ActionFeedback state={state} />
            {!hasSignatory ? (
              <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-200">
                No signatory is set yet, so the certificate will say “Authorised Signatory”. Add a name and signature in Settings first if you want them printed.
              </p>
            ) : null}
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1" role="radiogroup" aria-label="Certificate type">
              {(["completion", "achievement"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={kind === option}
                  onClick={() => setKind(option)}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors aria-checked:bg-background aria-checked:text-foreground aria-checked:shadow-sm"
                >
                  {option === "completion" ? "Course completion" : "Achievement award"}
                </button>
              ))}
            </div>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="certificate-enrollment">Student and course</FieldLabel>
                <NativeSelect id="certificate-enrollment" name="enrollmentId" required defaultValue="" key={kind}>
                  <option value="" disabled>
                    {choices.length ? "Choose an enrollment" : kind === "completion" ? "No completed enrollments yet" : "No enrollments yet"}
                  </option>
                  {choices.map((enrollment) => (
                    <option key={enrollment.id} value={enrollment.id}>
                      {enrollment.student_name ?? "Student"} — {enrollment.course_title}
                    </option>
                  ))}
                </NativeSelect>
                {kind === "completion" ? (
                  <FieldDescription>Only enrollments marked “Completed” on the Students page can get a completion certificate.</FieldDescription>
                ) : null}
              </Field>
              {kind === "achievement" ? (
                <Field>
                  <FieldLabel htmlFor="certificate-achievement">Awarded for</FieldLabel>
                  <Input id="certificate-achievement" name="achievementTitle" required minLength={2} maxLength={160} placeholder="e.g. Excellence in Tajweed" />
                </Field>
              ) : (
                <input type="hidden" name="achievementTitle" value="" />
              )}
              <Field>
                <FieldLabel htmlFor="certificate-name">Name to print</FieldLabel>
                <Input id="certificate-name" name="recipientName" maxLength={160} placeholder="Leave empty to use the name on the student's profile" />
              </Field>
              <Field>
                <FieldLabel htmlFor="certificate-date">Issue date</FieldLabel>
                <Input id="certificate-date" name="issuedOn" type="date" />
                <FieldDescription>Leave empty for today.</FieldDescription>
              </Field>
            </FieldGroup>
            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
              <Button type="submit" disabled={pending || choices.length === 0}>{pending ? "Issuing…" : "Issue certificate"}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function RevokeDialog({ locale, certificate }: { locale: Locale; certificate: AdminCertificate }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useDialogAction(revokeCertificateAction, () => setOpen(false));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive">
          <BanIcon data-icon="inline-start" />
          Revoke
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Revoke {certificate.certificate_code}?</DialogTitle>
          <DialogDescription>
            Anyone who scans this certificate will see that it was revoked. This cannot be undone; you can issue a new certificate afterwards.
          </DialogDescription>
        </DialogHeader>
        <form action={action} className="flex flex-col gap-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="certificateId" value={certificate.id} />
          <ActionFeedback state={state} />
          <Field>
            <FieldLabel htmlFor={`reason-${certificate.id}`}>Reason (staff only)</FieldLabel>
            <Textarea id={`reason-${certificate.id}`} name="reason" required minLength={3} maxLength={500} rows={3} placeholder="e.g. Name was misspelled" />
          </Field>
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline">Keep certificate</Button></DialogClose>
            <Button type="submit" variant="destructive" disabled={pending}>{pending ? "Revoking…" : "Revoke certificate"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function CertificatesAdmin({
  locale,
  certificates,
  enrollments,
  hasSignatory,
}: {
  locale: Locale;
  certificates: AdminCertificate[];
  enrollments: AdminEnrollment[];
  hasSignatory: boolean;
}) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const visible = useMemo(
    () =>
      certificates.filter(
        (certificate) =>
          !needle ||
          [certificate.certificate_code, certificate.recipient_name, certificate.course_title, certificate.achievement_title].some((value) =>
            value?.toLowerCase().includes(needle)
          )
      ),
    [certificates, needle]
  );
  const valid = certificates.filter((c) => !c.revoked_at);

  return (
    <div className="flex flex-col gap-6">
      <section className="grid gap-3 sm:grid-cols-3" aria-label="Summary">
        <StatCard icon={FileBadgeIcon} label="Valid certificates" value={valid.length} />
        <StatCard icon={AwardIcon} label="Achievement awards" value={valid.filter((c) => c.kind === "achievement").length} />
        <StatCard icon={BanIcon} label="Revoked" value={certificates.length - valid.length} />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-md">
          <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by ID, name or course"
            aria-label="Search certificates"
            className="h-10 ps-9"
          />
        </div>
        <IssueCertificateDialog locale={locale} enrollments={enrollments} hasSignatory={hasSignatory} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Issued certificates</CardTitle>
          <CardDescription>Open a certificate to view it, download the PDF or share its verification link.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          {visible.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Certificate ID</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Issued</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-end"><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((certificate) => (
                  <TableRow key={certificate.id}>
                    <TableCell className="font-mono text-xs font-semibold tracking-wider">{certificate.certificate_code}</TableCell>
                    <TableCell className="font-medium">{certificate.recipient_name}</TableCell>
                    <TableCell>
                      {certificate.kind === "achievement" ? (
                        <span>Achievement<span className="block text-xs text-muted-foreground">{certificate.achievement_title}</span></span>
                      ) : (
                        "Completion"
                      )}
                    </TableCell>
                    <TableCell>{certificate.course_title}</TableCell>
                    <TableCell>{formatDate(locale, certificate.issued_on)}</TableCell>
                    <TableCell>
                      {certificate.revoked_at ? (
                        <span title={certificate.revocation_reason ?? undefined}>
                          <StatusPill tone="red">Revoked</StatusPill>
                        </span>
                      ) : (
                        <StatusPill tone="green">Valid</StatusPill>
                      )}
                    </TableCell>
                    <TableCell className="text-end whitespace-nowrap">
                      <Button asChild size="sm" variant="ghost">
                        <Link href={certificateHref(locale, certificate.certificate_code)} target="_blank" rel="noopener">
                          <ExternalLinkIcon data-icon="inline-start" />
                          Open
                        </Link>
                      </Button>
                      {!certificate.revoked_at ? <RevokeDialog locale={locale} certificate={certificate} /> : null}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <Empty className="min-h-56">
              <EmptyHeader>
                <EmptyMedia variant="icon"><FileBadgeIcon /></EmptyMedia>
                <EmptyTitle>{needle ? "No certificates match your search" : "No certificates issued yet"}</EmptyTitle>
                <EmptyDescription>
                  {needle ? "Try another ID or name." : "Mark a student's course as completed, then use “Issue certificate”."}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
