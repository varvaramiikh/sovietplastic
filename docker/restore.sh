#!/bin/sh
set -eu

database_state=$(psql -XAt -v ON_ERROR_STOP=1 <<'SQL'
SELECT CASE
  WHEN to_regclass('public.figure') IS NOT NULL
   AND to_regclass('public.users') IS NOT NULL
   AND to_regclass('public.user_avatar') IS NOT NULL
   AND to_regclass('public.user_collection_flag') IS NOT NULL
   AND to_regclass('public.material_asset_chunk') IS NOT NULL
   AND to_regclass('public.catalog_settings') IS NOT NULL
    THEN 'ready'
  WHEN NOT EXISTS (SELECT FROM pg_class WHERE relnamespace = 'public'::regnamespace)
    THEN 'empty'
  ELSE 'incomplete'
END;
SQL
)

case "$database_state" in
  ready) echo 'Using the existing PostgreSQL database.' ;;
  empty)
    pg_restore --no-owner --no-acl --single-transaction --exit-on-error \
      --dbname="$PGDATABASE" /backup/carbol.backup
    ;;
  *) echo 'The PostgreSQL database has an incomplete schema. Check the volume before retrying.' >&2; exit 1 ;;
esac

psql -X -v ON_ERROR_STOP=1 --single-transaction -f /migrations/001-auth-state.sql -f - <<'SQL'
\getenv app_password DB_PASSWORD
SELECT 'CREATE ROLE karbolit_app LOGIN'
WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'karbolit_app')\gexec
ALTER ROLE karbolit_app PASSWORD :'app_password';
GRANT CONNECT ON DATABASE carbol TO karbolit_app;
GRANT USAGE ON SCHEMA public TO karbolit_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO karbolit_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO karbolit_app;
SQL
