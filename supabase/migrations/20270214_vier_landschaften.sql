-- Neue Hintergründe «Weizenfeld», «Herbstsee», «Wintertal» (gewöhnlich) und «Lavendelfeld» (selten). Preise nur hier in der Datenbank.
insert into public.shop_preise (gegenstand, kategorie, quelle, preis) values
  ('hintergrund-weizenfeld', 'hintergrund', 'shop', 500),
  ('hintergrund-herbstsee', 'hintergrund', 'shop', 1000),
  ('hintergrund-wintertal', 'hintergrund', 'shop', 1000),
  ('hintergrund-lavendelfeld', 'hintergrund', 'shop', 10000)
on conflict (gegenstand) do update set kategorie = excluded.kategorie, quelle = excluded.quelle, preis = excluded.preis;
