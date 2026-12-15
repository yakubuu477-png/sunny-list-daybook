CREATE TABLE public.lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX lists_user_id_created_at_idx ON public.lists (user_id, created_at);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.lists TO authenticated;
GRANT ALL ON public.lists TO service_role;
ALTER TABLE public.lists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own lists" ON public.lists
  FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()));
CREATE POLICY "Users can create their own lists" ON public.lists
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users can update their own lists" ON public.lists
  FOR UPDATE TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users can delete their own lists" ON public.lists
  FOR DELETE TO authenticated
  USING (user_id = (select auth.uid()));

CREATE TABLE public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid NOT NULL REFERENCES public.lists(id) ON DELETE CASCADE,
  description text NOT NULL CHECK (char_length(btrim(description)) BETWEEN 1 AND 500),
  completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX tasks_list_id_created_at_idx ON public.tasks (list_id, created_at);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.tasks TO authenticated;
GRANT ALL ON public.tasks TO service_role;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view tasks in their own lists" ON public.tasks
  FOR SELECT TO authenticated
  USING (list_id IN (SELECT id FROM public.lists WHERE user_id = (select auth.uid())));
CREATE POLICY "Users can add tasks to their own lists" ON public.tasks
  FOR INSERT TO authenticated
  WITH CHECK (list_id IN (SELECT id FROM public.lists WHERE user_id = (select auth.uid())));
CREATE POLICY "Users can update tasks in their own lists" ON public.tasks
  FOR UPDATE TO authenticated
  USING (list_id IN (SELECT id FROM public.lists WHERE user_id = (select auth.uid())))
  WITH CHECK (list_id IN (SELECT id FROM public.lists WHERE user_id = (select auth.uid())));
CREATE POLICY "Users can delete tasks in their own lists" ON public.tasks
  FOR DELETE TO authenticated
  USING (list_id IN (SELECT id FROM public.lists WHERE user_id = (select auth.uid())));

CREATE VIEW public.list_summaries WITH (security_invoker = on) AS
SELECT
  l.id,
  l.name,
  l.created_at,
  (SELECT count(*) FROM public.tasks t WHERE t.list_id = l.id AND NOT t.completed)::int AS incomplete_count,
  (SELECT count(*) FROM public.tasks t WHERE t.list_id = l.id)::int AS total_count
FROM public.lists l;

GRANT SELECT ON public.list_summaries TO authenticated;
GRANT SELECT ON public.list_summaries TO service_role;