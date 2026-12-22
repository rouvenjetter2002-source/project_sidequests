-- Stern-Effekte «Feuerwerk», «Münzregen», «Blitzschlag» und «Schwarzes Loch». Preise nur hier in der Datenbank.
insert into public.shop_preise (gegenstand, kategorie, quelle, preis) values
  ('effekt-feuerwerk', 'effekt', 'shop', 6000),
  ('effekt-muenzregen', 'effekt', 'shop', 8000),
  ('effekt-blitzschlag', 'effekt', 'shop', 20000),
  ('effekt-schwarzes-loch', 'effekt', 'shop', 90000)
on conflict (gegenstand) do update set kategorie = excluded.kategorie, quelle = excluded.quelle, preis = excluded.preis;
