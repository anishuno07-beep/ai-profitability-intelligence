-- AI Profitability Intelligence: cloud workspace isolation hardening
-- Run this migration in Supabase SQL Editor before deploying the matching app code.
-- It intentionally aborts rather than deleting or merging any existing duplicate workspaces.

do $$
begin
  if exists (
    select 1 from public.workspaces
    group by owner_id
    having count(*) > 1
  ) then
    raise exception 'Duplicate workspaces exist for one or more users. Review public.workspaces and reconcile duplicates before applying this migration.';
  end if;
end $$;

create unique index if not exists workspaces_owner_id_uidx
  on public.workspaces (owner_id);

alter table public.imports
  add constraint imports_id_workspace_id_key unique (id, workspace_id);

alter table public.usage_records
  drop constraint if exists usage_records_import_fk;

alter table public.usage_records
  add constraint usage_records_import_fk
  foreign key (import_id, workspace_id)
  references public.imports (id, workspace_id)
  on delete cascade;

grant usage on schema public to authenticated;
grant select, insert, update, delete
  on public.workspaces, public.profiles, public.usage_records, public.imports
  to authenticated;
grant usage, select on all sequences in schema public to authenticated;
