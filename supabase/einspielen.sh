#!/usr/bin/env bash
# Spielt neue Datenbank-Änderungen in Supabase ein (läuft bei GitHub, siehe .github/workflows/datenbank.yml).
# Welche Dateien schon drin sind, steht in der Tabelle public.hub_migrationen.
# Jede Datei läuft in einem Stück: Geht etwas schief, ändert sie gar nichts, und der Lauf hört auf.
set -euo pipefail
cd "$(dirname "$0")"

if [ -z "${SUPABASE_DB_URL:-}" ]; then
  echo "Es fehlt der geheime Schlüssel SUPABASE_DB_URL (GitHub: Settings → Secrets and variables → Actions)." >&2
  exit 1
fi

sql() { PGOPTIONS="-c client_min_messages=warning" psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -q -tA "$@"; }
zeilen() { grep -v '^\s*#' "$1" | sed 's/\s*$//' | grep -v '^$' || true; }

# Merkliste anlegen (nur beim ersten Mal). Für Kinder und Lehrpersonen unsichtbar.
sql <<'SQL'
create table if not exists public.hub_migrationen (
  datei text primary key,
  eingespielt timestamptz not null default now()
);
alter table public.hub_migrationen enable row level security;
revoke all on public.hub_migrationen from anon, authenticated;
SQL

# Allererster Lauf: was schon von Hand eingefügt wurde, nur vermerken
if [ "$(sql -c 'select count(*) from public.hub_migrationen')" = "0" ]; then
  echo "Erster Lauf: vermerke den Grundstand."
  while read -r datei; do
    sql -c "insert into public.hub_migrationen (datei) values ('$datei') on conflict do nothing"
    echo "  schon drin: $datei"
  done < <(zeilen grundstand.txt)
fi

# Jede Datei in supabase/migrations muss in der Reihenfolge stehen
for pfad in migrations/*.sql; do
  datei="$(basename "$pfad")"
  if ! zeilen reihenfolge.txt | grep -qxF "$datei"; then
    echo "Die Datei $datei fehlt in supabase/reihenfolge.txt." >&2
    exit 1
  fi
done

neu=0
while read -r datei; do
  if ! [[ "$datei" =~ ^[A-Za-z0-9_.-]+\.sql$ ]] || [ ! -f "migrations/$datei" ]; then
    echo "Unbekannte Datei in reihenfolge.txt: $datei" >&2
    exit 1
  fi
  if [ "$(sql -c "select count(*) from public.hub_migrationen where datei = '$datei'")" = "0" ]; then
    echo "Spiele ein: $datei"
    sql --single-transaction -f "migrations/$datei" -c "insert into public.hub_migrationen (datei) values ('$datei')"
    neu=$((neu + 1))
  fi
done < <(zeilen reihenfolge.txt)

echo "Fertig. Neu eingespielt: $neu"
