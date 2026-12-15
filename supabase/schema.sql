-- AI Profitability Intelligence - Supabase schema
-- Run in: Supabase Dashboard → SQL Editor. Safe to re-run.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- workspaces
create table if not exists public.workspaces (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references auth.users (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 120),
  currency    text not null default 'USD' check (currency in ('USD','EUR','GBP','INR')),
  created_at  timestamptz not null default now()
);

-- A user has exactly one workspace in this single-workspace product.
-- Existing duplicate owners must be reconciled before this index can be created.
create unique index if not exists workspaces_owner_id_uidx on public.workspaces (owner_id);

create table if not exists public.profiles (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '',
  email       text not null default ''
);

-- ------------------------------------------------------------ usage records
-- ai_cost and revenue are user-supplied values; provider prices are not inferred.
create table if not exists public.usage_records (
  id             bigint generated always as identity primary key,
  workspace_id   uuid not null references public.workspaces (id) on delete cascade,
  import_id      uuid,
  usage_date     date not null,
  customer_id    text not null,
  customer_name  text not null,
  ai_model       text not null,
  input_tokens   bigint not null check (input_tokens >= 0),
  output_tokens  bigint not null check (output_tokens >= 0),
  ai_cost        numeric(18,6) not null check (ai_cost >= 0),
  revenue        numeric(18,6) not null check (revenue >= 0),
  requests       bigint not null default 1 check (requests >= 0),
  created_at     timestamptz not null default now()
);

create index if not exists usage_records_ws_date_idx on public.usage_records (workspace_id, usage_date);
create index if not exists usage_records_ws_customer_idx on public.usage_records (workspace_id, customer_id);
create index if not exists usage_records_ws_model_idx on public.usage_records (workspace_id, ai_model);

-- Import history
create table if not exists public.imports (
  id            uuid primary key default gen_random_uuid(),
  workspace_id  uuid not null references public.workspaces (id) on delete cascade,
  file_name     text not null,
  row_count     integer not null check (row_count >= 0),
  created_at    timestamptz not null default now(),
  unique (id, workspace_id)
);

-- Every usage row must reference an import belonging to the same workspace.
alter table public.usage_records
  drop constraint if exists usage_records_import_fk;
alter table public.usage_records
  add constraint usage_records_import_fk
  foreign key (import_id, workspace_id)
  references public.imports (id, workspace_id)
  on delete cascade;

-- ------------------------------------------------------ row level security
alter table public.workspaces enable row level security;
alter table public.profiles enable row level security;
alter table public.usage_records enable row level security;
alter table public.imports enable row level security;

drop policy if exists "own workspaces" on public.workspaces;
create policy "own workspaces" on public.workspaces
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "records in own workspaces" on public.usage_records;
create policy "records in own workspaces" on public.usage_records
  for all
  using (exists (select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()))
  with check (exists (select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()));

drop policy if exists "imports in own workspaces" on public.imports;
create policy "imports in own workspaces" on public.imports
  for all
  using (exists (select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()))
  with check (exists (select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()));

-- Browser clients use the authenticated role only; RLS still controls every row.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.workspaces, public.profiles, public.usage_records, public.imports to authenticated;
grant usage, select on all sequences in schema public to authenticated;
