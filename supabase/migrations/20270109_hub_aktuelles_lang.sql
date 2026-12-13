-- «Aktuelles»: 200 Zeichen waren zu knapp, neu 1000. Diese Datei darf mehrmals laufen.
alter table public.klassen_aktuelles drop constraint if exists klassen_aktuelles_text_check;
alter table public.klassen_aktuelles add constraint klassen_aktuelles_text_check check (text = btrim(text) and char_length(text) between 1 and 1000);
