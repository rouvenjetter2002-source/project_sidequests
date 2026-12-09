-- Das alte Duell gegen den Computer-Gegner gibt es nicht mehr: Es gilt nur noch das Live-Duell (live_duelle).
-- Die alte Tabelle «duelle» und ihre drei Funktionen werden entfernt.
drop function if exists public.hub_duell_starten(uuid, text, text, int);
drop function if exists public.hub_duell_wuerfeln(uuid, int);
drop function if exists public.hub_duell_beenden(uuid, int);
drop table if exists public.duelle;
