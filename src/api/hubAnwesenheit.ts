/*
  Anwesenheit und Zeitraum für die Ansicht «Aktivität».
  Online: Seite sichtbar und in den letzten 3 Minuten etwas gemacht. Inaktiv: 3 bis 10 Minuten ohne Eingabe
  oder Seite im Hintergrund. Offline: geschlossen, abgemeldet oder länger als 10 Minuten nichts.
*/
import { supabase } from './supabase'
import type { AktivitaetEintrag, AktivitaetArt } from './hubAktivitaet'

export type Anwesenheit = 'online' | 'inaktiv' | 'offline'

export interface AnwesenheitFelder {
  /** Letztes Lebenszeichen der Seite */
  onlineAm: string | null
  /** Letzte Eingabe (alte Seiten melden das noch nicht: dann gilt das Lebenszeichen) */
  interaktionAm?: string | null
  sichtbar?: boolean | null
  abgemeldet?: boolean
}

/** Die Seite meldet sich alle 30 Sekunden; bleibt das so lange aus, ist sie zu */
const STILL_MS = 150_000
export const INAKTIV_MS = 3 * 60_000
export const OFFLINE_MS = 10 * 60_000

export function anwesenheit(f: AnwesenheitFelder | undefined, jetzt: Date = new Date()): Anwesenheit {
  if (!f?.onlineAm || f.abgemeldet) return 'offline'
  if (jetzt.getTime() - Date.parse(f.onlineAm) > STILL_MS) return 'offline'
  const ruhe = jetzt.getTime() - Date.parse(f.interaktionAm ?? f.onlineAm)
  if (ruhe > OFFLINE_MS) return 'offline'
  return f.sichtbar === false || ruhe > INAKTIV_MS ? 'inaktiv' : 'online'
}

export interface Praesenz extends AnwesenheitFelder {
  /** Was gerade läuft, z. B. «Brüche – Level 3 – Aufgabe 5/10» */
  tut: string | null
  /** Wann zuletzt da */
  zuletzt: string | null
}

export const PRAESENZ_SPALTEN = 'id, zuletzt_aktiv, online_am, interaktion_am, seite_sichtbar, abgemeldet, tut'

export interface PraesenzZeile {
  id: string
  zuletzt_aktiv: string | null
  online_am: string | null
  interaktion_am?: string | null
  seite_sichtbar?: boolean | null
  abgemeldet?: boolean
  tut?: string | null
}

export function praesenzAus(z: PraesenzZeile): Praesenz {
  const zuletzt = [z.zuletzt_aktiv, z.online_am].filter((x): x is string => !!x).sort((a, b) => Date.parse(b) - Date.parse(a))[0] ?? null
  return { onlineAm: z.online_am, interaktionAm: z.interaktion_am, sichtbar: z.seite_sichtbar, abgemeldet: z.abgemeldet, tut: z.tut ?? null, zuletzt }
}

/** Alle eigenen Schüler: Kennung → Anwesenheit */
export async function hubPraesenzLaden(): Promise<Map<string, Praesenz>> {
  const { data, error } = await supabase().from('schueler').select(PRAESENZ_SPALTEN)
  if (error) throw new Error('Die letzte Aktivität konnte nicht geladen werden.')
  return new Map(((data as unknown as PraesenzZeile[] | null) ?? []).map((z) => [z.id, praesenzAus(z)]))
}

/* ---------- Zeitraum ---------- */
export type ZeitraumWahl = 'jetzt45' | 'heute' | 'woche' | 'eigen'

/** Anfang und Ende. `von` und `bis` (JJJJ-MM-TT) nur bei «eigen». null: Eingabe fehlt oder ist verkehrt. */
export function zeitraumGrenzen(wahl: ZeitraumWahl, jetzt: Date = new Date(), von = '', bis = ''): { von: Date; bis: Date } | null {
  const tag = (d: Date, plus = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + plus)
  if (wahl === 'jetzt45') return { von: new Date(jetzt.getTime() - 45 * 60_000), bis: tag(jetzt, 1) }
  if (wahl === 'heute') return { von: tag(jetzt), bis: tag(jetzt, 1) }
  if (wahl === 'woche') return { von: tag(jetzt, -6), bis: tag(jetzt, 1) }
  const a = new Date(`${von}T00:00:00`)
  const b = new Date(`${bis}T00:00:00`)
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime()) || a > b) return null
  return { von: a, bis: tag(b, 1) }
}

export interface ZeitraumEintrag extends AktivitaetEintrag {
  stufe: number | null
  sekunden: number | null
}

/** Alles Geübte der Klasse im Zeitraum (ohne Coins), das Neuste zuerst */
export async function hubZeitraumLaden(klasseId: string, von: Date, bis: Date): Promise<ZeitraumEintrag[]> {
  const { data, error } = await supabase().rpc('hub_aktivitaet_zeitraum', { p_klasse: klasseId, p_von: von.toISOString(), p_bis: bis.toISOString() })
  if (error) throw new Error('Die Aktivität konnte nicht geladen werden. Bitte versuche es nochmals.')
  type Zeile = {
    schueler_id: string; zeit: string; art: AktivitaetArt; thema: string | null; lektion: string | null
    richtig: number | null; gesamt: number | null; stern: boolean | null; stufe: number | null; sekunden: number | null
    gegner: string | null; ausgang: AktivitaetEintrag['ausgang']
  }
  return ((data as Zeile[] | null) ?? []).map(({ schueler_id, stern, ...z }) => ({
    ...z, schuelerId: schueler_id, stern: stern === true, lernziel: null, betrag: null, grund: null, bemerkung: null,
  }))
}

/** Pro Schüler: die letzte Übung und die Anzahl Übungsrunden. Die Liste kommt das Neuste zuerst. */
export function proSchueler(eintraege: ZeitraumEintrag[]): Map<string, { letzte: ZeitraumEintrag; runden: number }> {
  const karte = new Map<string, { letzte: ZeitraumEintrag; runden: number }>()
  for (const e of eintraege) {
    const z = karte.get(e.schuelerId) ?? { letzte: e, runden: 0 }
    if (e.art === 'solo') z.runden++
    karte.set(e.schuelerId, z)
  }
  return karte
}

/**
 * Welche gemerkten Aufgaben (nicht auf Anhieb gelöst) zu dieser Runde gehören.
 * Die Aufgaben werden während der Runde gespeichert, die Runde am Schluss.
 */
export function aufgabenZurRunde<P extends { art: string; thema: string; zeit: string }>(
  protokoll: P[],
  runde: { art: string; thema: string | null; lektion: string | null; zeit: string; sekunden?: number | null },
  alle: { art: string; thema: string | null; zeit: string }[],
): P[] {
  const ende = Date.parse(runde.zeit) + 60_000
  if (runde.art === 'kontrolle') {
    return protokoll.filter((p) => p.art === 'kontrolle' && p.thema === runde.lektion && Math.abs(Date.parse(p.zeit) - Date.parse(runde.zeit)) < 120_000)
  }
  if (runde.art !== 'solo') return []
  const davor = alle
    .filter((r) => r.art === 'solo' && r.thema === runde.thema && Date.parse(r.zeit) < Date.parse(runde.zeit))
    .reduce((max, r) => Math.max(max, Date.parse(r.zeit)), 0)
  /* höchstens so weit zurück, wie die Runde gedauert hat (unbekannt: eine halbe Stunde) */
  const beginn = Math.max(davor + 1000, Date.parse(runde.zeit) - ((runde.sekunden ?? 1800) + 120) * 1000)
  return protokoll.filter((p) => p.art === 'solo' && p.thema === runde.thema && Date.parse(p.zeit) >= beginn && Date.parse(p.zeit) <= ende)
}
