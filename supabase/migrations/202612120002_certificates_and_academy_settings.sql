begin;

-- ---------------------------------------------------------------------------
-- Academy settings (a single row)
-- ---------------------------------------------------------------------------

create table public.academy_settings (
  id boolean primary key default true
    constraint academy_settings_singleton_check check (id),
  support_email text,
  whatsapp_e164 text,
  default_time_zone text not null default 'UTC',
  certificate_signatory_name text,
  certificate_signatory_title text,
  -- Object path inside the public "academy-public" storage bucket.
  certificate_signature_path text,
  updated_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint academy_settings_support_email_check check (
    support_email is null
    or (char_length(support_email) between 3 and 320 and support_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')
  ),
  constraint academy_settings_whatsapp_check check (
    whatsapp_e164 is null or whatsapp_e164 ~ '^\+[1-9][0-9]{7,14}$'
  ),
  constraint academy_settings_time_zone_length_check check (
    char_length(default_time_zone) between 1 and 64
  ),
  constraint academy_settings_signatory_name_check check (
    certificate_signatory_name is null or char_length(certificate_signatory_name) between 1 and 120
  ),
  constraint academy_settings_signatory_title_check check (
    certificate_signatory_title is null or char_length(certificate_signatory_title) between 1 and 120
  ),
  constraint academy_settings_signature_path_check check (
    certificate_signature_path is null
    or certificate_signature_path ~ '^signatures/[0-9a-f-]{36}\.(png|webp)$'
  )
);

insert into public.academy_settings (id) values (true) on conflict (id) do nothing;

create trigger academy_settings_set_updated_at
before update on public.academy_settings
for each row execute function app_private.set_updated_at();

alter table public.academy_settings enable row level security;
alter table public.academy_settings force row level security;

create policy academy_settings_select_staff
on public.academy_settings for select to authenticated
using (app_private.current_user_is_academy_staff());

revoke all on public.academy_settings from anon, authenticated;
grant select on public.academy_settings to authenticated;

create or replace function public.admin_update_academy_settings(
  p_support_email text,
  p_whatsapp_e164 text,
  p_default_time_zone text,
  p_signatory_name text,
  p_signatory_title text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  before_row public.academy_settings%rowtype;
  clean_time_zone text := coalesce(nullif(trim(coalesce(p_default_time_zone, '')), ''), 'UTC');
begin
  if not (
    app_private.current_user_is_academy_staff()
    and app_private.current_user_has_permission('settings.manage')
  ) then
    raise exception 'Insufficient permission' using errcode = '42501';
  end if;

  if not exists (select 1 from pg_catalog.pg_timezone_names where name = clean_time_zone) then
    raise exception 'Unknown time zone' using errcode = '22023';
  end if;

  select * into before_row from public.academy_settings where id for update;

  update public.academy_settings
  set support_email = nullif(lower(trim(coalesce(p_support_email, ''))), ''),
      whatsapp_e164 = nullif(regexp_replace(coalesce(p_whatsapp_e164, ''), '[[:space:]-]', '', 'g'), ''),
      default_time_zone = clean_time_zone,
      certificate_signatory_name = nullif(trim(coalesce(p_signatory_name, '')), ''),
      certificate_signatory_title = nullif(trim(coalesce(p_signatory_title, '')), ''),
      updated_by = (select auth.uid())
  where id;

  perform app_private.write_audit_event(
    'settings.updated', 'academy_settings', null,
    jsonb_build_object(
      'support_email', before_row.support_email,
      'whatsapp_e164', before_row.whatsapp_e164,
      'default_time_zone', before_row.default_time_zone,
      'certificate_signatory_name', before_row.certificate_signatory_name,
      'certificate_signatory_title', before_row.certificate_signatory_title
    ),
    (
      select jsonb_build_object(
        'support_email', s.support_email,
        'whatsapp_e164', s.whatsapp_e164,
        'default_time_zone', s.default_time_zone,
        'certificate_signatory_name', s.certificate_signatory_name,
        'certificate_signatory_title', s.certificate_signatory_title
      )
      from public.academy_settings s where s.id
    )
  );
end;
$$;

-- Points the certificate signature at an uploaded image, or clears it (null).
create or replace function public.admin_set_certificate_signature(p_object_path text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  previous_path text;
begin
  if not (
    app_private.current_user_is_academy_staff()
    and app_private.current_user_has_permission('settings.manage')
  ) then
    raise exception 'Insufficient permission' using errcode = '42501';
  end if;

  if p_object_path is not null and not exists (
    select 1 from storage.objects
    where bucket_id = 'academy-public' and name = p_object_path
  ) then
    raise exception 'Signature image not found' using errcode = 'P0002';
  end if;

  select certificate_signature_path into previous_path
  from public.academy_settings where id for update;

  update public.academy_settings
  set certificate_signature_path = p_object_path,
      updated_by = (select auth.uid())
  where id;

  perform app_private.write_audit_event(
    'settings.signature_changed', 'academy_settings', null,
    jsonb_build_object('certificate_signature_path', previous_path),
    jsonb_build_object('certificate_signature_path', p_object_path)
  );
end;
$$;

-- Public bucket for academy images shown on public pages, such as the
-- certificate signature. Only settings managers can write to it.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('academy-public', 'academy-public', true, 1048576, array['image/png', 'image/webp'])
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy academy_public_insert_settings_manager
on storage.objects for insert to authenticated
with check (
  bucket_id = 'academy-public'
  and (storage.foldername(name))[1] = 'signatures'
  and app_private.current_user_is_academy_staff()
  and app_private.current_user_has_permission('settings.manage')
);

create policy academy_public_delete_settings_manager
on storage.objects for delete to authenticated
using (
  bucket_id = 'academy-public'
  and (storage.foldername(name))[1] = 'signatures'
  and app_private.current_user_is_academy_staff()
  and app_private.current_user_has_permission('settings.manage')
);

-- ---------------------------------------------------------------------------
-- Certificates
-- ---------------------------------------------------------------------------

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_code text not null unique
    constraint certificates_code_format_check check (
      certificate_code ~ '^SQLC-[0-9]{4}-[2-9A-HJKMNP-Z]{8}$'
    ),
  kind text not null
    constraint certificates_kind_check check (kind in ('completion', 'achievement')),
  enrollment_id uuid not null references public.enrollments (id) on delete restrict,
  student_user_id uuid not null references public.student_profiles (user_id) on delete restrict,
  course_id uuid not null references public.courses (id) on delete restrict,
  -- Printed values are copied at issue time so later profile or course edits
  -- never change a certificate that was already handed to a family.
  recipient_name text not null,
  course_title text not null,
  achievement_title text,
  issued_on date not null,
  signatory_name text,
  signatory_title text,
  signature_path text,
  issued_by uuid references public.users (id) on delete set null,
  revoked_at timestamptz,
  revoked_by uuid references public.users (id) on delete set null,
  revocation_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint certificates_recipient_name_length_check check (char_length(recipient_name) between 1 and 160),
  constraint certificates_course_title_length_check check (char_length(course_title) between 1 and 200),
  constraint certificates_achievement_title_check check (
    (kind = 'achievement') = (achievement_title is not null)
    and (achievement_title is null or char_length(achievement_title) between 2 and 160)
  ),
  constraint certificates_revocation_check check (
    (revoked_at is null) = (revocation_reason is null)
    and (revocation_reason is null or char_length(revocation_reason) between 3 and 500)
  )
);

-- One valid completion certificate per enrollment.
create unique index certificates_one_completion_per_enrollment_idx
  on public.certificates (enrollment_id)
  where kind = 'completion' and revoked_at is null;
create index certificates_student_idx on public.certificates (student_user_id, issued_on desc);
create index certificates_issued_idx on public.certificates (issued_on desc, created_at desc);

create trigger certificates_set_updated_at
before update on public.certificates
for each row execute function app_private.set_updated_at();

alter table public.certificates enable row level security;
alter table public.certificates force row level security;

create policy certificates_select_owner_or_staff
on public.certificates for select to authenticated
using (
  student_user_id = (select auth.uid())
  or exists (
    select 1
    from public.parent_student_links psl
    where psl.parent_user_id = (select auth.uid())
      and psl.student_user_id = certificates.student_user_id
      and psl.status = 'active'
      and psl.deleted_at is null
  )
  or app_private.can_manage_student(student_user_id, 'courses.read')
  or app_private.can_manage_student(student_user_id, 'courses.manage')
);

revoke all on public.certificates from anon, authenticated;
grant select on public.certificates to authenticated;

-- SQLC-<year>-<8 characters>. The alphabet leaves out 0/O and 1/I/L.
-- Random bytes come from gen_random_uuid(), which is built into PostgreSQL.
create or replace function app_private.generate_certificate_code(issue_date date)
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  alphabet constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  random_bytes bytea;
  code text := '';
  position_index integer;
begin
  for position_index in 0..7 loop
    if position_index % 4 = 0 then
      random_bytes := pg_catalog.uuid_send(pg_catalog.gen_random_uuid());
    end if;
    code := code || substr(
      alphabet,
      (get_byte(random_bytes, position_index % 4) % char_length(alphabet)) + 1,
      1
    );
  end loop;

  return 'SQLC-' || to_char(issue_date, 'YYYY') || '-' || code;
end;
$$;

create or replace function public.admin_issue_certificate(
  p_enrollment_id uuid,
  p_kind text,
  p_achievement_title text default null,
  p_issued_on date default null,
  p_recipient_name text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  enrollment_row public.enrollments%rowtype;
  settings_row public.academy_settings%rowtype;
  issue_date date := coalesce(p_issued_on, current_date);
  clean_achievement text := nullif(trim(coalesce(p_achievement_title, '')), '');
  printed_name text;
  printed_course text;
  new_code text;
  new_certificate_id uuid;
  attempt integer := 0;
begin
  select * into enrollment_row
  from public.enrollments
  where id = p_enrollment_id and deleted_at is null
  for update;

  if not found then
    raise exception 'Enrollment not found' using errcode = 'P0002';
  end if;

  if not app_private.can_manage_student(enrollment_row.student_user_id, 'courses.manage') then
    raise exception 'Insufficient permission' using errcode = '42501';
  end if;

  if p_kind not in ('completion', 'achievement') then
    raise exception 'Invalid certificate type' using errcode = '22023';
  end if;

  if p_kind = 'completion' and enrollment_row.status <> 'completed' then
    raise exception 'Enrollment is not completed' using errcode = 'P0001';
  end if;

  if p_kind = 'achievement' and enrollment_row.status = 'withdrawn' then
    raise exception 'Enrollment was withdrawn' using errcode = 'P0001';
  end if;

  if p_kind = 'achievement' and clean_achievement is null then
    raise exception 'Achievement title is required' using errcode = '22023';
  end if;

  if issue_date > current_date then
    raise exception 'Issue date cannot be in the future' using errcode = '22023';
  end if;

  if p_kind = 'completion' and exists (
    select 1 from public.certificates
    where enrollment_id = p_enrollment_id and kind = 'completion' and revoked_at is null
  ) then
    raise exception 'Completion certificate already issued' using errcode = '23505';
  end if;

  select coalesce(nullif(trim(coalesce(p_recipient_name, '')), ''), nullif(trim(p.full_name), ''))
  into printed_name
  from public.profiles p
  where p.user_id = enrollment_row.student_user_id;

  printed_name := coalesce(printed_name, nullif(trim(coalesce(p_recipient_name, '')), ''));

  if printed_name is null then
    raise exception 'Student name is missing' using errcode = '22023';
  end if;

  select c.title into printed_course from public.courses c where c.id = enrollment_row.course_id;
  select * into settings_row from public.academy_settings where id;

  loop
    attempt := attempt + 1;
    new_code := app_private.generate_certificate_code(issue_date);
    begin
      insert into public.certificates (
        certificate_code, kind, enrollment_id, student_user_id, course_id,
        recipient_name, course_title, achievement_title, issued_on,
        signatory_name, signatory_title, signature_path, issued_by
      ) values (
        new_code, p_kind, enrollment_row.id, enrollment_row.student_user_id, enrollment_row.course_id,
        printed_name, printed_course,
        case when p_kind = 'achievement' then clean_achievement else null end,
        issue_date,
        settings_row.certificate_signatory_name,
        settings_row.certificate_signatory_title,
        settings_row.certificate_signature_path,
        (select auth.uid())
      )
      returning id into new_certificate_id;
      exit;
    exception when unique_violation then
      -- A code collision is astronomically unlikely; anything else is re-raised.
      if attempt >= 5 or exists (
        select 1 from public.certificates
        where enrollment_id = p_enrollment_id and kind = 'completion' and revoked_at is null
      ) then
        raise;
      end if;
    end;
  end loop;

  perform app_private.write_audit_event(
    'certificate.issued', 'certificates', new_certificate_id, null,
    jsonb_build_object(
      'certificate_code', new_code,
      'kind', p_kind,
      'enrollment_id', enrollment_row.id,
      'issued_on', issue_date
    )
  );

  return new_code;
end;
$$;

create or replace function public.admin_revoke_certificate(
  p_certificate_id uuid,
  p_reason text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  certificate_row public.certificates%rowtype;
  clean_reason text := nullif(trim(coalesce(p_reason, '')), '');
begin
  select * into certificate_row
  from public.certificates
  where id = p_certificate_id
  for update;

  if not found then
    raise exception 'Certificate not found' using errcode = 'P0002';
  end if;

  if not app_private.can_manage_student(certificate_row.student_user_id, 'courses.manage') then
    raise exception 'Insufficient permission' using errcode = '42501';
  end if;

  if certificate_row.revoked_at is not null then
    raise exception 'Certificate is already revoked' using errcode = 'P0001';
  end if;

  if clean_reason is null or char_length(clean_reason) < 3 then
    raise exception 'A revocation reason is required' using errcode = '22023';
  end if;

  update public.certificates
  set revoked_at = now(),
      revoked_by = (select auth.uid()),
      revocation_reason = left(clean_reason, 500)
  where id = p_certificate_id;

  perform app_private.write_audit_event(
    'certificate.revoked', 'certificates', p_certificate_id,
    jsonb_build_object('revoked_at', null),
    jsonb_build_object('certificate_code', certificate_row.certificate_code, 'reason', left(clean_reason, 500))
  );
end;
$$;

create or replace function public.admin_list_certificates()
returns table (
  id uuid,
  certificate_code text,
  kind text,
  enrollment_id uuid,
  student_user_id uuid,
  recipient_name text,
  course_title text,
  achievement_title text,
  issued_on date,
  revoked_at timestamptz,
  revocation_reason text,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not app_private.current_user_is_academy_staff() then
    raise exception 'Insufficient permission' using errcode = '42501';
  end if;

  return query
  select
    c.id, c.certificate_code, c.kind, c.enrollment_id, c.student_user_id,
    c.recipient_name, c.course_title, c.achievement_title, c.issued_on,
    c.revoked_at, c.revocation_reason, c.created_at
  from public.certificates c
  where app_private.can_manage_student(c.student_user_id, 'courses.read')
     or app_private.can_manage_student(c.student_user_id, 'courses.manage')
  order by c.issued_on desc, c.created_at desc
  limit 1000;
end;
$$;

-- Public verification by exact certificate code (the QR code links here).
-- Returns only what is printed on the certificate, plus whether it was revoked.
create or replace function public.verify_certificate(p_code text)
returns table (
  certificate_code text,
  kind text,
  recipient_name text,
  course_title text,
  achievement_title text,
  issued_on date,
  is_revoked boolean,
  revoked_on date,
  signatory_name text,
  signatory_title text,
  signature_path text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    c.certificate_code,
    c.kind,
    c.recipient_name,
    c.course_title,
    c.achievement_title,
    c.issued_on,
    c.revoked_at is not null,
    (c.revoked_at at time zone 'UTC')::date,
    c.signatory_name,
    c.signatory_title,
    c.signature_path
  from public.certificates c
  where char_length(coalesce(p_code, '')) <= 32
    and c.certificate_code = upper(trim(p_code));
$$;

revoke all on function app_private.generate_certificate_code(date) from public;
revoke all on function public.admin_update_academy_settings(text, text, text, text, text) from public;
revoke all on function public.admin_set_certificate_signature(text) from public;
revoke all on function public.admin_issue_certificate(uuid, text, text, date, text) from public;
revoke all on function public.admin_revoke_certificate(uuid, text) from public;
revoke all on function public.admin_list_certificates() from public;
revoke all on function public.verify_certificate(text) from public;

grant execute on function public.admin_update_academy_settings(text, text, text, text, text) to authenticated;
grant execute on function public.admin_set_certificate_signature(text) to authenticated;
grant execute on function public.admin_issue_certificate(uuid, text, text, date, text) to authenticated;
grant execute on function public.admin_revoke_certificate(uuid, text) to authenticated;
grant execute on function public.admin_list_certificates() to authenticated;
grant execute on function public.verify_certificate(text) to anon, authenticated;

commit;
