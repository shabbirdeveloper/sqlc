begin;

-- ---------------------------------------------------------------------------
-- Academic administration helpers
-- ---------------------------------------------------------------------------

-- True for anyone who may open the Super Admin or staff operations portals.
-- Students, parents and teachers hold some operational permissions
-- (for example scheduling.read) for their own records; this helper keeps
-- those permissions from opening the academy-wide admin workflows.
create or replace function app_private.current_user_is_academy_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    app_private.current_user_has_permission('portal.admin.view')
    or app_private.current_user_has_permission('portal.staff.view');
$$;

-- Staff may act on a student when they hold the permission and share a
-- branch with the student. Super admins (system.full_access) act everywhere.
create or replace function app_private.can_manage_student(
  target_student_user_id uuid,
  permission_key text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    app_private.current_user_has_permission('system.full_access')
    or (
      app_private.current_user_is_academy_staff()
      and app_private.current_user_has_permission(permission_key)
      and app_private.current_user_shares_branch(target_student_user_id)
    );
$$;

-- ---------------------------------------------------------------------------
-- Enrollments: a student taking one course, optionally with an assigned teacher
-- ---------------------------------------------------------------------------

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_user_id uuid not null references public.student_profiles (user_id) on delete restrict,
  course_id uuid not null references public.courses (id) on delete restrict,
  teacher_user_id uuid references public.teacher_profiles (user_id) on delete restrict,
  status text not null default 'active'
    constraint enrollments_status_check check (
      status in ('active', 'paused', 'completed', 'withdrawn')
    ),
  started_on date not null default current_date,
  completed_on date,
  notes text,
  created_by uuid references public.users (id) on delete set null,
  updated_by uuid references public.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint enrollments_completion_date_check check (
    (status = 'completed') = (completed_on is not null)
  ),
  constraint enrollments_date_order_check check (
    completed_on is null or completed_on >= started_on
  ),
  constraint enrollments_notes_length_check check (
    notes is null or char_length(notes) <= 1000
  )
);

-- One open (active or paused) enrollment per student and course.
create unique index enrollments_open_student_course_idx
  on public.enrollments (student_user_id, course_id)
  where status in ('active', 'paused') and deleted_at is null;
create index enrollments_student_idx on public.enrollments (student_user_id) where deleted_at is null;
create index enrollments_teacher_idx on public.enrollments (teacher_user_id) where deleted_at is null;
create index enrollments_course_idx on public.enrollments (course_id) where deleted_at is null;
create index enrollments_status_idx on public.enrollments (status, updated_at desc) where deleted_at is null;

create trigger enrollments_set_updated_at
before update on public.enrollments
for each row execute function app_private.set_updated_at();

alter table public.enrollments enable row level security;
alter table public.enrollments force row level security;

create policy enrollments_select_participant_or_staff
on public.enrollments for select to authenticated
using (
  student_user_id = (select auth.uid())
  or teacher_user_id = (select auth.uid())
  or exists (
    select 1
    from public.parent_student_links psl
    where psl.parent_user_id = (select auth.uid())
      and psl.student_user_id = enrollments.student_user_id
      and psl.status = 'active'
      and psl.deleted_at is null
  )
  or app_private.can_manage_student(student_user_id, 'courses.read')
  or app_private.can_manage_student(student_user_id, 'courses.manage')
  or app_private.can_manage_student(student_user_id, 'admissions.manage')
);

-- Reads only. Every write goes through the audited functions below.
revoke all on public.enrollments from anon, authenticated;
grant select on public.enrollments to authenticated;

-- ---------------------------------------------------------------------------
-- Admin read models
-- ---------------------------------------------------------------------------

create or replace function public.admin_list_students()
returns table (
  user_id uuid,
  full_name text,
  email text,
  student_number text,
  enrollment_status text,
  open_enrollments bigint,
  completed_enrollments bigint,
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
    sp.user_id,
    p.full_name,
    u.email,
    sp.student_number,
    sp.enrollment_status,
    count(e.id) filter (where e.status in ('active', 'paused')),
    count(e.id) filter (where e.status = 'completed'),
    sp.created_at
  from public.student_profiles sp
  join public.users u on u.id = sp.user_id and u.deleted_at is null
  left join public.profiles p on p.user_id = sp.user_id and p.deleted_at is null
  left join public.enrollments e on e.student_user_id = sp.user_id and e.deleted_at is null
  where sp.deleted_at is null
    and (
      app_private.can_manage_student(sp.user_id, 'users.read')
      or app_private.can_manage_student(sp.user_id, 'courses.manage')
      or app_private.can_manage_student(sp.user_id, 'admissions.manage')
    )
  group by sp.user_id, p.full_name, u.email, sp.student_number, sp.enrollment_status, sp.created_at
  order by sp.created_at desc
  limit 500;
end;
$$;

create or replace function public.admin_list_enrollments()
returns table (
  id uuid,
  student_user_id uuid,
  student_name text,
  student_number text,
  course_id uuid,
  course_title text,
  teacher_user_id uuid,
  teacher_name text,
  status text,
  started_on date,
  completed_on date,
  notes text,
  updated_at timestamptz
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
    e.id,
    e.student_user_id,
    sp_profile.full_name,
    sp.student_number,
    e.course_id,
    c.title,
    e.teacher_user_id,
    tp_profile.full_name,
    e.status,
    e.started_on,
    e.completed_on,
    e.notes,
    e.updated_at
  from public.enrollments e
  join public.student_profiles sp on sp.user_id = e.student_user_id
  join public.courses c on c.id = e.course_id
  left join public.profiles sp_profile on sp_profile.user_id = e.student_user_id
  left join public.profiles tp_profile on tp_profile.user_id = e.teacher_user_id
  where e.deleted_at is null
    and (
      app_private.can_manage_student(e.student_user_id, 'courses.read')
      or app_private.can_manage_student(e.student_user_id, 'courses.manage')
      or app_private.can_manage_student(e.student_user_id, 'admissions.manage')
    )
  order by
    case e.status when 'active' then 0 when 'paused' then 1 when 'completed' then 2 else 3 end,
    e.updated_at desc
  limit 1000;
end;
$$;

-- Approved teachers who can be assigned to enrollments and classes.
create or replace function public.admin_list_assignable_teachers()
returns table (user_id uuid, full_name text, teacher_number text)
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
  select tp.user_id, p.full_name, tp.teacher_number
  from public.teacher_profiles tp
  left join public.profiles p on p.user_id = tp.user_id
  where tp.deleted_at is null
    and tp.verification_status = 'approved'
  order by p.full_name nulls last;
end;
$$;

-- Every non-archived course, published or draft, for enrollment forms.
create or replace function public.admin_list_course_options()
returns table (id uuid, title text, is_published boolean)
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
  select c.id, c.title, c.is_published
  from public.courses c
  where c.deleted_at is null
  order by c.title;
end;
$$;

-- ---------------------------------------------------------------------------
-- Audited enrollment workflows
-- ---------------------------------------------------------------------------

create or replace function public.admin_enroll_student(
  p_student_user_id uuid,
  p_course_id uuid,
  p_teacher_user_id uuid default null,
  p_started_on date default null,
  p_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  created_enrollment_id uuid;
  clean_notes text := nullif(trim(coalesce(p_notes, '')), '');
begin
  if not (
    app_private.can_manage_student(p_student_user_id, 'courses.manage')
    or app_private.can_manage_student(p_student_user_id, 'admissions.manage')
  ) then
    raise exception 'Insufficient permission' using errcode = '42501';
  end if;

  if not exists (
    select 1 from public.student_profiles
    where user_id = p_student_user_id and deleted_at is null
  ) then
    raise exception 'Student not found' using errcode = 'P0002';
  end if;

  if not exists (
    select 1 from public.courses where id = p_course_id and deleted_at is null
  ) then
    raise exception 'Course not found' using errcode = 'P0002';
  end if;

  if p_teacher_user_id is not null and not exists (
    select 1 from public.teacher_profiles
    where user_id = p_teacher_user_id
      and verification_status = 'approved'
      and deleted_at is null
  ) then
    raise exception 'Teacher is not approved' using errcode = 'P0001';
  end if;

  if coalesce(p_started_on, current_date) > current_date + 365 then
    raise exception 'Start date is too far ahead' using errcode = '22023';
  end if;

  insert into public.enrollments (
    student_user_id, course_id, teacher_user_id, status, started_on, notes, created_by, updated_by
  ) values (
    p_student_user_id, p_course_id, p_teacher_user_id, 'active',
    coalesce(p_started_on, current_date), clean_notes, (select auth.uid()), (select auth.uid())
  )
  returning id into created_enrollment_id;

  update public.student_profiles
  set enrollment_status = 'active'
  where user_id = p_student_user_id
    and enrollment_status in ('prospective', 'trial', 'inactive', 'completed');

  perform app_private.write_audit_event(
    'enrollment.created', 'enrollments', created_enrollment_id, null,
    jsonb_build_object(
      'student_user_id', p_student_user_id,
      'course_id', p_course_id,
      'teacher_user_id', p_teacher_user_id
    )
  );

  return created_enrollment_id;
end;
$$;

create or replace function public.admin_update_enrollment(
  p_enrollment_id uuid,
  p_status text,
  p_teacher_user_id uuid default null,
  p_completed_on date default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_row public.enrollments%rowtype;
  next_completed_on date;
begin
  select * into current_row
  from public.enrollments
  where id = p_enrollment_id and deleted_at is null
  for update;

  if not found then
    raise exception 'Enrollment not found' using errcode = 'P0002';
  end if;

  if not (
    app_private.can_manage_student(current_row.student_user_id, 'courses.manage')
    or app_private.can_manage_student(current_row.student_user_id, 'admissions.manage')
  ) then
    raise exception 'Insufficient permission' using errcode = '42501';
  end if;

  if p_status not in ('active', 'paused', 'completed', 'withdrawn') then
    raise exception 'Invalid enrollment status' using errcode = '22023';
  end if;

  if p_teacher_user_id is not null and not exists (
    select 1 from public.teacher_profiles
    where user_id = p_teacher_user_id
      and verification_status = 'approved'
      and deleted_at is null
  ) then
    raise exception 'Teacher is not approved' using errcode = 'P0001';
  end if;

  next_completed_on := case
    when p_status = 'completed'
      then coalesce(p_completed_on, current_row.completed_on, current_date)
    else null
  end;

  if next_completed_on is not null and next_completed_on > current_date then
    raise exception 'Completion date cannot be in the future' using errcode = '22023';
  end if;

  update public.enrollments
  set status = p_status,
      teacher_user_id = p_teacher_user_id,
      completed_on = next_completed_on,
      updated_by = (select auth.uid())
  where id = p_enrollment_id;

  perform app_private.write_audit_event(
    'enrollment.updated', 'enrollments', p_enrollment_id,
    jsonb_build_object(
      'status', current_row.status,
      'teacher_user_id', current_row.teacher_user_id,
      'completed_on', current_row.completed_on
    ),
    jsonb_build_object(
      'status', p_status,
      'teacher_user_id', p_teacher_user_id,
      'completed_on', next_completed_on
    )
  );

  return p_enrollment_id;
end;
$$;

revoke all on function app_private.current_user_is_academy_staff() from public;
revoke all on function app_private.can_manage_student(uuid, text) from public;
grant execute on function app_private.current_user_is_academy_staff() to authenticated;
grant execute on function app_private.can_manage_student(uuid, text) to authenticated;

revoke all on function public.admin_list_students() from public;
revoke all on function public.admin_list_enrollments() from public;
revoke all on function public.admin_list_assignable_teachers() from public;
revoke all on function public.admin_list_course_options() from public;
revoke all on function public.admin_enroll_student(uuid, uuid, uuid, date, text) from public;
revoke all on function public.admin_update_enrollment(uuid, text, uuid, date) from public;

grant execute on function public.admin_list_students() to authenticated;
grant execute on function public.admin_list_enrollments() to authenticated;
grant execute on function public.admin_list_assignable_teachers() to authenticated;
grant execute on function public.admin_list_course_options() to authenticated;
grant execute on function public.admin_enroll_student(uuid, uuid, uuid, date, text) to authenticated;
grant execute on function public.admin_update_enrollment(uuid, text, uuid, date) to authenticated;

commit;
