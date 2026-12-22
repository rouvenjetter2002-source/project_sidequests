/* Neuer Lehrer-Hub: Grundkurse, eigene Kurse der Lehrperson und welche Kurse eine Klasse sieht (Supabase). */
import { supabase } from './supabase'
import type { KursFarbe } from './types'

/** Die 4 Grundkurse. Sie stehen fest im Programm und können nicht geändert werden. */
export const GRUNDKURSE = [
  { id: 'mathe', name: 'Mathe', farbe: 'mathe' },
  { id: 'deutsch', name: 'Deutsch', farbe: 'deutsch' },
  { id: 'englisch', name: 'Englisch', farbe: 'englisch' },
  { id: 'franzoesisch', name: 'Französisch', farbe: 'franzoesisch' },
] as const satisfies readonly { id: string; name: string; farbe: KursFarbe }[]

export type GrundkursId = (typeof GRUNDKURSE)[number]['id']

/** Farben, die eigene Kurse haben können (nicht die Farben der Grundkurse) */
export const EIGENE_KURSFARBEN = [
  { id: 'tuerkis', name: 'Türkis' },
  { id: 'rosa', name: 'Rosa' },
  { id: 'gold', name: 'Gold' },
  { id: 'rot', name: 'Rot' },
  { id: 'indigo', name: 'Indigo' },
  { id: 'oliv', name: 'Oliv' },
] as const satisfies readonly { id: KursFarbe; name: string }[]

export type EigeneKursFarbe = (typeof EIGENE_KURSFARBEN)[number]['id']

/** Farbe eines eigenen Kurses: ein Name aus der Liste oder ein HEX-Code */
export type KursFarbWert = EigeneKursFarbe | `#${string}`

export interface HubKurs {
  id: string
  name: string
  farbe: KursFarbWert
  /** Nur beim unsichtbaren Begleit-Kurs: Seine Themen erscheinen in diesem Grundkurs */
  grundkurs?: GrundkursId | null
}

/** Welche Kurse eine Klasse sieht */
export interface KlassenKurse {
  grundkurse: GrundkursId[]
  /** Kennungen der eingeschalteten eigenen Kurse */
  kurse: string[]
}

/** Ein Kurs, der in einer Klasse ein- oder ausgeschaltet wird */
export type KursWahl = { grundkurs: GrundkursId } | { kursId: string }

export const KURSNAME_MAX = 30

export function kursnameBereinigen(name: string): string {
  return name.trim().replace(/\s+/g, ' ')
}

/** Fehlertext für einen Kursnamen, oder null, wenn er passt */
export function kursnameFehler(name: string): string | null {
  const n = kursnameBereinigen(name)
  if (n.length === 0) return 'Bitte gib einen Namen ein.'
  if (n.length > KURSNAME_MAX) return `Der Name darf höchstens ${KURSNAME_MAX} Zeichen haben.`
  if (GRUNDKURSE.some((g) => g.name.toLocaleLowerCase('de-CH') === n.toLocaleLowerCase('de-CH')))
    return 'So heisst schon ein Grundkurs. Wähle einen anderen Namen.'
  return null
}

/** Kurse alphabetisch */
export function kurseSortieren<T extends { name: string }>(liste: T[]): T[] {
  return [...liste].sort((a, b) => a.name.localeCompare(b.name, 'de-CH', { numeric: true, sensitivity: 'base' }))
}

function meldung(fehler: { code?: string; message?: string }): string {
  if (fehler.code === '23505') return 'Du hast schon einen Kurs mit diesem Namen.'
  if (fehler.code === '23514') return `Der Name muss 1 bis ${KURSNAME_MAX} Zeichen haben.`
  if (/fetch/i.test(fehler.message ?? '')) return 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
  return 'Etwas hat nicht geklappt. Bitte versuche es nochmals.'
}

export async function hubKurseLaden(): Promise<HubKurs[]> {
  /* Die unsichtbaren Begleit-Kurse (eigene Themen in Grundkursen) gehören nicht in diese Liste */
  const { data, error } = await supabase().from('kurse').select('id, name, farbe').is('grundkurs', null)
  if (error) throw new Error(meldung(error))
  return kurseSortieren(data as HubKurs[])
}

export async function hubKursErstellen(name: string, farbe: KursFarbWert): Promise<HubKurs> {
  const fehler = kursnameFehler(name)
  if (fehler) throw new Error(fehler)
  const { data, error } = await supabase()
    .from('kurse')
    .insert({ name: kursnameBereinigen(name), farbe })
    .select('id, name, farbe')
    .single()
  if (error) throw new Error(meldung(error))
  return data as HubKurs
}

export async function hubKursAendern(id: string, name: string, farbe: KursFarbWert): Promise<void> {
  const fehler = kursnameFehler(name)
  if (fehler) throw new Error(fehler)
  const { error } = await supabase().from('kurse').update({ name: kursnameBereinigen(name), farbe }).eq('id', id)
  if (error) throw new Error(meldung(error))
}

/** Eigene Farben der Grundkurse, die die Lehrperson für alle ihre Klassen eingestellt hat (nur geänderte stehen drin) */
export async function hubGrundkursFarbenLaden(): Promise<Partial<Record<GrundkursId, `#${string}`>>> {
  const { data, error } = await supabase().from('lehrer_fachfarben').select('fach_id, farbe')
  if (error) throw new Error(meldung(error))
  const karte: Partial<Record<GrundkursId, `#${string}`>> = {}
  for (const z of (data ?? []) as { fach_id: GrundkursId; farbe: `#${string}` }[]) karte[z.fach_id] = z.farbe
  return karte
}

/** Farbe eines Grundkurses einstellen; null stellt die Standardfarbe wieder her */
export async function hubGrundkursFarbeSetzen(id: GrundkursId, farbe: `#${string}` | null): Promise<void> {
  const db = supabase()
  if (farbe === null) {
    const { error } = await db.from('lehrer_fachfarben').delete().eq('fach_id', id)
    if (error) throw new Error(meldung(error))
    return
  }
  const { data: nutzer } = await db.auth.getUser()
  const lehrpersonId = nutzer.user?.id
  if (!lehrpersonId) throw new Error('Bitte melde dich neu an.')
  const { error } = await db.from('lehrer_fachfarben').upsert({ lehrperson_id: lehrpersonId, fach_id: id, farbe })
  if (error) throw new Error(meldung(error))
}

export async function hubKursLoeschen(id: string): Promise<void> {
  const { error } = await supabase().from('kurse').delete().eq('id', id)
  if (error) throw new Error(meldung(error))
}

export async function hubKlassenKurseLaden(klasseId: string): Promise<KlassenKurse> {
  const { data, error } = await supabase().from('klassen_kurse').select('grundkurs, kurs_id').eq('klasse_id', klasseId)
  if (error) throw new Error(meldung(error))
  const zeilen = data as { grundkurs: GrundkursId | null; kurs_id: string | null }[]
  return {
    grundkurse: zeilen.flatMap((z) => (z.grundkurs ? [z.grundkurs] : [])),
    kurse: zeilen.flatMap((z) => (z.kurs_id ? [z.kurs_id] : [])),
  }
}

/** Schaltet einen Kurs für eine Klasse ein oder aus */
export async function hubKursSchalten(klasseId: string, wahl: KursWahl, an: boolean): Promise<void> {
  const spalte = 'grundkurs' in wahl ? { grundkurs: wahl.grundkurs } : { kurs_id: wahl.kursId }
  if (an) {
    const { error } = await supabase()
      .from('klassen_kurse')
      .insert({ klasse_id: klasseId, ...spalte })
    /* Schon eingeschaltet (zum Beispiel in einem zweiten Fenster): ist in Ordnung */
    if (error && error.code !== '23505') throw new Error(meldung(error))
    return
  }
  const abfrage = supabase().from('klassen_kurse').delete().eq('klasse_id', klasseId)
  const { error } = 'grundkurs' in wahl ? await abfrage.eq('grundkurs', wahl.grundkurs) : await abfrage.eq('kurs_id', wahl.kursId)
  if (error) throw new Error(meldung(error))
}

/** Ein eigener Kurs, oder null, wenn es ihn nicht gibt (oder er einer anderen Lehrperson gehört) */
export async function hubKursLaden(id: string): Promise<HubKurs | null> {
  const { data, error } = await supabase().from('kurse').select('id, name, farbe, grundkurs').eq('id', id).maybeSingle()
  if (error) {
    if (error.code === '22P02') return null
    throw new Error(meldung(error))
  }
  return (data as HubKurs | null) ?? null
}

/** Der unsichtbare Kurs mit den eigenen Themen dieses Grundkurses. Wird angelegt, wenn es ihn noch nicht gibt. */
export async function hubBegleitkursHolen(grundkurs: GrundkursId): Promise<string> {
  const { data, error } = await supabase().rpc('hub_begleitkurs', { p_grundkurs: grundkurs })
  if (error) throw new Error(meldung(error))
  return data as string
}

/** Eigene Themen der Lehrperson in einem Grundkurs (leer, wenn es noch keine gibt). Legt nichts an. */
export async function hubEigeneGrundkursThemen(grundkurs: GrundkursId): Promise<{ id: string; name: string; anzahlAufgaben: number }[]> {
  const { data, error } = await supabase().from('kurse').select('id').eq('grundkurs', grundkurs).maybeSingle()
  if (error) throw new Error(meldung(error))
  if (!data) return []
  const { data: themen, error: fehler } = await supabase()
    .from('themen')
    .select('id, name, aufgaben(count)')
    .eq('kurs_id', (data as { id: string }).id)
    .order('reihenfolge')
    .order('erstellt_am')
  if (fehler) throw new Error(meldung(fehler))
  return (themen as { id: string; name: string; aufgaben?: { count: number }[] }[]).map((t) => ({ id: t.id, name: t.name, anzahlAufgaben: t.aufgaben?.[0]?.count ?? 0 }))
}
