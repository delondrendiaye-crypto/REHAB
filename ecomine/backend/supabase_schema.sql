-- EcoMine AI - Supabase PostgreSQL foundation
-- Apply in Supabase SQL Editor after creating a project.
-- This schema does not expose anonymous write access. Membership provisioning
-- must be performed by a trusted administrator/service role.

create extension if not exists pgcrypto;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.org_memberships (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','environment','hse','supervisor','viewer')),
  created_at timestamptz not null default now(),
  unique (org_id, user_id)
);

create table if not exists public.sites (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  site_code text,
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, site_code)
);

create table if not exists public.operational_records (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  site_id uuid references public.sites(id) on delete set null,
  record_type text not null check (record_type in ('wildlife_incident','biodiversity','rehabilitation','land_clearance','bushfire','pta')),
  record_date date,
  title text not null,
  status text,
  payload jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  updated_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists operational_records_org_type_date_idx
  on public.operational_records (org_id, record_type, record_date desc);
create index if not exists operational_records_payload_gin_idx
  on public.operational_records using gin (payload);
create index if not exists sites_org_idx on public.sites(org_id);
create index if not exists memberships_user_idx on public.org_memberships(user_id);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  org_id uuid not null references public.organizations(id) on delete cascade,
  table_name text not null,
  record_id uuid not null,
  action text not null check (action in ('INSERT','UPDATE','DELETE')),
  changed_by uuid references auth.users(id) on delete set null,
  changed_at timestamptz not null default now(),
  before_data jsonb,
  after_data jsonb
);
create index if not exists audit_logs_org_time_idx on public.audit_logs(org_id, changed_at desc);

create or replace function public.is_org_member(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.org_memberships m
    where m.org_id = target_org and m.user_id = auth.uid()
  );
$$;

create or replace function public.has_org_role(target_org uuid, allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.org_memberships m
    where m.org_id = target_org
      and m.user_id = auth.uid()
      and m.role = any(allowed_roles)
  );
$$;

create or replace function public.set_updated_at()
returns trigger language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
drop trigger if exists sites_set_updated_at on public.sites;
create trigger sites_set_updated_at before update on public.sites
for each row execute function public.set_updated_at();
drop trigger if exists records_set_updated_at on public.operational_records;
create trigger records_set_updated_at before update on public.operational_records
for each row execute function public.set_updated_at();

create or replace function public.stamp_operational_record_actor()
returns trigger
language plpgsql
set search_path = public
as $
begin
  if tg_op = 'INSERT' then
    new.created_by := auth.uid();
    new.updated_by := auth.uid();
  elsif tg_op = 'UPDATE' then
    if new.org_id is distinct from old.org_id then raise exception 'Organization cannot be changed'; end if;
    new.created_by := old.created_by;
    new.updated_by := auth.uid();
  end if;
  return new;
end;
$;

drop trigger if exists operational_records_stamp_actor on public.operational_records;
create trigger operational_records_stamp_actor
before insert or update on public.operational_records
for each row execute function public.stamp_operational_record_actor();

create or replace function public.log_operational_record_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid;
  v_id uuid;
begin
  if tg_op = 'DELETE' then
    v_org := old.org_id;
    v_id := old.id;
    insert into public.audit_logs(org_id, table_name, record_id, action, changed_by, before_data)
    values (v_org, tg_table_name, v_id, tg_op, auth.uid(), to_jsonb(old));
    return old;
  elsif tg_op = 'UPDATE' then
    v_org := new.org_id;
    v_id := new.id;
    insert into public.audit_logs(org_id, table_name, record_id, action, changed_by, before_data, after_data)
    values (v_org, tg_table_name, v_id, tg_op, auth.uid(), to_jsonb(old), to_jsonb(new));
    return new;
  else
    v_org := new.org_id;
    v_id := new.id;
    insert into public.audit_logs(org_id, table_name, record_id, action, changed_by, after_data)
    values (v_org, tg_table_name, v_id, tg_op, auth.uid(), to_jsonb(new));
    return new;
  end if;
end;
$$;

drop trigger if exists operational_records_audit on public.operational_records;
create trigger operational_records_audit
after insert or update or delete on public.operational_records
for each row execute function public.log_operational_record_change();

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.org_memberships enable row level security;
alter table public.sites enable row level security;
alter table public.operational_records enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists "members read organizations" on public.organizations;
create policy "members read organizations" on public.organizations
for select to authenticated using (public.is_org_member(id));

drop policy if exists "users read own profile" on public.profiles;
create policy "users read own profile" on public.profiles
for select to authenticated using (user_id = auth.uid());
drop policy if exists "users update own profile" on public.profiles;
create policy "users update own profile" on public.profiles
for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "users insert own profile" on public.profiles;
create policy "users insert own profile" on public.profiles
for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "members read memberships" on public.org_memberships;
create policy "members read memberships" on public.org_memberships
for select to authenticated using (public.is_org_member(org_id));

drop policy if exists "members read sites" on public.sites;
create policy "members read sites" on public.sites
for select to authenticated using (public.is_org_member(org_id));
drop policy if exists "authorized staff create sites" on public.sites;
create policy "authorized staff create sites" on public.sites
for insert to authenticated with check (public.has_org_role(org_id, array['admin','environment','hse']));
drop policy if exists "authorized staff update sites" on public.sites;
create policy "authorized staff update sites" on public.sites
for update to authenticated using (public.has_org_role(org_id, array['admin','environment','hse']))
with check (public.has_org_role(org_id, array['admin','environment','hse']));
drop policy if exists "admins delete sites" on public.sites;
create policy "admins delete sites" on public.sites
for delete to authenticated using (public.has_org_role(org_id, array['admin']));

drop policy if exists "members read operational records" on public.operational_records;
create policy "members read operational records" on public.operational_records
for select to authenticated using (public.is_org_member(org_id));
drop policy if exists "staff create operational records" on public.operational_records;
create policy "staff create operational records" on public.operational_records
for insert to authenticated with check (
  public.has_org_role(org_id, array['admin','environment','hse','supervisor'])
  and (created_by is null or created_by = auth.uid())
);
drop policy if exists "staff update operational records" on public.operational_records;
create policy "staff update operational records" on public.operational_records
for update to authenticated using (
  public.has_org_role(org_id, array['admin','environment','hse','supervisor'])
) with check (
  public.has_org_role(org_id, array['admin','environment','hse','supervisor'])
);
drop policy if exists "admins delete operational records" on public.operational_records;
create policy "admins delete operational records" on public.operational_records
for delete to authenticated using (public.has_org_role(org_id, array['admin']));

drop policy if exists "admins and supervisors read audit logs" on public.audit_logs;
create policy "admins and supervisors read audit logs" on public.audit_logs
for select to authenticated using (public.has_org_role(org_id, array['admin','supervisor']));

-- Deliberately no client-side INSERT/UPDATE/DELETE policy on org_memberships.
-- Create the first organization and its initial admin membership via the
-- trusted Supabase SQL editor or a protected server-side administrative task.

-- Enforce site ownership even when a user belongs to multiple organizations.
create or replace function public.check_record_site_org() returns trigger language plpgsql security definer set search_path = public as $$
begin
 if new.site_id is not null and not exists(select 1 from public.sites where id=new.site_id and org_id=new.org_id) then raise exception 'Site organization mismatch'; end if;
 return new;
end;
$$;
drop trigger if exists records_check_site_org on public.operational_records;
create trigger records_check_site_org before insert or update on public.operational_records for each row execute function public.check_record_site_org();
create or replace function public.prevent_site_org_change() returns trigger language plpgsql set search_path = public as $$
begin
 if new.org_id is distinct from old.org_id then raise exception 'Organization cannot be changed'; end if;
 return new;
end;
$$;
drop trigger if exists sites_prevent_org_change on public.sites;
create trigger sites_prevent_org_change before update on public.sites for each row execute function public.prevent_site_org_change();
revoke all on public.organizations, public.profiles, public.org_memberships, public.sites, public.operational_records, public.audit_logs from anon;
revoke insert, update, delete on public.org_memberships, public.organizations, public.audit_logs from authenticated;
