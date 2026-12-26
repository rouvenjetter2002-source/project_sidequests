/* Prüfungen im Lehrer-Hub: starten, zuschauen, korrigieren, zurückgeben, löschen. Die Fragen selbst stehen in pruefungFragen.ts. */
import { supabase } from './supabase'
import type { Niveau } from './types'
import type { ProFrage, PruefungFrage, PruefungLoesung } from './pruefung'

export interface HubPruefung {
  id: string
  vorlage: string
  titel: string
  minuten: number
  tabHinweis: boolean
  gestartet: string
  beendet: string | null
  zurueck: string | null
  loeschenAb: string
  kinder: number
  abgegeben: number
}
export interface HubPruefungBlatt {
  schuelerId: string
  vorname: string
  initial: string
  niveau: Niveau
  fragen: PruefungFrage[]
  loesungen: PruefungLoesung[]
  antworten: ProFrage<string>
  angefangen: string | null
  abgegeben: string | null
  restSekunden: number
  wegAnzahl: number
  wegSekunden: number
  punkte: ProFrage<number>
  kommentare: ProFrage<string>
}
export interface NeuesBlatt { schuelerId: string; niveau: Niveau; fragen: PruefungFrage[]; loesungen: PruefungLoesung[] }
export type PruefungAktion = 'beenden' | 'mehrzeit' | 'zurueck' | 'verstecken' | 'loeschen'

export async function hubPruefungenLaden(klasseId: string): Promise<HubPruefung[]> {
  const { data, error } = await supabase().rpc('hub_pruefungen', { p_klasse: klasseId })
  if (error) throw new Error('Die Prüfungen konnten nicht geladen werden.')
  return ((data ?? []) as Record<string, never>[]).map((z) => ({
    id: z.id, vorlage: z.vorlage, titel: z.titel, minuten: z.minuten, tabHinweis: z.tab_hinweis, gestartet: z.gestartet,
    beendet: z.beendet, zurueck: z.zurueck, loeschenAb: z.loeschen_ab, kinder: z.kinder, abgegeben: z.abgegeben,
  }))
}

export async function hubPruefungBlaetterLaden(pruefungId: string): Promise<HubPruefungBlatt[]> {
  const { data, error } = await supabase().rpc('hub_pruefung_blaetter', { p_pruefung: pruefungId })
  if (error) throw new Error('Die Antworten konnten nicht geladen werden.')
  return ((data ?? []) as Record<string, never>[]).map((z) => ({
    schuelerId: z.schueler_id, vorname: z.vorname, initial: z.initial, niveau: z.niveau, fragen: z.fragen, loesungen: z.loesungen, antworten: z.antworten,
    angefangen: z.angefangen, abgegeben: z.abgegeben, restSekunden: z.rest_sekunden ?? 0, wegAnzahl: z.weg_anzahl, wegSekunden: z.weg_sekunden, punkte: z.punkte, kommentare: z.kommentare,
  }))
}

export async function hubPruefungStarten(klasseId: string, p: { vorlage: string; titel: string; minuten: number; tabHinweis: boolean }, blaetter: NeuesBlatt[]): Promise<string> {
  const { data, error } = await supabase().rpc('hub_pruefung_starten', {
    p_klasse: klasseId, p_vorlage: p.vorlage, p_titel: p.titel, p_minuten: p.minuten, p_tab_hinweis: p.tabHinweis,
    p_blaetter: blaetter.map((b) => ({ schueler_id: b.schuelerId, niveau: b.niveau, fragen: b.fragen, loesungen: b.loesungen })),
  })
  if (error) throw new Error('Die Prüfung konnte nicht gestartet werden. Bitte versuche es nochmals.')
  return data as string
}

export async function hubPruefungKorrigieren(pruefungId: string, schuelerId: string, punkte: ProFrage<number>, kommentare: ProFrage<string>): Promise<void> {
  const { error } = await supabase().rpc('hub_pruefung_korrigieren', { p_pruefung: pruefungId, p_kind: schuelerId, p_punkte: punkte, p_kommentare: kommentare })
  if (error) throw new Error('Die Korrektur konnte nicht gespeichert werden. Prüfe das Internet.')
}

export async function hubPruefungAktion(pruefungId: string, aktion: PruefungAktion): Promise<void> {
  const { error } = await supabase().rpc('hub_pruefung_aktion', { p_pruefung: pruefungId, p_aktion: aktion })
  if (error) throw new Error('Das hat nicht geklappt. Bitte versuche es nochmals.')
}

export async function hubPruefungOeffnen(pruefungId: string, schuelerId: string): Promise<void> {
  const { error } = await supabase().rpc('hub_pruefung_oeffnen', { p_pruefung: pruefungId, p_kind: schuelerId })
  if (error) throw new Error('Das hat nicht geklappt. Bitte versuche es nochmals.')
}
