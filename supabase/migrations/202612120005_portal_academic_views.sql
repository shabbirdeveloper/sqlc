begin;

-- ---------------------------------------------------------------------------
-- Read models for the student, parent and teacher portals.
--
-- Each function returns only records the caller takes part in:
--   student  -> their own enrollments, classes and certificates
--   parent   -> those of children linked to them with an active link
--   teacher  -> enrollments and classes they teach (no certificates)
-- Names come from a join inside the function, so a student can see their
-- teacher's name without being granted read access to teacher profiles.
-- ---------------------------------------------------------------------------

-- Students the caller may follow as a parent (active links only).
create or replace function app_private.current_user_linked_student_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select psl.student_user_id
  from public.parent_student_links psl
  where psl.parent_user_id = (select auth.uid())
    and psl.status = 'active'
    and psl.deleted_at is null;
$$;

create or replace function public.my_enrollments()
returns table (
  id uuid,
  viewer_role text,
  student_user_id uuid,
  student_name text,
  course_title text,
  course_slug text,
  teacher_name text,
  status text,
  started_on date,
  completed_on date
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  viewer uuid := (select auth.uid());
begin
  if viewer is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;

  return query
  select
    e.id,
    case
      when e.student_user_id = viewer then 'student'
      when e.teacher_user_id = viewer then 'teacher'
      else 'parent'
    end,
    e.student_user_id,
    student_profile.full_name,
    c.title,
    c.slug,
    teacher_profile.full_name,
    e.status,
    e.started_on,
    e.completed_on
  from public.enrollments e
  join public.courses c on c.id = e.course_id
  left join public.profiles student_profile on student_profile.user_id = e.student_user_id
  left join public.profiles teacher_profile on teacher_profile.user_id = e.teacher_user_id
  where e.deleted_at is null
    and (
      e.student_user_id = viewer
      or e.teacher_user_id = viewer
      or e.student_user_id in (select app_private.current_user_linked_student_ids())
    )
  order by
    case e.status when 'active' then 0 when 'paused' then 1 when 'completed' then 2 else 3 end,
    e.started_on desc
  limit 500;
end;
$$;

create or replace function public.my_class_sessions(
  p_from timestamptz,
  p_to timestamptz
)
returns table (
  id uuid,
  viewer_role text,
  starts_at timestamptz,
  ends_at timestamptz,
  status text,
  meeting_url text,
  course_title text,
  student_user_id uuid,
  student_name text,
  teacher_name text,
  attendance_status text,
  attendance_note text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  viewer uuid := (select auth.uid());
begin
  if viewer is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;

  if p_from is null or p_to is null or p_to <= p_from or p_to - p_from > interval '93 days' then
    raise exception 'Choose a date range of up to 93 days' using errcode = '22023';
  end if;

  return query
  select
    cs.id,
    case
      when cs.teacher_user_id = viewer then 'teacher'
      when cs.student_user_id = viewer then 'student'
      else 'parent'
    end,
    cs.starts_at,
    cs.ends_at,
    cs.status,
    -- The join link is only useful (and only shown) for classes still to come.
    case when cs.status = 'scheduled' then cs.meeting_url else null end,
    c.title,
    cs.student_user_id,
    student_profile.full_name,
    teacher_profile.full_name,
    ar.status,
    -- Attendance notes are for the teacher and staff, not families.
    case when cs.teacher_user_id = viewer then ar.note else null end
  from public.class_sessions cs
  join public.enrollments e on e.id = cs.enrollment_id
  join public.courses c on c.id = e.course_id
  left join public.profiles student_profile on student_profile.user_id = cs.student_user_id
  left join public.profiles teacher_profile on teacher_profile.user_id = cs.teacher_user_id
  left join public.attendance_records ar on ar.class_session_id = cs.id
  where cs.deleted_at is null
    and cs.starts_at >= p_from
    and cs.starts_at < p_to
    and (
      cs.student_user_id = viewer
      or cs.teacher_user_id = viewer
      or cs.student_user_id in (select app_private.current_user_linked_student_ids())
    )
  order by cs.starts_at
  limit 1000;
end;
$$;

create or replace function public.my_certificates()
returns table (
  certificate_code text,
  viewer_role text,
  student_user_id uuid,
  kind text,
  recipient_name text,
  course_title text,
  achievement_title text,
  issued_on date,
  is_revoked boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  viewer uuid := (select auth.uid());
begin
  if viewer is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;

  return query
  select
    c.certificate_code,
    case when c.student_user_id = viewer then 'student' else 'parent' end,
    c.student_user_id,
    c.kind,
    c.recipient_name,
    c.course_title,
    c.achievement_title,
    c.issued_on,
    c.revoked_at is not null
  from public.certificates c
  where c.student_user_id = viewer
     or c.student_user_id in (select app_private.current_user_linked_student_ids())
  order by c.issued_on desc, c.created_at desc
  limit 500;
end;
$$;

revoke all on function app_private.current_user_linked_student_ids() from public;
revoke all on function public.my_enrollments() from public;
revoke all on function public.my_class_sessions(timestamptz, timestamptz) from public;
revoke all on function public.my_certificates() from public;

grant execute on function app_private.current_user_linked_student_ids() to authenticated;
grant execute on function public.my_enrollments() to authenticated;
grant execute on function public.my_class_sessions(timestamptz, timestamptz) to authenticated;
grant execute on function public.my_certificates() to authenticated;

commit;
