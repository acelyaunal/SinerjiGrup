#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
version="$(postgres --version 2>/dev/null || true)"
if [[ "$version" != *" 16."* ]]; then
  printf '%s\n' "PostgreSQL 16 araçlarını PATH üzerinden sağlayın." >&2
  exit 1
fi
cluster="$(mktemp -d /tmp/sinerji-pg.XXXXXX)"
cleanup() {
  pg_ctl -D "$cluster/data" -m immediate stop >/dev/null 2>&1 || true
  rm -rf "$cluster"
}
trap cleanup EXIT
initdb -D "$cluster/data" --auth=trust --encoding=UTF8 --no-locale >/dev/null
pg_ctl -D "$cluster/data" -l "$cluster/postgres.log" -o "-c listen_addresses= -c unix_socket_directories=$cluster -c unix_socket_permissions=0700" -w start >/dev/null
run() { psql -X -v ON_ERROR_STOP=1 -q -h "$cluster" -d postgres -f "$1"; }
run supabase/tests/bootstrap.sql
for file in supabase/migrations/*.sql; do
  if [[ "${1:-}" != "--emit-types" && "$file" == *_admin.sql ]]; then
    run supabase/seed.sql
    run supabase/seed.sql
    run supabase/tests/authorization.sql
  fi
  run "$file"
done
if [[ "${1:-}" == "--emit-types" ]]; then
  psql -X -v ON_ERROR_STOP=1 -qAt -h "$cluster" -d postgres -f supabase/tests/types.sql
  exit
fi
run supabase/tests/admin.sql
run supabase/tests/crm.sql
run supabase/tests/insights.sql
run supabase/tests/company_contact.sql
run supabase/tests/team.sql
if [[ "${1:-}" == "--restore" ]]; then
  createdb -h "$cluster" -T template0 recovery
  pg_dump -h "$cluster" -d postgres | psql -h "$cluster" -d recovery -X -v ON_ERROR_STOP=1 -q
  for test_file in company_contact crm; do
    psql -h "$cluster" -d recovery -X -v ON_ERROR_STOP=1 -q -f "supabase/tests/$test_file.sql"
  done
  printf '%s\n' "Yalıtılmış geri yükleme ve yayın/CRM doğrulamaları başarılı."
fi
printf '%s\n' "PostgreSQL 16 migration, seed ve yetkilendirme kontrolleri başarılı."
