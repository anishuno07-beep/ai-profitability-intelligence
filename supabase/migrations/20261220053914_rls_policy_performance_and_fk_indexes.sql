-- Applied to Supabase production on 2026-12-20.
-- Optimize RLS evaluation and add indexes covering workspace foreign keys.

DROP POLICY IF EXISTS "own workspaces" ON public.workspaces;
CREATE POLICY "own workspaces"
ON public.workspaces FOR ALL TO public
USING (owner_id = (SELECT auth.uid()))
WITH CHECK (owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "own profile" ON public.profiles;
CREATE POLICY "own profile"
ON public.profiles FOR ALL TO public
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "imports in own workspaces" ON public.imports;
CREATE POLICY "imports in own workspaces"
ON public.imports FOR ALL TO public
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
ON public.usage_records FOR ALL TO public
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

CREATE INDEX IF NOT EXISTS imports_workspace_id_idx
  ON public.imports (workspace_id);

CREATE INDEX IF NOT EXISTS usage_records_import_workspace_idx
  ON public.usage_records (import_id, workspace_id);
