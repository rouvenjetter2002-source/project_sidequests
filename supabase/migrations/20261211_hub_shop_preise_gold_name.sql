-- Neuer Namensstil im Shop: Gold (Preis wie in src/api/garderobe.ts)
insert into public.shop_preise (gegenstand, kategorie, quelle, preis) values
  ('namen-gold-metall', 'namen', 'shop', 800)
on conflict (gegenstand) do update set kategorie = excluded.kategorie, quelle = excluded.quelle, preis = excluded.preis;
