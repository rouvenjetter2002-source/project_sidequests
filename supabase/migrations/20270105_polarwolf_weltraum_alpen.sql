-- Neue Gegenstände: Figur «Polarwolf» (episch), Hintergründe «Weltraum» (episch) und «Alpen» (selten). Preise nur hier in der Datenbank.
insert into public.shop_preise (gegenstand, kategorie, quelle, preis) values
  ('figur-polarwolf', 'figur', 'shop', 20000),
  ('hintergrund-weltraum', 'hintergrund', 'shop', 30000),
  ('hintergrund-alpen', 'hintergrund', 'shop', 7500)
on conflict (gegenstand) do update set kategorie = excluded.kategorie, quelle = excluded.quelle, preis = excluded.preis;
