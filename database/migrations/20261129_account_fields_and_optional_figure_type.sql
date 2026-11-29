BEGIN;

ALTER TABLE public.users DROP COLUMN IF EXISTS login;
ALTER TABLE public.users DROP COLUMN IF EXISTS default_currency;
ALTER TABLE public.user_note DROP COLUMN IF EXISTS currency;
ALTER TABLE public.figure ALTER COLUMN kind_id DROP NOT NULL;

COMMIT;
