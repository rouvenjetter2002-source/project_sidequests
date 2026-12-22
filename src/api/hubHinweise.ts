/*
  Hinweise auf der Klassenkarte («Meine Klassen»): was gerade wichtig ist, höchstens zwei pro Klasse.
  Die Datenbank wählt aus (hub_klassen_hinweise), hier entstehen Text und Weg.
*/
import { supabase } from './supabase'
import { lernzielTitel } from './protokoll'

export type HinweisArt = 'kontrolle' | 'fehler' | 'pause'
export interface HinweisZeile {
  klasse_id: string
  art: HinweisArt
  /** Anzahl Lernkontrollen (kontrolle) oder Kinder (fehler, pause) */
  anzahl: number
  /** Kinder in der Klasse */
  von: number
  /** Lektion (kontrolle) oder Vorlage (fehler) */
  ziel: string | null
  kinder: string[]
}
export interface KlassenHinweis {
  art: HinweisArt
  text: string
  /** Weg innerhalb der Klasse */
  pfad: string
  frage: Record<string, string>
}

export const HINWEISE_MAX = 2
const REIHENFOLGE: HinweisArt[] = ['kontrolle', 'fehler', 'pause']

function hinweisAus(z: HinweisZeile): KlassenHinweis | null {
  if (z.art === 'kontrolle') {
    return { art: z.art, text: z.anzahl === 1 ? '1 neue Lernkontrolle' : `${z.anzahl} neue Lernkontrollen`, pfad: 'fortschritt', frage: z.ziel ? { lektion: z.ziel } : {} }
  }
  if (z.art === 'fehler') {
    const titel = lernzielTitel({ vorlage: z.ziel ?? '' })
    return { art: z.art, text: titel ? `Viele Fehler bei «${titel}»` : 'Viele Fehler bei derselben Aufgabe', pfad: 'aufgaben', frage: z.ziel ? { vorlage: z.ziel } : {} }
  }
  if (z.art === 'pause') {
    const text = z.anzahl >= z.von && z.von > 1 ? 'Seit 7 Tagen hat niemand geübt' : `${z.anzahl} Schüler ${z.anzahl === 1 ? 'hat' : 'haben'} 7 Tage nicht geübt`
    return { art: z.art, text, pfad: 'aktivitaet', frage: { status: 'pause' } }
  }
  return null
}

/** Pro Klasse die wichtigsten Hinweise: zuerst Lernkontrollen, dann Fehler, dann Kinder ohne Übung */
export function hinweiseProKlasse(zeilen: HinweisZeile[]): Map<string, KlassenHinweis[]> {
  const pro = new Map<string, KlassenHinweis[]>()
  for (const art of REIHENFOLGE) {
    for (const z of zeilen.filter((x) => x.art === art && x.anzahl > 0)) {
      const liste = pro.get(z.klasse_id) ?? []
      const h = hinweisAus(z)
      if (h && liste.length < HINWEISE_MAX) pro.set(z.klasse_id, [...liste, h])
    }
  }
  return pro
}

async function zeilenLaden(): Promise<HinweisZeile[]> {
  const { data, error } = await supabase().rpc('hub_klassen_hinweise')
  if (error) throw new Error('Die Hinweise konnten nicht geladen werden.')
  return (data as HinweisZeile[] | null) ?? []
}
export async function hubHinweiseLaden(): Promise<Map<string, KlassenHinweis[]>> {
  return hinweiseProKlasse(await zeilenLaden())
}
/** Kinder einer Klasse, die 7 Tage nicht geübt haben (Ferien zählen nicht) */
export async function hubPauseKinderLaden(klasseId: string): Promise<Set<string>> {
  return new Set((await zeilenLaden()).find((z) => z.klasse_id === klasseId && z.art === 'pause')?.kinder ?? [])
}
/** Der Reiter wurde geöffnet: Ab jetzt zählt nur Neues. Klappt es nicht, bleibt der Hinweis einfach stehen. */
export async function hubHinweisGesehen(klasseId: string, art: 'kontrolle' | 'fehler'): Promise<void> {
  await supabase().rpc('hub_hinweis_gesehen', { p_klasse: klasseId, p_art: art })
}
