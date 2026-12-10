-- Fortschritt: die Lehrperson wählt oben Fach und Themen. Die Wahl wird pro Klasse gespeichert,
-- damit beim nächsten Öffnen wieder dasselbe erscheint. Form: {"fach": "mathe", "themen": ["m6", "m2"]}

alter table public.klassen
  add column fortschritt_wahl jsonb not null default '{}'::jsonb
    check (jsonb_typeof(fortschritt_wahl) = 'object' and pg_column_size(fortschritt_wahl) <= 8000);

-- Die Lehrperson darf ihre Wahl selbst ändern (wie den Namen; die Regeln für «nur eigene Klassen» gelten schon)
grant update (fortschritt_wahl) on public.klassen to authenticated;
