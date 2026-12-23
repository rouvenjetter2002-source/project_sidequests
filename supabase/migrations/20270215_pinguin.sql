-- Neue Figur «Pinguin» (gewöhnlich). Preis nur hier in der Datenbank.
insert into public.shop_preise (gegenstand, kategorie, quelle, preis) values
  ('figur-pinguin', 'figur', 'shop', 500)
on conflict (gegenstand) do update set kategorie = excluded.kategorie, quelle = excluded.quelle, preis = excluded.preis;
