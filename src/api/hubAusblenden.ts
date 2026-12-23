/*
  Themen, einzelne Aufgaben und Gegenstände im Shop pro Klasse ausblenden (für die Kinder ganz unsichtbar).
  «objekt» ist bei eigenen Kursen die Kennung aus der Datenbank, bei Grundkursen die Kennung aus dem Programm.
*/
import { supabase } from './supabase'

/** Ein Thema ist in «Lernen» und in «Sidequests» getrennt ein- und ausgeschaltet */
export type ThemaBereich = 'lernen' | 'sidequests'
export type AusblendArt = ThemaBereich | 'aufgabe' | 'gegenstand' | 'material'
export interface Ausgeblendet {
  art: AusblendArt
  objekt: string
}

/** Für ein Kind kommt noch dazu, wie viele Sterne es pro Thema gibt (objekt «*» = alle Themen) */
export type KindZeile = Ausgeblendet | { art: 'thema'; objekt: string } | { art: 'sterne'; objekt: string; zahl: number } | { art: 'aus'; objekt: 'rangliste' | 'duelle' | 'lernen' }

export interface Mengen { lernen: Set<string>; sidequests: Set<string>; aufgaben: Set<string>; gegenstaende: Set<string>; sterne: Map<string, number> }

/** Zeilen aus der Datenbank → Mengen, damit man schnell nachsehen kann */
export function ausgeblendetMengen(zeilen: KindZeile[]): Mengen {
  return {
    /* «thema» ist die alte Meldung für beide Bereiche zusammen */
    lernen: new Set(zeilen.filter((z) => z.art === 'lernen' || z.art === 'thema').map((z) => z.objekt)),
    sidequests: new Set(zeilen.filter((z) => z.art === 'sidequests' || z.art === 'thema').map((z) => z.objekt)),
    aufgaben: new Set(zeilen.filter((z) => z.art === 'aufgabe').map((z) => z.objekt)),
    gegenstaende: new Set(zeilen.filter((z) => z.art === 'gegenstand').map((z) => z.objekt)),
    sterne: new Map(zeilen.flatMap((z) => (z.art === 'sterne' ? [[z.objekt, z.zahl] as [string, number]] : []))),
  }
}

function fehlerText(fehler: { message?: string }): string {
  return /fetch/i.test(fehler.message ?? '')
    ? 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.'
    : 'Etwas hat nicht geklappt. Bitte versuche es nochmals.'
}

/** Was ist in dieser Klasse ausgeblendet? */
export async function hubAusgeblendetKlasse(klasseId: string): Promise<Mengen> {
  const { data, error } = await supabase().from('klassen_ausgeblendet').select('art, objekt').eq('klasse_id', klasseId)
  if (error) throw new Error(fehlerText(error))
  return ausgeblendetMengen(data as Ausgeblendet[])
}

/** In welchen meiner Klassen ist dieses Thema (oder diese Aufgabe) ausgeblendet? Gibt die Kennungen der Klassen zurück. */
export async function hubAusgeblendetIn(art: AusblendArt, objekt: string): Promise<Set<string>> {
  const { data, error } = await supabase().from('klassen_ausgeblendet').select('klasse_id').eq('art', art).eq('objekt', objekt)
  if (error) throw new Error(fehlerText(error))
  return new Set((data as { klasse_id: string }[]).map((z) => z.klasse_id))
}

/** Blendet ein Thema oder eine Aufgabe in einer Klasse aus (ausblenden = true) oder wieder ein */
export async function hubAusblendenSchalten(klasseId: string, art: AusblendArt, objekt: string, ausblenden: boolean): Promise<void> {
  if (ausblenden) {
    const { error } = await supabase().from('klassen_ausgeblendet').insert({ klasse_id: klasseId, art, objekt })
    /* Schon ausgeblendet (zum Beispiel in einem zweiten Fenster): in Ordnung */
    if (error && error.code !== '23505') throw new Error(fehlerText(error))
    return
  }
  const { error } = await supabase().from('klassen_ausgeblendet').delete().eq('klasse_id', klasseId).eq('art', art).eq('objekt', objekt)
  if (error) throw new Error(fehlerText(error))
}

/** Mehrere auf einmal, für «Alle an» und «Alle aus» */
export async function hubAusblendenViele(klasseId: string, art: AusblendArt, objekte: string[], ausblenden: boolean): Promise<void> {
  if (!objekte.length) return
  const tabelle = supabase().from('klassen_ausgeblendet')
  const { error } = ausblenden
    ? await tabelle.upsert(objekte.map((objekt) => ({ klasse_id: klasseId, art, objekt })), { onConflict: 'klasse_id,art,objekt', ignoreDuplicates: true })
    : await tabelle.delete().eq('klasse_id', klasseId).eq('art', art).in('objekt', objekte)
  if (error) throw new Error(fehlerText(error))
}

/** Für ein angemeldetes Kind: was ist in all seinen Klassen ausgeblendet? */
export async function hubKindAusgeblendet(): Promise<KindZeile[]> {
  const { data, error } = await supabase().rpc('hub_kind_ausgeblendet')
  if (error) throw new Error(fehlerText(error))
  return (data as KindZeile[] | null) ?? []
}
