-- Neuer Hintergrund «Galaxie» (legendär). Preis nur hier in der Datenbank.
insert into public.shop_preise (gegenstand, kategorie, quelle, preis) values
  ('hintergrund-galaxie', 'hintergrund', 'shop', 80000)
on conflict (gegenstand) do update set kategorie = excluded.kategorie, quelle = excluded.quelle, preis = excluded.preis;
