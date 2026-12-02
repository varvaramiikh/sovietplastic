CREATE TABLE IF NOT EXISTS public.auth_session (
    token_hash text PRIMARY KEY,
    user_id integer NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    password_digest text NOT NULL,
    expires bigint NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_session_expires_idx ON public.auth_session (expires);

CREATE TABLE IF NOT EXISTS public.auth_verification (
    purpose text NOT NULL CHECK (purpose IN ('register', 'reset')),
    email text NOT NULL,
    challenge_hash text UNIQUE,
    grant_hash text UNIQUE,
    expires bigint NOT NULL DEFAULT 0,
    state jsonb NOT NULL DEFAULT '{}',
    PRIMARY KEY (purpose, email)
);
CREATE INDEX IF NOT EXISTS auth_verification_expires_idx ON public.auth_verification (expires);
