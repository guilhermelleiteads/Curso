-- Execute no Supabase SQL Editor.
-- Este script cria ou atualiza o banco sem apagar dados existentes.

CREATE TABLE IF NOT EXISTS public.users (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique
  ON public.users (LOWER(email));

CREATE TABLE IF NOT EXISTS public.sessions (
  token_hash TEXT PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  expires_at BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS sessions_expiration
  ON public.sessions(expires_at);

-- Remove sessões vencidas.
DELETE FROM public.sessions
WHERE expires_at <= (EXTRACT(EPOCH FROM NOW()) * 1000)::BIGINT;

-- Opcional para limpar os dados existentes:
-- TRUNCATE TABLE public.sessions, public.users RESTART IDENTITY CASCADE;
