-- Reset the signed-in user's workspace as one PostgreSQL transaction.
-- Run this migration in Supabase SQL Editor before using Reset Workspace.
-- SECURITY INVOKER ensures the caller's RLS policies and grants remain in force.

create or replace function public.reset_my_workspace()
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_workspace_id uuid;
  v_email text := coalesce(auth.jwt() ->> 'email', '');
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select w.id
    into v_workspace_id
    from public.workspaces as w
   where w.owner_id = v_user_id
   for update;

  if v_workspace_id is null then
    raise exception 'Workspace not found';
  end if;

  -- Deleting imports cascades to their usage_records.
  delete from public.imports
   where workspace_id = v_workspace_id;

  update public.workspaces
     set name = 'My Workspace',
         currency = 'USD'
   where id = v_workspace_id
     and owner_id = v_user_id;

  insert into public.profiles (user_id, full_name, email)
  values (v_user_id, '', v_email)
  on conflict (user_id) do update
    set full_name = '',
        email = excluded.email;
end;
$$;

revoke all on function public.reset_my_workspace() from public, anon;
grant execute on function public.reset_my_workspace() to authenticated;
