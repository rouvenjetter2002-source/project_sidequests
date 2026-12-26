/* Welche Themen eine Klasse sieht, getrennt nach «Lernen» und «Sidequests»: Listen für den Reiter «Kurse» und für «Wer sieht dieses Thema?». */
import { dummyApi } from './dummy'
import { aufgabenPool } from './dummyAufgaben'
import { hubThemenLaden } from './hubAufgaben'
import type { ThemaBereich } from './hubAusblenden'
import { GRUNDKURSE, hubEigeneGrundkursThemen, type GrundkursId } from './hubKurse'
import { LEKTIONEN } from './lektionen'
import { supabase } from './supabase'

export interface ThemaWahl {
  id: string
  name: string
  eigenes: boolean
  /** Gibt es dort etwas zu sehen? Ohne Inhalt braucht es keinen Schalter */
  inhalt: Record<ThemaBereich, boolean>
}

/* Aufgaben ohne Level gehören nur zu «Lernen» */
const mitAufgaben = new Set(aufgabenPool.filter((a) => !a.ohneLevel).map((a) => a.themaId))
const mitLektion = new Set(LEKTIONEN.filter((l) => !l.inArbeit && !l.ersetzt).map((l) => l.themaId))

/** Inhalt eines festen Themas. «material» = Themen, zu denen die Lehrperson eigenes Material hat */
export const festerInhalt = (themaId: string, material: Set<string> = new Set()): ThemaWahl['inhalt'] => ({
  lernen: mitLektion.has(themaId) || material.has(themaId),
  sidequests: mitAufgaben.has(themaId),
})

/** Feste Themen, zu denen die Lehrperson eigenes Material hat */
async function materialThemen(): Promise<Set<string>> {
  const { data } = await supabase().from('materialien').select('thema').not('thema', 'is', null)
  return new Set(((data ?? []) as { thema: string }[]).map((z) => z.thema))
}

/** Alle Themen eines Kurses. Eigene Themen haben bei «Lernen» immer einen Schalter, auch wenn noch kein Material drin ist. */
export async function hubThemenWahlLaden(kurs: string): Promise<ThemaWahl[]> {
  const eigenes = (t: { id: string; name: string; anzahlAufgaben: number }): ThemaWahl => ({ id: t.id, name: t.name, eigenes: true, inhalt: { lernen: true, sidequests: t.anzahlAufgaben > 0 } })
  if (!GRUNDKURSE.some((g) => g.id === kurs)) return (await hubThemenLaden(kurs)).map(eigenes)
  const [fest, selbst, material] = await Promise.all([dummyApi.getThemen(kurs), hubEigeneGrundkursThemen(kurs as GrundkursId), materialThemen()])
  return [...fest.map((t) => ({ id: t.id, name: t.name, eigenes: false, inhalt: festerInhalt(t.id, material) })), ...selbst.map(eigenes)]
}

/** Was «Alle an» oder «Alle aus» in einer Spalte tut: Ist alles an, schaltet es alles aus, sonst alles an */
export function spaltenKnopf(themen: ThemaWahl[], bereich: ThemaBereich, aus: Set<string>): { text: 'Alle an' | 'Alle aus'; ausblenden: boolean; ids: string[] } | null {
  const ids = themen.filter((t) => t.inhalt[bereich]).map((t) => t.id)
  if (ids.length < 2) return null
  const alleAn = ids.every((id) => !aus.has(id))
  return { text: alleAn ? 'Alle aus' : 'Alle an', ausblenden: alleAn, ids: ids.filter((id) => aus.has(id) !== alleAn) }
}

/** Fehlertext, wenn das Thema eines Auftrags in einer gewählten Klasse ausgeschaltet ist */
export function themaKlassenFehler(gewaehlt: { id: string; name: string }[], aus: Set<string>, bereich: ThemaBereich): string | null {
  const ohne = gewaehlt.filter((k) => aus.has(k.id)).map((k) => k.name)
  if (!ohne.length) return null
  const wo = bereich === 'lernen' ? 'Lernen' : 'Sidequests'
  return `${ohne.join(' und ')} ${ohne.length === 1 ? 'sieht' : 'sehen'} dieses Thema bei «${wo}» nicht. Schalte es dort zuerst unter «Kurse» ein.`
}
