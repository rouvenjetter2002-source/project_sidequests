-- Namensstile «Neon», «Eis», «Gold», «Lava» und «Galaxie». Preise nur hier in der Datenbank.
insert into public.shop_preise (gegenstand, kategorie, quelle, preis) values
  ('namen-neon', 'namen', 'shop', 1000),
  ('namen-eis', 'namen', 'shop', 5000),
  ('namen-gold', 'namen', 'shop', 8000),
  ('namen-lava', 'namen', 'shop', 20000),
  ('namen-galaxie', 'namen', 'shop', 60000)
on conflict (gegenstand) do update set kategorie = excluded.kategorie, quelle = excluded.quelle, preis = excluded.preis;
