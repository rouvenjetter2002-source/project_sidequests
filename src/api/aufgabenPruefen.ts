/*
  Aufgaben-Prüfer der Lehrperson: Stichprobe pro Aufgabentyp, Prüfstand («Passt») und Notizen («Stimmt nicht»).
  Der Stand liegt in der Datenbank (aufgaben_pruefstand), damit er auf jedem Gerät da ist.
*/
import { mischen } from './arten'
import { supabase } from './supabase'
import type { Aufgabe, AufgabenTyp, Schwierigkeit } from './types'

/** So viele Aufgaben pro Schwierigkeit gehören zur Stichprobe */
export const PROBE_PRO_SCHWIERIGKEIT = 3
export const NOTIZ_MAX = 1000
export const SCHWIERIGKEIT_NAME: Record<Schwierigkeit, string> = { 1: 'leicht', 2: 'mittel', 3: 'schwer' }
const ALLE: Schwierigkeit[] = [1, 2, 3]

export type PruefAnsicht = 'computer' | 'handy'
export interface PruefEintrag {
  aufgabeId: string
  vorlage: string
  schwierigkeit: Schwierigkeit
  passt: boolean
  /** Leer, wenn die Aufgabe passt */
  notiz: string
  ansicht: PruefAnsicht
}

export interface TypStand {
  /** Angeschaut, höchstens so viele wie die Stichprobe */
  geprueft: number
  gesamt: number
  notizen: number
  /** Ganze Stichprobe angeschaut und keine offene Notiz */
  fertig: boolean
}

const schwere = (a: Aufgabe): Schwierigkeit => a.schwierigkeit ?? 2

export function typStand(typ: Pick<AufgabenTyp, 'vorlage' | 'proSchwierigkeit'>, eintraege: PruefEintrag[]): TypStand {
  const eigene = eintraege.filter((e) => e.vorlage === typ.vorlage)
  let geprueft = 0
  let gesamt = 0
  for (const s of ALLE) {
    const soll = Math.min(PROBE_PRO_SCHWIERIGKEIT, typ.proSchwierigkeit[s - 1] ?? 0)
    gesamt += soll
    geprueft += Math.min(soll, eigene.filter((e) => e.schwierigkeit === s).length)
  }
  const notizen = eigene.filter((e) => !e.passt).length
  return { geprueft, gesamt, notizen, fertig: gesamt > 0 && geprueft === gesamt && notizen === 0 }
}

/**
 * Die Stichprobe: von leicht bis schwer je 3 Aufgaben. Schon geprüfte kommen zuerst (Notizen vor «Passt»),
 * damit man dort weitermacht, wo man aufgehört hat. Mit «neu» kommen nur noch nicht geprüfte, solange es welche gibt.
 */
export function stichprobe(aufgaben: Aufgabe[], eintraege: PruefEintrag[], wahl: { neu?: boolean; mit?: string; zufall?: () => number } = {}): Aufgabe[] {
  const stand = new Map(eintraege.map((e) => [e.aufgabeId, e]))
  const rang = (a: Aufgabe) => {
    if (a.id === wahl.mit) return 0
    const e = stand.get(a.id)
    if (!e) return wahl.neu ? 1 : 3
    return wahl.neu ? 4 : e.passt ? 2 : 1
  }
  return ALLE.flatMap((s) =>
    mischen(aufgaben.filter((a) => schwere(a) === s), wahl.zufall)
      .sort((a, b) => rang(a) - rang(b))
      .slice(0, PROBE_PRO_SCHWIERIGKEIT),
  )
}

/** Wo eine neue Stichprobe beginnt: bei der gewählten Schwierigkeit, dort bei der ersten noch nicht geprüften Aufgabe */
export function probeStart(probe: Aufgabe[], istGeprueft: (a: Aufgabe) => boolean, gewaehlt?: Schwierigkeit): number {
  const gleiche = probe.filter((a) => schwere(a) === gewaehlt)
  const auswahl = gleiche.length ? gleiche : probe
  const start = auswahl.find((a) => !istGeprueft(a)) ?? auswahl[0]
  return start ? probe.indexOf(start) : 0
}

/** Wohin es nach dem Prüfen geht: zuerst in derselben Schwierigkeit, dann schwerer, nie von selbst zurück zu leichteren */
export function naechsteOffene(probe: Aufgabe[], nr: number, istGeprueft: (a: Aufgabe) => boolean): number {
  const jetzt = probe[nr]
  if (!jetzt) return nr
  const offen = (a: Aufgabe) => !istGeprueft(a)
  const gleich = (a: Aufgabe) => schwere(a) === schwere(jetzt)
  const ziel =
    probe.find((a, i) => i > nr && gleich(a) && offen(a)) ??
    probe.find((a) => gleich(a) && offen(a)) ??
    probe.find((a) => schwere(a) > schwere(jetzt) && offen(a))
  return ziel ? probe.indexOf(ziel) : nr
}

/** Alle offenen Notizen als Text zum Einfügen in den Chat */
export function notizenText(notizen: { eintrag: PruefEintrag; typName: string; frage: string }[]): string {
  const teile = notizen.map(({ eintrag: e, typName, frage }, i) =>
    [`${i + 1}. ${typName} (${SCHWIERIGKEIT_NAME[e.schwierigkeit]}, ${e.ansicht === 'handy' ? 'Handy' : 'Computer'})`, `Kennung: ${e.aufgabeId}`, ...(frage ? [`Frage: ${frage}`] : []), `Notiz: ${e.notiz}`].join('\n'),
  )
  return ['Notizen aus «Aufgaben prüfen»:', ...teile].join('\n\n')
}

interface Zeile {
  aufgabe_id: string
  vorlage: string
  schwierigkeit: number
  passt: boolean
  notiz: string
  ansicht: string
}

export async function pruefstandLaden(): Promise<PruefEintrag[]> {
  /* Die Datenbank gibt höchstens 1000 Zeilen auf einmal */
  const alle: PruefEintrag[] = []
  for (let von = 0; ; von += 1000) {
    const { data, error } = await supabase().from('aufgaben_pruefstand').select('aufgabe_id, vorlage, schwierigkeit, passt, notiz, ansicht').order('aufgabe_id').range(von, von + 999)
    if (error) throw new Error('Dein Prüfstand konnte nicht geladen werden. Lade die Seite neu.')
    const zeilen = (data ?? []) as Zeile[]
    alle.push(...zeilen.map((z) => ({ aufgabeId: z.aufgabe_id, vorlage: z.vorlage, schwierigkeit: z.schwierigkeit as Schwierigkeit, passt: z.passt, notiz: z.notiz, ansicht: z.ansicht === 'handy' ? ('handy' as const) : ('computer' as const) })))
    if (zeilen.length < 1000) return alle
  }
}

export async function pruefungSpeichern(e: PruefEintrag): Promise<void> {
  const { error } = await supabase()
    .from('aufgaben_pruefstand')
    .upsert({ aufgabe_id: e.aufgabeId, vorlage: e.vorlage, schwierigkeit: e.schwierigkeit, passt: e.passt, notiz: e.notiz, ansicht: e.ansicht }, { onConflict: 'lehrperson_id,aufgabe_id' })
  if (error) throw new Error('Das konnte nicht gespeichert werden. Versuche es noch einmal.')
}

/** Notiz erledigt: Die Aufgabe gilt wieder als noch nicht geprüft */
export async function pruefungLoeschen(aufgabeId: string): Promise<void> {
  const { error } = await supabase().from('aufgaben_pruefstand').delete().eq('aufgabe_id', aufgabeId)
  if (error) throw new Error('Das konnte nicht gespeichert werden. Versuche es noch einmal.')
}
