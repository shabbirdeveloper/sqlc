begin;

-- One row per family size shown on the pricing page. The family fee is the
-- plan's own fee times the number of students, less discount_percent, unless
-- an exact fee is stored in pricing_family_fees.
create table public.pricing_family_tiers (
  student_count integer primary key check (student_count between 2 and 5),
  discount_percent numeric(5,2) not null default 0 check (discount_percent >= 0 and discount_percent < 100),
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger pricing_family_tiers_set_updated_at before update on public.pricing_family_tiers for each row execute function app_private.set_updated_at();

create table public.pricing_family_fees (
  student_count integer not null references public.pricing_family_tiers (student_count) on delete cascade,
  package_id uuid not null references public.pricing_packages (id) on delete cascade,
  currency_code text not null references public.currencies (code) on update cascade on delete restrict,
  amount numeric(12,2) not null check (amount > 0 and amount <= 1000000),
  created_at timestamptz not null default now(),
  primary key (student_count, package_id, currency_code)
);
create index pricing_family_fees_package_idx on public.pricing_family_fees (package_id);
create index pricing_family_fees_currency_idx on public.pricing_family_fees (currency_code);

alter table public.pricing_family_tiers enable row level security;
alter table public.pricing_family_fees enable row level security;

create policy pricing_family_tiers_public_read on public.pricing_family_tiers for select to anon, authenticated using (is_visible);
create policy pricing_family_fees_public_read on public.pricing_family_fees for select to anon, authenticated
  using (exists (
    select 1 from public.pricing_family_tiers t where t.student_count = pricing_family_fees.student_count and t.is_visible
  ) and exists (
    select 1 from public.pricing_packages p where p.id = package_id and p.is_active and p.deleted_at is null
  ));

create policy pricing_family_tiers_admin_all on public.pricing_family_tiers for all to authenticated
  using (app_private.current_user_has_permission('content.manage') or app_private.current_user_has_permission('system.full_access'))
  with check (app_private.current_user_has_permission('content.manage') or app_private.current_user_has_permission('system.full_access'));
create policy pricing_family_fees_admin_all on public.pricing_family_fees for all to authenticated
  using (app_private.current_user_has_permission('content.manage') or app_private.current_user_has_permission('system.full_access'))
  with check (app_private.current_user_has_permission('content.manage') or app_private.current_user_has_permission('system.full_access'));

grant select on public.pricing_family_tiers, public.pricing_family_fees to anon, authenticated;
grant insert, update, delete on public.pricing_family_tiers, public.pricing_family_fees to authenticated;

-- Saves every family size and exact fee together, so a failed save changes nothing.
create or replace function public.save_family_pricing(p_tiers jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not (
    app_private.current_user_has_permission('content.manage')
    or app_private.current_user_has_permission('system.full_access')
  ) then
    raise exception 'Not authorized to manage pricing';
  end if;

  insert into public.pricing_family_tiers (student_count, discount_percent, is_visible)
  select x.student_count, x.discount_percent, x.is_visible
  from jsonb_to_recordset(p_tiers) as x(student_count integer, discount_percent numeric, is_visible boolean)
  on conflict (student_count) do update
    set discount_percent = excluded.discount_percent, is_visible = excluded.is_visible;

  delete from public.pricing_family_fees f
  using jsonb_to_recordset(p_tiers) as x(student_count integer)
  where f.student_count = x.student_count;

  insert into public.pricing_family_fees (student_count, package_id, currency_code, amount)
  select t.student_count, fee.package_id, fee.currency_code, fee.amount
  from jsonb_to_recordset(p_tiers) as t(student_count integer, fees jsonb)
  cross join lateral jsonb_to_recordset(coalesce(t.fees, '[]'::jsonb))
    as fee(package_id uuid, currency_code text, amount numeric);
end;
$$;

revoke all on function public.save_family_pricing(jsonb) from public, anon;
grant execute on function public.save_family_pricing(jsonb) to authenticated;

insert into public.pricing_family_tiers (student_count) values (2), (3), (4), (5)
on conflict (student_count) do nothing;

commit;
