/* Neuer Lehrer-Hub: Klassen der angemeldeten Lehrperson (Supabase). */
import { supabase } from './supabase'
import type { Schulstufe } from './hubPassend'

export interface HubKlasse {
  id: string
  name: string
  /** Code für die Anmeldung der Kinder, z. B. K7F3QA */
  code: string
  /** Anzahl Kinder in der Klasse */
  anzahlSchueler: number
}

export const KLASSENNAME_MAX = 20

/** Leerzeichen am Rand weg, mehrere Leerzeichen zu einem */
export function klassennameBereinigen(name: string): string {
  return name.trim().replace(/\s+/g, ' ')
}

/** Fehlertext für einen Klassennamen, oder null, wenn er passt */
export function klassennameFehler(name: string): string | null {
  const n = klassennameBereinigen(name)
  if (n.length === 0) return 'Bitte gib einen Namen ein.'
  if (n.length > KLASSENNAME_MAX) return `Der Name darf höchstens ${KLASSENNAME_MAX} Zeichen haben.`
  return null
}

/** Klassen alphabetisch, Zahlen richtig sortiert (4b vor 10a) */
export function klassenSortieren<T extends { name: string }>(liste: T[]): T[] {
  return [...liste].sort((a, b) => a.name.localeCompare(b.name, 'de-CH', { numeric: true, sensitivity: 'base' }))
}

function meldung(fehler: { code?: string; message?: string }): string {
  if (fehler.code === '23505') return 'Du hast schon eine Klasse mit diesem Namen.'
  if (fehler.code === '23514') return `Der Name muss 1 bis ${KLASSENNAME_MAX} Zeichen haben.`
  if (/fetch/i.test(fehler.message ?? '')) return 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
  return 'Etwas hat nicht geklappt. Bitte versuche es nochmals.'
}

interface Zeile {
  id: string
  name: string
  code: string
  /** Von Supabase mitgezählt: Anzahl Kinder in der Klasse */
  klassen_schueler?: { count: number }[]
}

const SPALTEN = 'id, name, code, klassen_schueler(count)'

function zuKlasse(z: Zeile): HubKlasse {
  return { id: z.id, name: z.name, code: z.code, anzahlSchueler: z.klassen_schueler?.[0]?.count ?? 0 }
}

export async function hubKlassenLaden(): Promise<HubKlasse[]> {
  const { data, error } = await supabase().from('klassen').select(SPALTEN)
  if (error) throw new Error(meldung(error))
  return klassenSortieren((data as Zeile[]).map(zuKlasse))
}

export async function hubKlasseLaden(id: string): Promise<HubKlasse | null> {
  const { data, error } = await supabase().from('klassen').select(SPALTEN).eq('id', id).maybeSingle()
  if (error) {
    /* Ungültige Adresse (keine gültige Kennung): wie «nicht gefunden» behandeln */
    if (error.code === '22P02') return null
    throw new Error(meldung(error))
  }
  return data ? zuKlasse(data as Zeile) : null
}

/** Neue Klasse mit den Standard-Einstellungen der Schulstufe */
export async function hubKlasseErstellen(name: string, stufe: Schulstufe): Promise<void> {
  const fehler = klassennameFehler(name)
  if (fehler) throw new Error(fehler)
  const { error } = await supabase().rpc('hub_klasse_erstellen', { p_name: klassennameBereinigen(name), p_stufe: stufe })
  if (error) throw new Error(meldung(error))
}

export async function hubKlasseUmbenennen(id: string, name: string): Promise<void> {
  const fehler = klassennameFehler(name)
  if (fehler) throw new Error(fehler)
  const { error } = await supabase().from('klassen').update({ name: klassennameBereinigen(name) }).eq('id', id)
  if (error) throw new Error(meldung(error))
}

export async function hubKlasseLoeschen(id: string): Promise<void> {
  const { error } = await supabase().from('klassen').delete().eq('id', id)
  if (error) throw new Error(meldung(error))
}
