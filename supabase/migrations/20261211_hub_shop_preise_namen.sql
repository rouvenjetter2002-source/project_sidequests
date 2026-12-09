-- Namensstile im Shop: Preise wie in src/api/garderobe.ts (selten 400, episch 800, legendär 1600)
insert into public.shop_preise (gegenstand, kategorie, quelle, preis) values
  ('namen-minze', 'namen', 'shop', 400),
  ('namen-eis', 'namen', 'shop', 400),
  ('namen-gold', 'namen', 'shop', 800),
  ('namen-feuer', 'namen', 'shop', 800),
  ('namen-regenbogen', 'namen', 'shop', 1600)
on conflict (gegenstand) do update set kategorie = excluded.kategorie, quelle = excluded.quelle, preis = excluded.preis;
