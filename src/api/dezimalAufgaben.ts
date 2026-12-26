/*
  Thema «Dezimalzahlen»: pro Level 2 Lernziele mit je 2 Aufgabentypen, bis 40 Aufgaben pro Schwierigkeit.
  Die Aufgaben stehen in dezimalStufe1.ts, die Regeln in dezimalSpiel.ts.
*/
import type { ErkKarte } from './erklaerungKarte'
import type { DErzeuger, DRoh } from './dezimalBau'
import { dez, spielLoesungD, spielTextD } from './dezimalSpiel'
import { DEZIMAL1 } from './dezimalStufe1'
import type { Aufgabe, Schwierigkeit, Stufe } from './types'

const ERZEUGER: Record<string, DErzeuger> = { ...DEZIMAL1 }
export const DEZIMAL_VORLAGEN = Object.keys(ERZEUGER)
export const DEZIMAL_NAMEN: Record<string, string> = {
  'dezimal1-schokolade': 'Schokolade brechen', 'dezimal1-plaettchen': 'Plättchen wandern', 'dezimal1-zeiger': 'Zeiger ablesen', 'dezimal1-funk': 'Funkspruch',
}
const rohe = new Map<string, DRoh>()
/** Alle Aufgaben einer Vorlage */
export function dezimalAufgaben(vorlage: string, themaId = 'm3'): Aufgabe[] {
  const stufe = Number(vorlage['dezimal'.length]) as Stufe
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((r, i): Aufgabe => {
    const id = `${vorlage}-${schwierigkeit}-${i}`
    rohe.set(id, r)
    return {
      id, vorlage, themaId, stufe, schwierigkeit, frage: r.frage, hinweise: r.hinweise,
      erklaerung: { schritte: [{ titel: 'So geht es', text: r.weg, bild: null }], merke: r.hinweise[1], merkeBild: null, kontrolle: r.weg }, bild: null,
      antworten: [{ text: spielTextD(r.spiel, spielLoesungD(r.spiel)), feedback: r.weg }], richtig: 0, mischen: false, spiel: r.spiel,
    }
  }))
}
export const hatDezimalErklaerung = (a: Aufgabe) => rohe.has(a.id)
export function dezimalKarte(a: Aufgabe, titel: string, neu = false): ErkKarte {
  const weg = a.antworten[a.richtig].feedback ?? ''
  return { titel, auftrag: a.frage, bild: null, label: '', art: 'spiel', spiel: a.spiel, richtig: a.antworten[0].text, tipp: '', loesung: weg, lob: weg, ...(neu ? { neu } : {}) }
}
/** Mitmach-Erklärung: die Schritte zu dieser Aufgabe, am Schluss die Aufgabe selbst */
export const dezimalWeg = (a: Aufgabe): ErkKarte[] => [...rohe.get(a.id)!.schritte(), dezimalKarte(a, 'Deine Aufgabe')]
/** Für «Jetzt du»: Aufgaben mit der gleichen Handlung und der gleichen Situation */
export const dezimalBauart = (a: Aufgabe) => `${a.vorlage}|${a.schwierigkeit}|${rohe.get(a.id)?.sorte ?? ''}`

/** Fragen mit vier Antworten für Live-Quiz und Wandtafel. Nur Aufgaben, die ohne ihr Bild verständlich sind */
export function dezimalAuswahl(): Aufgabe[] {
  return DEZIMAL_VORLAGEN.flatMap((v) => dezimalAufgaben(v)).flatMap((a): Aufgabe[] => {
    const { spiel: s, ...rest } = a
    if (s?.art !== 'dZahl' || s.schoko || s.skala) return []
    const falsch = [...new Set([...s.fehler.map((x) => x.wert), s.wert * 10, s.wert / 10, s.wert * 100])].filter((x) => x !== s.wert && Number.isInteger(x)).slice(0, 3)
    if (falsch.length < 3) return []
    return [{ ...rest, id: `${a.id}-wahl`, richtig: 0, mischen: true, antworten: [s.wert, ...falsch].map((x, i) => ({ text: dez(x), feedback: i ? s.fehler.find((q) => q.wert === x)?.text ?? s.tipp : a.antworten[0].feedback })) }]
  })
}
