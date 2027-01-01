-- Teacher and staff directory profiles, managed from the admin portal.
-- These are public-facing profiles; they do not create sign-in accounts.

begin;

create table public.team_profiles (
  id uuid primary key default gen_random_uuid(),
  member_type text not null check (member_type in ('teacher', 'staff')),
  gender text not null check (gender in ('male', 'female')),
  full_name text not null check (char_length(full_name) between 2 and 120),
  role_title text not null check (char_length(role_title) between 2 and 120),
  photo_path text check (photo_path is null or photo_path ~ '^[a-f0-9-]{36}\.(jpg|png|webp)$'),
  qualification text not null check (char_length(qualification) between 2 and 500),
  experience_years smallint not null check (experience_years between 0 and 80),
  specialization text not null check (char_length(specialization) between 2 and 300),
  languages text[] not null check (cardinality(languages) between 1 and 8),
  is_published boolean not null default false,
  display_order integer not null default 10 check (display_order between 0 and 100000),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger team_profiles_set_updated_at before update on public.team_profiles
  for each row execute function app_private.set_updated_at();

create index team_profiles_public_idx on public.team_profiles (member_type, gender, display_order)
  where is_published and deleted_at is null;

alter table public.team_profiles enable row level security;
alter table public.team_profiles force row level security;

create policy team_profiles_public_read on public.team_profiles for select to anon, authenticated
  using (is_published and deleted_at is null);

create policy team_profiles_admin_all on public.team_profiles for all to authenticated
  using ((select app_private.current_user_has_permission('staff.manage')) or (select app_private.current_user_has_permission('system.full_access')))
  with check ((select app_private.current_user_has_permission('staff.manage')) or (select app_private.current_user_has_permission('system.full_access')));

grant select on public.team_profiles to anon, authenticated;
grant insert, update, delete on public.team_profiles to authenticated;

-- Profile photos. Public to read; only directory managers can add or remove them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('team-photos', 'team-photos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy team_photos_manager_insert on storage.objects for insert to authenticated
  with check (
    bucket_id = 'team-photos'
    and ((select app_private.current_user_has_permission('staff.manage')) or (select app_private.current_user_has_permission('system.full_access')))
  );

create policy team_photos_manager_delete on storage.objects for delete to authenticated
  using (
    bucket_id = 'team-photos'
    and ((select app_private.current_user_has_permission('staff.manage')) or (select app_private.current_user_has_permission('system.full_access')))
  );

commit;
