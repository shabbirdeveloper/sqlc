"use client";

import { useMemo, useState } from "react";
import { BookOpenCheckIcon, GraduationCapIcon, PlusIcon, SearchIcon, Settings2Icon, UsersIcon } from "lucide-react";

import { useDialogAction } from "@/components/portal/academics/use-dialog-action";
import { ActionFeedback, NativeSelect, StatCard, StatusPill, formatDate, type Tone } from "@/components/portal/academics/admin-ui";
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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { enrollStudentAction, updateEnrollmentAction } from "@/features/academics/actions";
import type { Locale } from "@/i18n/config";
import type { AdminEnrollment, AdminStudent, AssignableTeacher, CourseOption } from "@/server/repositories/academics-repository";

export const enrollmentTone: Record<AdminEnrollment["status"], Tone> = {
  active: "green",
  paused: "amber",
  completed: "teal",
  withdrawn: "gray",
};

const studentTone: Record<string, Tone> = {
  active: "green",
  trial: "amber",
  prospective: "gray",
  paused: "amber",
  completed: "teal",
  inactive: "gray",
};

function label(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function teacherLabel(teacher: AssignableTeacher) {
  return teacher.full_name ?? teacher.teacher_number ?? "Unnamed teacher";
}

function EnrollDialog({
  locale,
  student,
  courses,
  teachers,
}: {
  locale: Locale;
  student: AdminStudent;
  courses: CourseOption[];
  teachers: AssignableTeacher[];
}) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useDialogAction(enrollStudentAction, () => setOpen(false));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <PlusIcon data-icon="inline-start" />
          Enroll
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enroll {student.full_name ?? "student"}</DialogTitle>
          <DialogDescription>Add the student to a course. You can assign a teacher now or later.</DialogDescription>
        </DialogHeader>
        <form action={action} className="flex flex-col gap-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="studentUserId" value={student.user_id} />
          <ActionFeedback state={state} />
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={`course-${student.user_id}`}>Course</FieldLabel>
              <NativeSelect id={`course-${student.user_id}`} name="courseId" required defaultValue="">
                <option value="" disabled>Choose a course</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                    {course.is_published ? "" : " (draft)"}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field>
              <FieldLabel htmlFor={`teacher-${student.user_id}`}>Teacher</FieldLabel>
              <NativeSelect id={`teacher-${student.user_id}`} name="teacherUserId" defaultValue="none">
                <option value="none">Assign later</option>
                {teachers.map((teacher) => (
                  <option key={teacher.user_id} value={teacher.user_id}>{teacherLabel(teacher)}</option>
                ))}
              </NativeSelect>
            </Field>
            <Field>
              <FieldLabel htmlFor={`start-${student.user_id}`}>Start date</FieldLabel>
              <Input id={`start-${student.user_id}`} name="startedOn" type="date" />
            </Field>
            <Field>
              <FieldLabel htmlFor={`notes-${student.user_id}`}>Notes (staff only)</FieldLabel>
              <Textarea id={`notes-${student.user_id}`} name="notes" maxLength={1000} rows={3} />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
            <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Enroll student"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ManageEnrollmentDialog({
  locale,
  enrollment,
  teachers,
}: {
  locale: Locale;
  enrollment: AdminEnrollment;
  teachers: AssignableTeacher[];
}) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(enrollment.status);
  const [state, action, pending] = useDialogAction(updateEnrollmentAction, () => setOpen(false));

  const currentTeacherListed = !enrollment.teacher_user_id || teachers.some((t) => t.user_id === enrollment.teacher_user_id);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost">
          <Settings2Icon data-icon="inline-start" />
          Manage
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{enrollment.course_title}</DialogTitle>
          <DialogDescription>{enrollment.student_name ?? "Student"} · started {formatDate(locale, enrollment.started_on)}</DialogDescription>
        </DialogHeader>
        <form action={action} className="flex flex-col gap-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="enrollmentId" value={enrollment.id} />
          <ActionFeedback state={state} />
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={`status-${enrollment.id}`}>Status</FieldLabel>
              <NativeSelect
                id={`status-${enrollment.id}`}
                name="status"
                value={status}
                onChange={(event) => setStatus(event.target.value as AdminEnrollment["status"])}
              >
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
                <option value="withdrawn">Withdrawn</option>
              </NativeSelect>
            </Field>
            {status === "completed" ? (
              <Field>
                <FieldLabel htmlFor={`completed-${enrollment.id}`}>Completion date</FieldLabel>
                <Input
                  id={`completed-${enrollment.id}`}
                  name="completedOn"
                  type="date"
                  defaultValue={enrollment.completed_on ?? ""}
                />
              </Field>
            ) : (
              <input type="hidden" name="completedOn" value="" />
            )}
            <Field>
              <FieldLabel htmlFor={`teacher-${enrollment.id}`}>Teacher</FieldLabel>
              <NativeSelect id={`teacher-${enrollment.id}`} name="teacherUserId" defaultValue={enrollment.teacher_user_id ?? "none"}>
                <option value="none">No teacher yet</option>
                {!currentTeacherListed && enrollment.teacher_user_id ? (
                  <option value={enrollment.teacher_user_id}>{enrollment.teacher_name ?? "Current teacher"} (no longer approved)</option>
                ) : null}
                {teachers.map((teacher) => (
                  <option key={teacher.user_id} value={teacher.user_id}>{teacherLabel(teacher)}</option>
                ))}
              </NativeSelect>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
            <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save changes"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function StudentsAdmin({
  locale,
  students,
  enrollments,
  teachers,
  courses,
}: {
  locale: Locale;
  students: AdminStudent[];
  enrollments: AdminEnrollment[];
  teachers: AssignableTeacher[];
  courses: CourseOption[];
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"open" | "all" | AdminEnrollment["status"]>("open");
  const needle = query.trim().toLowerCase();

  const visibleStudents = useMemo(
    () =>
      students.filter((student) =>
        !needle ||
        [student.full_name, student.email, student.student_number].some((value) => value?.toLowerCase().includes(needle))
      ),
    [students, needle]
  );

  const visibleEnrollments = useMemo(
    () =>
      enrollments.filter((enrollment) => {
        const statusOk =
          statusFilter === "all" ||
          (statusFilter === "open" ? enrollment.status === "active" || enrollment.status === "paused" : enrollment.status === statusFilter);
        const textOk =
          !needle ||
          [enrollment.student_name, enrollment.student_number, enrollment.course_title, enrollment.teacher_name].some((value) =>
            value?.toLowerCase().includes(needle)
          );
        return statusOk && textOk;
      }),
    [enrollments, needle, statusFilter]
  );

  const openCount = enrollments.filter((e) => e.status === "active" || e.status === "paused").length;
  const completedCount = enrollments.filter((e) => e.status === "completed").length;

  return (
    <div className="flex flex-col gap-6">
      <section className="grid gap-3 sm:grid-cols-3" aria-label="Summary">
        <StatCard icon={UsersIcon} label="Students" value={students.length} />
        <StatCard icon={GraduationCapIcon} label="Open enrollments" value={openCount} />
        <StatCard icon={BookOpenCheckIcon} label="Completed courses" value={completedCount} />
      </section>

      <div className="relative max-w-md">
        <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name, email, number, course or teacher"
          aria-label="Search students and enrollments"
          className="h-10 ps-9"
        />
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-xl">Enrollments</CardTitle>
            <CardDescription>Courses each student is taking, with their teacher. Mark a course completed to issue its certificate.</CardDescription>
          </div>
          <NativeSelect
            aria-label="Filter enrollments by status"
            className="h-9 w-auto"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
          >
            <option value="open">Active and paused</option>
            <option value="completed">Completed</option>
            <option value="withdrawn">Withdrawn</option>
            <option value="all">All</option>
          </NativeSelect>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          {visibleEnrollments.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Teacher</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead>Completed</TableHead>
                  <TableHead className="text-end"><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleEnrollments.map((enrollment) => (
                  <TableRow key={enrollment.id}>
                    <TableCell>
                      <p className="font-medium">{enrollment.student_name ?? "—"}</p>
                      <p className="text-xs text-muted-foreground">{enrollment.student_number ?? ""}</p>
                    </TableCell>
                    <TableCell>{enrollment.course_title}</TableCell>
                    <TableCell>{enrollment.teacher_name ?? <span className="text-muted-foreground">Not assigned</span>}</TableCell>
                    <TableCell><StatusPill tone={enrollmentTone[enrollment.status]}>{label(enrollment.status)}</StatusPill></TableCell>
                    <TableCell>{formatDate(locale, enrollment.started_on)}</TableCell>
                    <TableCell>{formatDate(locale, enrollment.completed_on)}</TableCell>
                    <TableCell className="text-end">
                      <ManageEnrollmentDialog locale={locale} enrollment={enrollment} teachers={teachers} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <Empty className="min-h-48">
              <EmptyHeader>
                <EmptyMedia variant="icon"><GraduationCapIcon /></EmptyMedia>
                <EmptyTitle>No enrollments here</EmptyTitle>
                <EmptyDescription>Use “Enroll” next to a student below to add them to a course.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Students</CardTitle>
          <CardDescription>Students appear here after they create an account with the student role.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          {visibleStudents.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Student no.</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Open</TableHead>
                  <TableHead className="text-center">Completed</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-end"><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleStudents.map((student) => (
                  <TableRow key={student.user_id}>
                    <TableCell className="font-medium">{student.full_name ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{student.email ?? "—"}</TableCell>
                    <TableCell>{student.student_number ?? "—"}</TableCell>
                    <TableCell><StatusPill tone={studentTone[student.enrollment_status] ?? "gray"}>{label(student.enrollment_status)}</StatusPill></TableCell>
                    <TableCell className="text-center tabular-nums">{student.open_enrollments}</TableCell>
                    <TableCell className="text-center tabular-nums">{student.completed_enrollments}</TableCell>
                    <TableCell>{formatDate(locale, student.created_at)}</TableCell>
                    <TableCell className="text-end">
                      <EnrollDialog locale={locale} student={student} courses={courses} teachers={teachers} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <Empty className="min-h-48">
              <EmptyHeader>
                <EmptyMedia variant="icon"><UsersIcon /></EmptyMedia>
                <EmptyTitle>{needle ? "No students match your search" : "No students yet"}</EmptyTitle>
                <EmptyDescription>
                  {needle ? "Try another name, email or number." : "When a student signs up, they will be listed here."}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
