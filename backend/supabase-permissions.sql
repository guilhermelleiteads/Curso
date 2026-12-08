-- Execute no Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS public.users (
	id BIGSERIAL PRIMARY KEY,
	name TEXT NOT NULL,
	email TEXT NOT NULL UNIQUE,
	password_salt TEXT NOT NULL,
	password_hash TEXT NOT NULL,
	content_released BOOLEAN NOT NULL DEFAULT FALSE,
	universo_mecanica_released BOOLEAN NOT NULL DEFAULT FALSE,
	gl250_released BOOLEAN NOT NULL DEFAULT FALSE,
	d800_released BOOLEAN NOT NULL DEFAULT FALSE,
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique
	ON public.users (LOWER(email));

CREATE TABLE IF NOT EXISTS public.sessions (
	token_hash TEXT PRIMARY KEY,
	user_id BIGINT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
	expires_at BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS sessions_expiration ON public.sessions(expires_at);

ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS content_released BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS universo_mecanica_released BOOLEAN NOT NULL DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS gl250_released BOOLEAN NOT NULL DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS d800_released BOOLEAN NOT NULL DEFAULT FALSE;

UPDATE public.users
SET universo_mecanica_released = TRUE,
	gl250_released = TRUE,
	d800_released = TRUE
WHERE content_released = TRUE
;

UPDATE public.users SET content_released = FALSE WHERE content_released = TRUE;

GRANT USAGE, SELECT ON SEQUENCE public.users_id_seq TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.users TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.sessions TO service_role;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "service_role_users_full" ON public.users;
CREATE POLICY "service_role_users_full"
ON public.users FOR ALL TO service_role
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "service_role_sessions_full" ON public.sessions;
CREATE POLICY "service_role_sessions_full"
ON public.sessions FOR ALL TO service_role
USING (true)
WITH CHECK (true);
