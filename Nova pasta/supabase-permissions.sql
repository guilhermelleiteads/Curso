-- Execute uma vez no Supabase SQL Editor.
-- Concede ao service_role acesso às tabelas já existentes.

GRANT USAGE, SELECT ON SEQUENCE public.users_id_seq TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.users TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.sessions TO service_role;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "service_role_users_full" ON public.users;
CREATE POLICY "service_role_users_full"
ON public.users
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "service_role_sessions_full" ON public.sessions;
CREATE POLICY "service_role_sessions_full"
ON public.sessions
FOR ALL
TO service_role
WITH CHECK (true);
