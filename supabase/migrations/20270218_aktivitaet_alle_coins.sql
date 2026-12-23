-- Verlauf eines Schülers («Alle Aktivitäten»): Auch Coins aus Quests, Truhen und dem Live-Quiz erscheinen.
-- Bisher fehlten sie, darum stimmte die Summe im Verlauf nicht mit den Coins überein.
CREATE OR REPLACE FUNCTION public.aktivitaet_von(p_klasse uuid)
 RETURNS TABLE(schueler_id uuid, zeit timestamp with time zone, art text, thema text, lektion text, lernziel text, richtig integer, gesamt integer, stern boolean, gegner text, ausgang text, betrag integer, grund text, bemerkung text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with kinder as (select ks.schueler_id from public.klassen_schueler ks where ks.klasse_id = p_klasse),
  namen as (select s.id, s.vorname || ' ' || s.initial || '.' as name from public.schueler s)
  -- Solo-Runden
  select r.schueler_id, r.erstellt_am, 'solo'::text, r.thema, null::text, null::text, r.richtig, r.gesamt, r.stern, null::text, null::text, null::int, null::text, null::text
    from public.runden r where r.schueler_id in (select k.schueler_id from kinder k)
  union all
  -- Lektionen
  select e.schueler_id, e.zeit, e.art, null, e.lektion, e.lernziel, e.richtig, e.gesamt, null, null, null, null, null, null
    from public.lektion_ereignisse e where e.schueler_id in (select k.schueler_id from kinder k)
  union all
  -- Live-Duelle, je eine Zeile pro beteiligtes Kind
  select x.kind, l.beendet, 'duell', l.thema, null, null, x.meine, x.andere, null, n.name,
         case when l.ausgang = 'gleich' then 'gleich' when l.ausgang = x.rolle then 'gewonnen' else 'verloren' end,
         case when l.ausgang = x.rolle then l.coins else null end, null, null
    from public.live_duelle l
    cross join lateral (values
      (l.herausforderer_id, l.gegner_id, 'herausforderer', l.punkte_h, l.punkte_g),
      (l.gegner_id, l.herausforderer_id, 'gegner', l.punkte_g, l.punkte_h)
    ) as x(kind, anderes, rolle, meine, andere)
    left join namen n on n.id = x.anderes
    where l.status = 'fertig' and l.beendet is not null and x.kind in (select k.schueler_id from kinder k)
  union all
  -- Coins (Duell-Coins stehen schon beim Duell)
  select b.schueler_id, b.zeit, 'coins', null, null, null, null, null, null, null, null, b.betrag, b.grund, b.bemerkung
    from public.coins_buchungen b
    where b.grund in ('aufgaben', 'kauf', 'lehrperson', 'hinweis', 'quiz', 'quest', 'truhe') and b.schueler_id in (select k.schueler_id from kinder k)
$function$
;
