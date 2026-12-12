begin;

-- Read-only audit trail for the admin Security page. Returns who did what and
-- when; the before/after snapshots stay in the database because they can hold
-- personal details.
create or replace function public.admin_list_audit_logs(
  p_limit integer default 100,
  p_before timestamptz default null,
  p_action_prefix text default null
)
returns table (
  id uuid,
  created_at timestamptz,
  action text,
  target_table text,
  target_id uuid,
  actor_user_id uuid,
  actor_name text,
  actor_email text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  clean_prefix text := nullif(lower(trim(coalesce(p_action_prefix, ''))), '');
begin
  if not (
    app_private.current_user_is_academy_staff()
    and app_private.current_user_has_permission('audit.read')
  ) then
    raise exception 'Insufficient permission' using errcode = '42501';
  end if;

  if clean_prefix is not null and clean_prefix !~ '^[a-z][a-z0-9_]*$' then
    raise exception 'Invalid action filter' using errcode = '22023';
  end if;

  return query
  select
    al.id,
    al.created_at,
    al.action,
    al.target_table,
    al.target_id,
    al.actor_user_id,
    actor_profile.full_name,
    actor_user.email
  from public.audit_logs al
  left join public.users actor_user on actor_user.id = al.actor_user_id
  left join public.profiles actor_profile on actor_profile.user_id = al.actor_user_id
  where (p_before is null or al.created_at < p_before)
    and (clean_prefix is null or al.action like clean_prefix || '.%')
  order by al.created_at desc
  limit least(greatest(coalesce(p_limit, 100), 1), 200);
end;
$$;

-- Counts for the admin dashboard, limited to the records the caller may see.
create or replace function public.admin_operations_summary()
returns table (
  open_enrollments bigint,
  completed_enrollments bigint,
  valid_certificates bigint,
  classes_next_7_days bigint,
  attendance_pending bigint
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
    (select count(*) from public.enrollments e
      where e.deleted_at is null and e.status in ('active', 'paused')
        and app_private.can_manage_student(e.student_user_id, 'courses.read')),
    (select count(*) from public.enrollments e
      where e.deleted_at is null and e.status = 'completed'
        and app_private.can_manage_student(e.student_user_id, 'courses.read')),
    (select count(*) from public.certificates c
      where c.revoked_at is null
        and app_private.can_manage_student(c.student_user_id, 'courses.read')),
    (select count(*) from public.class_sessions cs
      where cs.deleted_at is null and cs.status = 'scheduled'
        and cs.starts_at >= now() and cs.starts_at < now() + interval '7 days'
        and app_private.can_manage_student(cs.student_user_id, 'scheduling.read')),
    (select count(*) from public.class_sessions cs
      where cs.deleted_at is null and cs.status = 'scheduled'
        and cs.ends_at < now()
        and not exists (select 1 from public.attendance_records ar where ar.class_session_id = cs.id)
        and app_private.can_manage_student(cs.student_user_id, 'attendance.read'));
end;
$$;

revoke all on function public.admin_list_audit_logs(integer, timestamptz, text) from public;
revoke all on function public.admin_operations_summary() from public;
grant execute on function public.admin_list_audit_logs(integer, timestamptz, text) to authenticated;
grant execute on function public.admin_operations_summary() to authenticated;

commit;
