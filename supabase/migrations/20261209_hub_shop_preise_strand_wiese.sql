-- Neue Hintergründe im Shop: Strand und Wiese (Preise wie in src/api/garderobe.ts)
insert into public.shop_preise (gegenstand, kategorie, quelle, preis) values
  ('hintergrund-strand', 'hintergrund', 'shop', 400),
  ('hintergrund-wiese', 'hintergrund', 'shop', 150)
on conflict (gegenstand) do update set kategorie = excluded.kategorie, quelle = excluded.quelle, preis = excluded.preis;
