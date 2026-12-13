/* Neuer Lehrer-Hub: Fortschritt der Kinder pro Thema und wer Hilfe braucht (Supabase). */
import { supabase } from './supabase'
import type { Stufe } from './types'

export interface ThemenStandZeile {
  schuelerId: string
  thema: string
  sterne: number
  prozent: number
  /** Letzte Runde in diesem Thema (ISO-Zeit), oder null */
  zuletzt?: string | null
}

/** Warum ein Kind Hilfe braucht */
export type HilfeGrund = 'runden' | 'inaktiv'

export interface HilfeEintrag {
  klasseId: string
  schuelerId: string
  gruende: HilfeGrund[]
}

export const HILFE_TEXT: Record<HilfeGrund, string> = {
  runden: 'In einem Thema 3 Runden hintereinander ohne Stern',
  inaktiv: 'Seit 7 Tagen nicht mehr aktiv',
}

/** Stufe (1–7) und Prozent eines Kindes in einem Thema. Ohne Eintrag: Stufe 1, 0 %. */
export function standVon(zeilen: ThemenStandZeile[], schuelerId: string, thema: string): { stufe: Stufe; prozent: number } {
  const z = zeilen.find((x) => x.schuelerId === schuelerId && x.thema === thema)
  if (!z) return { stufe: 1, prozent: 0 }
  /* Thema fertig (100 %): die letzte geschaffte Stufe zeigen, nicht eine höhere, die es vielleicht gar nicht gibt */
  if (z.prozent >= 100) return { stufe: Math.min(7, Math.max(1, z.sterne)) as Stufe, prozent: 100 }
  return { stufe: Math.min(7, z.sterne + 1) as Stufe, prozent: z.prozent }
}

/** Anzahl Kinder pro Klasse, die Hilfe brauchen */
export function hilfeProKlasse(eintraege: HilfeEintrag[]): Map<string, number> {
  const anzahl = new Map<string, number>()
  for (const e of eintraege) anzahl.set(e.klasseId, (anzahl.get(e.klasseId) ?? 0) + 1)
  return anzahl
}

/** «Alles in Ordnung», «1 braucht Hilfe», «3 brauchen Hilfe» */
export function hilfeText(anzahl: number): string {
  if (anzahl === 0) return 'Alles in Ordnung'
  return anzahl === 1 ? '1 braucht Hilfe' : `${anzahl} brauchen Hilfe`
}

export interface RangZeile {
  rang: number
  id: string
  name: string
  sterne: number
}

/** Rangliste der Klasse nach Sternen (alle Themen zusammen). Gleich viele Sterne = gleicher Rang (1, 2, 2, 4). */
export function ranglisteAus(kinder: { id: string; name: string }[], zeilen: ThemenStandZeile[]): RangZeile[] {
  const summe = new Map<string, number>()
  for (const z of zeilen) summe.set(z.schuelerId, (summe.get(z.schuelerId) ?? 0) + z.sterne)
  const sortiert = kinder
    .map((k) => ({ id: k.id, name: k.name, sterne: summe.get(k.id) ?? 0 }))
    .sort((a, b) => b.sterne - a.sterne || a.name.localeCompare(b.name, 'de-CH'))
  const ergebnis: RangZeile[] = []
  sortiert.forEach((k, i) => {
    const vorher = ergebnis[i - 1]
    ergebnis.push({ ...k, rang: vorher && vorher.sterne === k.sterne ? vorher.rang : i + 1 })
  })
  return ergebnis
}

/** Letzte Aktivität eines Kindes: die jüngste Runde in irgendeinem Thema (oder null) */
export function letzteAktivitaet(zeilen: ThemenStandZeile[], schuelerId: string): string | null {
  let neu: string | null = null
  for (const z of zeilen) if (z.schuelerId === schuelerId && z.zuletzt && (!neu || z.zuletzt > neu)) neu = z.zuletzt
  return neu
}

/** «heute», «gestern», «vor 3 Tagen», «nie» */
export function vorTagenText(iso: string | null, jetzt: Date = new Date()): string {
  if (!iso) return 'noch nie'
  /* Kalendertage, nicht 24 Stunden: was gestern Abend war, ist heute Morgen «gestern» */
  const tag = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  const tage = Math.round((tag(jetzt) - tag(new Date(iso))) / 86_400_000)
  if (tage <= 0) return 'heute'
  if (tage === 1) return 'gestern'
  return `vor ${tage} Tagen`
}

function meldung(fehler: { message?: string }): string {
  if (/fetch/i.test(fehler.message ?? '')) return 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
  return 'Der Fortschritt konnte nicht geladen werden. Bitte versuche es nochmals.'
}

/** Stand aller Themen der genannten Kinder */
export async function hubThemenStandLaden(schuelerIds: string[]): Promise<ThemenStandZeile[]> {
  if (schuelerIds.length === 0) return []
  const { data, error } = await supabase()
    .from('themen_stand')
    .select('schueler_id, thema, sterne, prozent, zuletzt')
    .in('schueler_id', schuelerIds)
  if (error) throw new Error(meldung(error))
  return (data as { schueler_id: string; thema: string; sterne: number; prozent: number; zuletzt: string | null }[]).map((z) => ({
    schuelerId: z.schueler_id,
    thema: z.thema,
    sterne: z.sterne,
    prozent: z.prozent,
    zuletzt: z.zuletzt,
  }))
}

/** Alle Kinder der Lehrperson, die Hilfe brauchen (pro Klasse) */
export async function hubHilfeLaden(): Promise<HilfeEintrag[]> {
  const { data, error } = await supabase().rpc('hub_hilfe_liste')
  if (error) throw new Error(meldung(error))
  return (data as { klasse_id: string; schueler_id: string; gruende: HilfeGrund[] }[]).map((z) => ({
    klasseId: z.klasse_id,
    schuelerId: z.schueler_id,
    gruende: z.gruende,
  }))
}

/** Runden eines Kindes (alle Themen zusammen) */
export interface RundenStand {
  schuelerId: string
  runden: number
  richtig: number
  gesamt: number
  letzte: string | null
}

/** Ein häufiger Fehler der Klasse */
export interface FehlerZeile {
  schluessel: string
  /** Beispiel-Frage (bei Vorlagen mit wechselnden Zahlen: eine davon) */
  frage: string
  fach: string
  thema: string
  anzahl: number
  kinder: number
}

/** Anteil richtiger Antworten in Prozent (0, wenn noch nichts gespielt wurde) */
export function trefferProzent(r: Pick<RundenStand, 'richtig' | 'gesamt'>): number {
  return r.gesamt === 0 ? 0 : Math.round((r.richtig * 100) / r.gesamt)
}

export async function hubRundenStandLaden(klasseId: string): Promise<RundenStand[]> {
  const { data, error } = await supabase().rpc('hub_runden_stand', { p_klasse: klasseId })
  if (error) throw new Error(meldung(error))
  return (data as { schueler_id: string; runden: number; richtig: number; gesamt: number; letzte: string | null }[]).map((z) => ({
    schuelerId: z.schueler_id,
    runden: Number(z.runden),
    richtig: Number(z.richtig),
    gesamt: Number(z.gesamt),
    letzte: z.letzte,
  }))
}

export async function hubFehlerLaden(klasseId: string, limit = 8): Promise<FehlerZeile[]> {
  const { data, error } = await supabase().rpc('hub_fehler_haeufig', { p_klasse: klasseId, p_limit: limit })
  if (error) throw new Error(meldung(error))
  return (data as { schluessel: string; frage: string | null; fach: string; thema: string; anzahl: number; kinder: number }[]).map((z) => ({
    schluessel: z.schluessel,
    frage: z.frage ?? '',
    fach: z.fach,
    thema: z.thema,
    anzahl: Number(z.anzahl),
    kinder: Number(z.kinder),
  }))
}

/** Runden eines Kindes in einem Kurs (Fach). «ohneStern»: längste Serie von Runden ohne Stern in einem Thema des Kurses. */
export interface KursRundenStand extends RundenStand {
  fach: string
  ohneStern: number
}

export async function hubRundenProKursLaden(klasseId: string): Promise<KursRundenStand[]> {
  const { data, error } = await supabase().rpc('hub_runden_stand_kurs', { p_klasse: klasseId })
  if (error) throw new Error(meldung(error))
  return (data as { schueler_id: string; fach: string; runden: number; richtig: number; gesamt: number; letzte: string | null; ohne_stern: number }[]).map((z) => ({
    schuelerId: z.schueler_id,
    fach: z.fach,
    runden: Number(z.runden),
    richtig: Number(z.richtig),
    gesamt: Number(z.gesamt),
    letzte: z.letzte,
    ohneStern: Number(z.ohne_stern),
  }))
}
