-- Preise nach der Liste der Lehrperson (10.12.2026). Ab jetzt stehen die Preise nur noch hier in der Datenbank;
-- der Shop liest sie aus der Tabelle shop_preise. Preise ändern: in Supabase unter Table Editor → shop_preise.
insert into public.shop_preise (gegenstand, kategorie, quelle, preis) values
  ('figur-katze', 'figur', 'shop', 500),
  ('figur-roboter', 'figur', 'shop', 500),
  ('figur-steingolem', 'figur', 'shop', 30000),
  ('figur-adler', 'figur', 'shop', 100000),
  ('fortschritt-weg', 'fortschritt', 'shop', 2000),
  ('hintergrund-wiese', 'hintergrund', 'shop', 500),
  ('hintergrund-strand', 'hintergrund', 'shop', 1000),
  ('hintergrund-stadt', 'hintergrund', 'shop', 5000),
  ('hintergrund-wald', 'hintergrund', 'shop', 7500),
  ('hintergrund-eishoehle', 'hintergrund', 'shop', 5000),
  ('hintergrund-tiefsee', 'hintergrund', 'shop', 25000),
  ('hintergrund-himmelstor', 'hintergrund', 'shop', 30000),
  ('hintergrund-duenen', 'hintergrund', 'shop', 35000),
  ('hintergrund-uhrwerk', 'hintergrund', 'shop', 80000),
  ('hintergrund-sturm', 'hintergrund', 'shop', 100000),
  ('rahmen-glow', 'rahmen', 'shop', 5000),
  ('rahmen-gold', 'rahmen', 'shop', 7500),
  ('rahmen-glas', 'rahmen', 'shop', 10000),
  ('rahmen-bild', 'rahmen', 'shop', 25000),
  ('rahmen-prisma', 'rahmen', 'shop', 75000),
  ('effekt-konfetti', 'effekt', 'shop', 500)
on conflict (gegenstand) do update set kategorie = excluded.kategorie, quelle = excluded.quelle, preis = excluded.preis;

-- Preise sind nicht geheim: auch ohne Anmeldung lesbar (Beispiel-Kinder zum Ausprobieren)
create policy "preise_lesen_alle" on public.shop_preise for select to anon using (true);
grant select on public.shop_preise to anon;
