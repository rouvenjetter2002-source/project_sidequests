-- Neuer Namensstil im Shop: Glas Eis (Preis wie in src/api/garderobe.ts)
insert into public.shop_preise (gegenstand, kategorie, quelle, preis) values
  ('namen-glas-eis', 'namen', 'shop', 400)
on conflict (gegenstand) do update set kategorie = excluded.kategorie, quelle = excluded.quelle, preis = excluded.preis;
