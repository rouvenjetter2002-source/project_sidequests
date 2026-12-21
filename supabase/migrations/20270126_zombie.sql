-- Neue Figur «Zombie» (selten). Preis nur hier in der Datenbank.
insert into public.shop_preise (gegenstand, kategorie, quelle, preis) values
  ('figur-zombie', 'figur', 'shop', 10000)
on conflict (gegenstand) do update set kategorie = excluded.kategorie, quelle = excluded.quelle, preis = excluded.preis;
