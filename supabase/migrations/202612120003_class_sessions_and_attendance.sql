begin;

-- btree_gist lets one exclusion constraint compare a uuid (=) and a time range (&&).
create extension if not exists btree_gist with schema extensions;

-- ---------------------------------------------------------------------------
-- Class sessions: one live online lesson for one enrollment
-- ---------------------------------------------------------------------------

create table public.class_sessions (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.enrollments (id) on delete restrict,
  student_user_id uuid not null references public.student_profiles (user_id) on delete restrict,
  teacher_user_id uuid not null references public.teacher_profiles (user_id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'scheduled'
    constraint class_sessions_status_check check (status in ('scheduled', 'completed', 'cancelled')),
  -- Private join link: visible only to the student, linked parents, the
  -- teacher and scheduling staff (see the select policy below).
  meeting_url text,
  notes text,
  cancellation_reason text,
  cancelled_at timestamptz,
  cancelled_by uuid references public.users (id) on delete set null,
  created_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint class_sessions_time_order_check check (
    ends_at > starts_at and ends_at - starts_at <= interval '4 hours'
  ),
  constraint class_sessions_meeting_url_check check (
    meeting_url is null
    or (meeting_url ~ '^https://[^[:space:]]+$' and char_length(meeting_url) <= 500)
  ),
  constraint class_sessions_notes_length_check check (notes is null or char_length(notes) <= 1000),
  constraint class_sessions_cancellation_check check (
    (status = 'cancelled') = (cancelled_at is not null)
    and (cancellation_reason is null or char_length(cancellation_reason) <= 500)
  ),
  -- A teacher or a student can never be booked into two classes at once.
  constraint class_sessions_teacher_no_overlap exclude using gist (
    teacher_user_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status <> 'cancelled' and deleted_at is null),
  constraint class_sessions_student_no_overlap exclude using gist (
    student_user_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status <> 'cancelled' and deleted_at is null)
);

create index class_sessions_starts_idx on public.class_sessions (starts_at) where deleted_at is null;
create index class_sessions_enrollment_idx on public.class_sessions (enrollment_id, starts_at) where deleted_at is null;
create index class_sessions_teacher_idx on public.class_sessions (teacher_user_id, starts_at) where deleted_at is null;
create index class_sessions_student_idx on public.class_sessions (student_user_id, starts_at) where deleted_at is null;

create trigger class_sessions_set_updated_at
before update on public.class_sessions
for each row execute function app_private.set_updated_at();

-- ---------------------------------------------------------------------------
-- Attendance: at most one record per class session
-- ---------------------------------------------------------------------------

create table public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  class_session_id uuid not null unique references public.class_sessions (id) on delete restrict,
  status text not null
    constraint attendance_records_status_check check (status in ('present', 'late', 'absent', 'excused')),
  note text,
  recorded_by uuid references public.users (id) on delete set null,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint attendance_records_note_length_check check (note is null or char_length(note) <= 500)
);

create trigger attendance_records_set_updated_at
before update on public.attendance_records
for each row execute function app_private.set_updated_at();

alter table public.class_sessions enable row level security;
alter table public.class_sessions force row level security;
alter table public.attendance_records enable row level security;
alter table public.attendance_records force row level security;

create policy class_sessions_select_participant_or_staff
on public.class_sessions for select to authenticated
using (
  deleted_at is null
  and (
    student_user_id = (select auth.uid())
    or teacher_user_id = (select auth.uid())
    or exists (
      select 1
      from public.parent_student_links psl
      where psl.parent_user_id = (select auth.uid())
        and psl.student_user_id = class_sessions.student_user_id
        and psl.status = 'active'
        and psl.deleted_at is null
    )
    or app_private.can_manage_student(student_user_id, 'scheduling.read')
  )
);

create policy attendance_records_select_participant_or_staff
on public.attendance_records for select to authenticated
using (
  exists (
    select 1
    from public.class_sessions cs
    where cs.id = attendance_records.class_session_id
      and cs.deleted_at is null
      and (
        cs.student_user_id = (select auth.uid())
        or cs.teacher_user_id = (select auth.uid())
        or exists (
          select 1
          from public.parent_student_links psl
          where psl.parent_user_id = (select auth.uid())
            and psl.student_user_id = cs.student_user_id
            and psl.status = 'active'
            and psl.deleted_at is null
        )
        or app_private.can_manage_student(cs.student_user_id, 'attendance.read')
      )
  )
);

revoke all on public.class_sessions, public.attendance_records from anon, authenticated;
grant select on public.class_sessions, public.attendance_records to authenticated;

-- ---------------------------------------------------------------------------
-- Audited scheduling and attendance workflows
-- ---------------------------------------------------------------------------

create or replace function public.admin_schedule_class(
  p_enrollment_id uuid,
  p_starts_at timestamptz,
  p_duration_minutes integer,
  p_meeting_url text default null,
  p_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  enrollment_row public.enrollments%rowtype;
  created_session_id uuid;
begin
  select * into enrollment_row
  from public.enrollments
  where id = p_enrollment_id and deleted_at is null;

  if not found then
    raise exception 'Enrollment not found' using errcode = 'P0002';
  end if;

  if not app_private.can_manage_student(enrollment_row.student_user_id, 'scheduling.manage') then
    raise exception 'Insufficient permission' using errcode = '42501';
  end if;

  if enrollment_row.status <> 'active' then
    raise exception 'Enrollment is not active' using errcode = 'P0001';
  end if;

  if enrollment_row.teacher_user_id is null then
    raise exception 'Assign a teacher first' using errcode = 'P0001';
  end if;

  if p_duration_minutes is null or p_duration_minutes not between 15 and 240 then
    raise exception 'Class length must be between 15 and 240 minutes' using errcode = '22023';
  end if;

  if p_starts_at is null
    or p_starts_at < now() - interval '30 days'
    or p_starts_at > now() + interval '365 days' then
    raise exception 'Class time is out of range' using errcode = '22023';
  end if;

  -- Overlaps raise exclusion_violation (23P01) from the table constraints.
  insert into public.class_sessions (
    enrollment_id, student_user_id, teacher_user_id, starts_at, ends_at,
    meeting_url, notes, created_by
  ) values (
    enrollment_row.id, enrollment_row.student_user_id, enrollment_row.teacher_user_id,
    p_starts_at, p_starts_at + make_interval(mins => p_duration_minutes),
    nullif(trim(coalesce(p_meeting_url, '')), ''),
    nullif(trim(coalesce(p_notes, '')), ''),
    (select auth.uid())
  )
  returning id into created_session_id;

  -- The meeting link is private, so it is not copied into the audit log.
  perform app_private.write_audit_event(
    'class.scheduled', 'class_sessions', created_session_id, null,
    jsonb_build_object(
      'enrollment_id', enrollment_row.id,
      'teacher_user_id', enrollment_row.teacher_user_id,
      'starts_at', p_starts_at,
      'duration_minutes', p_duration_minutes
    )
  );

  return created_session_id;
end;
$$;

create or replace function public.admin_cancel_class(
  p_session_id uuid,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  session_row public.class_sessions%rowtype;
begin
  select * into session_row
  from public.class_sessions
  where id = p_session_id and deleted_at is null
  for update;

  if not found then
    raise exception 'Class not found' using errcode = 'P0002';
  end if;

  if not app_private.can_manage_student(session_row.student_user_id, 'scheduling.manage') then
    raise exception 'Insufficient permission' using errcode = '42501';
  end if;

  if session_row.status <> 'scheduled' then
    raise exception 'Only scheduled classes can be cancelled' using errcode = 'P0001';
  end if;

  update public.class_sessions
  set status = 'cancelled',
      cancelled_at = now(),
      cancelled_by = (select auth.uid()),
      cancellation_reason = left(nullif(trim(coalesce(p_reason, '')), ''), 500)
  where id = p_session_id;

  perform app_private.write_audit_event(
    'class.cancelled', 'class_sessions', p_session_id,
    jsonb_build_object('status', session_row.status),
    jsonb_build_object('status', 'cancelled')
  );
end;
$$;

-- The class's own teacher, or attendance staff, records attendance.
create or replace function public.record_class_attendance(
  p_session_id uuid,
  p_status text,
  p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  session_row public.class_sessions%rowtype;
  previous_status text;
  saved_record_id uuid;
begin
  select * into session_row
  from public.class_sessions
  where id = p_session_id and deleted_at is null
  for update;

  if not found then
    raise exception 'Class not found' using errcode = 'P0002';
  end if;

  if not (
    session_row.teacher_user_id = (select auth.uid())
    or app_private.can_manage_student(session_row.student_user_id, 'attendance.manage')
  ) then
    raise exception 'Insufficient permission' using errcode = '42501';
  end if;

  if session_row.status = 'cancelled' then
    raise exception 'Class was cancelled' using errcode = 'P0001';
  end if;

  if session_row.starts_at > now() + interval '15 minutes' then
    raise exception 'Class has not started yet' using errcode = 'P0001';
  end if;

  if p_status not in ('present', 'late', 'absent', 'excused') then
    raise exception 'Invalid attendance status' using errcode = '22023';
  end if;

  select status into previous_status
  from public.attendance_records
  where class_session_id = p_session_id;

  insert into public.attendance_records (class_session_id, status, note, recorded_by, recorded_at)
  values (
    p_session_id, p_status, left(nullif(trim(coalesce(p_note, '')), ''), 500),
    (select auth.uid()), now()
  )
  on conflict (class_session_id) do update
  set status = excluded.status,
      note = excluded.note,
      recorded_by = excluded.recorded_by,
      recorded_at = excluded.recorded_at
  returning id into saved_record_id;

  update public.class_sessions
  set status = 'completed'
  where id = p_session_id and status = 'scheduled';

  perform app_private.write_audit_event(
    'attendance.recorded', 'attendance_records', saved_record_id,
    case when previous_status is null then null else jsonb_build_object('status', previous_status) end,
    jsonb_build_object('class_session_id', p_session_id, 'status', p_status)
  );

  return saved_record_id;
end;
$$;

create or replace function public.admin_list_class_sessions(
  p_from timestamptz,
  p_to timestamptz
)
returns table (
  id uuid,
  enrollment_id uuid,
  starts_at timestamptz,
  ends_at timestamptz,
  status text,
  meeting_url text,
  notes text,
  cancellation_reason text,
  student_user_id uuid,
  student_name text,
  teacher_user_id uuid,
  teacher_name text,
  course_title text,
  attendance_status text,
  attendance_note text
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

  if p_from is null or p_to is null or p_to <= p_from or p_to - p_from > interval '93 days' then
    raise exception 'Choose a date range of up to 93 days' using errcode = '22023';
  end if;

  return query
  select
    cs.id,
    cs.enrollment_id,
    cs.starts_at,
    cs.ends_at,
    cs.status,
    cs.meeting_url,
    cs.notes,
    cs.cancellation_reason,
    cs.student_user_id,
    student_profile.full_name,
    cs.teacher_user_id,
    teacher_profile.full_name,
    c.title,
    ar.status,
    ar.note
  from public.class_sessions cs
  join public.enrollments e on e.id = cs.enrollment_id
  join public.courses c on c.id = e.course_id
  left join public.profiles student_profile on student_profile.user_id = cs.student_user_id
  left join public.profiles teacher_profile on teacher_profile.user_id = cs.teacher_user_id
  left join public.attendance_records ar on ar.class_session_id = cs.id
  where cs.deleted_at is null
    and cs.starts_at >= p_from
    and cs.starts_at < p_to
    and app_private.can_manage_student(cs.student_user_id, 'scheduling.read')
  order by cs.starts_at
  limit 2000;
end;
$$;

revoke all on function public.admin_schedule_class(uuid, timestamptz, integer, text, text) from public;
revoke all on function public.admin_cancel_class(uuid, text) from public;
revoke all on function public.record_class_attendance(uuid, text, text) from public;
revoke all on function public.admin_list_class_sessions(timestamptz, timestamptz) from public;

grant execute on function public.admin_schedule_class(uuid, timestamptz, integer, text, text) to authenticated;
grant execute on function public.admin_cancel_class(uuid, text) to authenticated;
grant execute on function public.record_class_attendance(uuid, text, text) to authenticated;
grant execute on function public.admin_list_class_sessions(timestamptz, timestamptz) to authenticated;

commit;
