import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

// Normalise line endings so the checks also pass on a Windows (CRLF) checkout.
const read = (file: string) =>
  readFileSync(join(process.cwd(), "supabase", "migrations", file), "utf8").replace(/\r\n/g, "\n");

const enrollments = read("202612120001_student_enrollments.sql");
const certificates = read("202612120002_certificates_and_academy_settings.sql");
const classes = read("202612120003_class_sessions_and_attendance.sql");
const audit = read("202612120004_admin_audit_and_summary.sql");
const portal = read("202612120005_portal_academic_views.sql");
const all = [enrollments, certificates, classes, audit, portal].join("\n");

describe("academic admin migrations", () => {
  it.each(["enrollments", "academy_settings", "certificates", "class_sessions", "attendance_records"])(
    "enables and forces RLS on %s",
    (table) => {
      expect(all).toContain(`alter table public.${table} enable row level security;`);
      expect(all).toContain(`alter table public.${table} force row level security;`);
    }
  );

  it("grants clients read access only; writes go through audited functions", () => {
    for (const table of ["enrollments", "academy_settings", "certificates"]) {
      expect(all).toContain(`revoke all on public.${table} from anon, authenticated;`);
    }
    expect(classes).toContain("revoke all on public.class_sessions, public.attendance_records from anon, authenticated;");
    expect(all).not.toMatch(/grant (insert|update|delete)[^;]*on public\.(enrollments|certificates|class_sessions|attendance_records|academy_settings)/);
  });

  it("pins search_path on every security-definer function", () => {
    const definers = all.match(/security definer\s*\n(?!set search_path = '')/g);
    expect(definers).toBeNull();
  });

  it("keeps teacher and student permissions out of admin workflows", () => {
    expect(enrollments).toContain("function app_private.current_user_is_academy_staff()");
    expect(enrollments).toContain("app_private.current_user_is_academy_staff()\n      and app_private.current_user_has_permission(permission_key)");
  });

  it("audits every academic write", () => {
    for (const action of [
      "enrollment.created",
      "enrollment.updated",
      "certificate.issued",
      "certificate.revoked",
      "settings.updated",
      "settings.signature_changed",
      "class.scheduled",
      "class.cancelled",
      "attendance.recorded",
    ]) {
      expect(all).toContain(`'${action}'`);
    }
  });

  it("issues certificate IDs in the format the website validates", () => {
    expect(certificates).toContain("'^SQLC-[0-9]{4}-[2-9A-HJKMNP-Z]{8}$'");
    expect(certificates).toContain("alphabet constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ'");
  });

  it("allows one valid completion certificate per enrollment", () => {
    expect(certificates).toContain("create unique index certificates_one_completion_per_enrollment_idx");
    expect(certificates).toContain("where kind = 'completion' and revoked_at is null;");
  });

  it("exposes only the public verify function to anonymous visitors", () => {
    const anonGrants = all.match(/grant execute on function [^;]+ to anon[^;]*;/g) ?? [];
    expect(anonGrants).toEqual(["grant execute on function public.verify_certificate(text) to anon, authenticated;"]);
  });

  it("prevents double-booking teachers and students", () => {
    expect(classes).toContain("constraint class_sessions_teacher_no_overlap exclude using gist");
    expect(classes).toContain("constraint class_sessions_student_no_overlap exclude using gist");
  });

  it("keeps meeting links private and https-only", () => {
    expect(classes).toContain("meeting_url ~ '^https://[^[:space:]]+$'");
    expect(classes).toContain("The meeting link is private, so it is not copied into the audit log.");
  });

  it("requires audit.read for the security log and does not return change snapshots", () => {
    expect(audit).toContain("app_private.current_user_has_permission('audit.read')");
    expect(audit).not.toContain("al.before_data");
    expect(audit).not.toContain("al.after_data");
  });

  it("limits portal views to the caller, active parent links and their own teaching", () => {
    expect(portal).toContain("psl.status = 'active'");
    expect(portal).toContain("psl.deleted_at is null");
    for (const fn of ["my_enrollments()", "my_class_sessions(timestamptz, timestamptz)", "my_certificates()"]) {
      expect(portal).toContain(`revoke all on function public.${fn} from public;`);
      expect(portal).toContain(`grant execute on function public.${fn} to authenticated;`);
    }
    expect(portal).toContain("case when cs.status = 'scheduled' then cs.meeting_url else null end");
    expect(portal).toContain("case when cs.teacher_user_id = viewer then ar.note else null end");
  });
});
