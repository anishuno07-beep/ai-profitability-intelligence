-- Restrict app policies to authenticated sessions and install the
-- atomic reset RPC called by Settings > Reset workspace.

DROP POLICY IF EXISTS "own workspaces" ON public.workspaces;
CREATE POLICY "own workspaces"
ON public.workspaces FOR ALL TO authenticated
USING (owner_id = (SELECT auth.uid()))
WITH CHECK (owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "own profile" ON public.profiles;
CREATE POLICY "own profile"
ON public.profiles FOR ALL TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "imports in own workspaces" ON public.imports;
CREATE POLICY "imports in own workspaces"
ON public.imports FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.workspaces AS w
    WHERE w.id = imports.workspace_id
      AND w.owner_id = (SELECT auth.uid())
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.workspaces AS w
    WHERE w.id = imports.workspace_id
      AND w.owner_id = (SELECT auth.uid())
  )
);

DROP POLICY IF EXISTS "records in own workspaces" ON public.usage_records;
CREATE POLICY "records in own workspaces"
ON public.usage_records FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.workspaces AS w
    WHERE w.id = usage_records.workspace_id
      AND w.owner_id = (SELECT auth.uid())
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.workspaces AS w
    WHERE w.id = usage_records.workspace_id
      AND w.owner_id = (SELECT auth.uid())
  )
);

CREATE OR REPLACE FUNCTION public.reset_my_workspace()
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_workspace_id uuid;
  v_email text := coalesce(auth.jwt() ->> 'email', '');
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT w.id INTO v_workspace_id
  FROM public.workspaces AS w
  WHERE w.owner_id = v_user_id
  FOR UPDATE;

  IF v_workspace_id IS NULL THEN
    RAISE EXCEPTION 'Workspace not found';
  END IF;

  DELETE FROM public.imports WHERE workspace_id = v_workspace_id;

  UPDATE public.workspaces
  SET name = 'My Workspace', currency = 'USD'
  WHERE id = v_workspace_id AND owner_id = v_user_id;

  INSERT INTO public.profiles (user_id, full_name, email)
  VALUES (v_user_id, '', v_email)
  ON CONFLICT (user_id) DO UPDATE
    SET full_name = '', email = excluded.email;
END;
$$;

REVOKE ALL ON FUNCTION public.reset_my_workspace() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reset_my_workspace() TO authenticated;
