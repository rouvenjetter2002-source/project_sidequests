-- Neue Rahmen «Smaragd» (episch) und «Diamant» (legendär). Preise nur hier in der Datenbank.
insert into public.shop_preise (gegenstand, kategorie, quelle, preis) values
  ('rahmen-smaragd', 'rahmen', 'shop', 30000),
  ('rahmen-diamant', 'rahmen', 'shop', 100000)
on conflict (gegenstand) do update set kategorie = excluded.kategorie, quelle = excluded.quelle, preis = excluded.preis;
