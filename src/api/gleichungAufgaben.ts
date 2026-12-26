/*
  Thema «Gleichungen»: pro Level 2 Lernziele mit je 2 Aufgabentypen, bis 40 Aufgaben pro Schwierigkeit.
  Die Aufgaben stehen in gleichungStufe1.ts bis gleichungStufe3.ts, die Regeln in gleichungSpiel.ts.
*/
import type { ErkKarte } from './erklaerungKarte'
import { zusammen, type GErzeuger, type GRoh } from './gleichungBau'
import { pruefeSpielG, spielLoesungG, spielTextG } from './gleichungSpiel'
import { GLEICHUNG1 } from './gleichungStufe1'
import { GLEICHUNG2 } from './gleichungStufe2'
import { GLEICHUNG3 } from './gleichungStufe3'
import type { Aufgabe, Schwierigkeit, Stufe } from './types'

const ERZEUGER: Record<string, GErzeuger> = { ...GLEICHUNG1, ...GLEICHUNG2, ...GLEICHUNG3 }
export const GLEICHUNG_VORLAGEN = Object.keys(ERZEUGER)
export const GLEICHUNG_NAMEN: Record<string, string> = {
  'gleichung1-waage': 'Waage ausgleichen', 'gleichung1-gleich': 'Links wie rechts', 'gleichung1-murmeln': 'Murmelschachteln', 'gleichung1-streifen': 'Gleich lange Streifen',
  'gleichung2-schloss': 'Schlüssel und Schloss', 'gleichung2-gesucht': 'Gleichung gesucht', 'gleichung2-probe': 'Zu hoch, zu tief', 'gleichung2-treffen': 'Wo treffen sie sich?',
  'gleichung3-taste': 'Rückwärtstaste', 'gleichung3-domino': 'Gleichungs-Domino', 'gleichung3-kette': 'Pfeilkette', 'gleichung3-socken': 'Socken und Schuhe',
}
const rohe = new Map<string, GRoh>()
/** Alle Aufgaben einer Vorlage */
export function gleichungAufgaben(vorlage: string, themaId = 'm12'): Aufgabe[] {
  const stufe = Number(vorlage['gleichung'.length]) as Stufe
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((r, i): Aufgabe => {
    const id = `${vorlage}-${schwierigkeit}-${i}`, s = r.spiel
    rohe.set(id, r)
    const gemeinsam = {
      id, vorlage, themaId, stufe, schwierigkeit, frage: zusammen(r.frage), hinweise: r.hinweise,
      erklaerung: { schritte: [{ titel: 'So geht es', text: r.weg, bild: null }], merke: r.hinweise[1], merkeBild: null, kontrolle: r.weg }, bild: null,
    }
    if (r.wahl) return { ...gemeinsam, antworten: r.wahl.antworten, richtig: r.wahl.richtig, mischen: true }
    return { ...gemeinsam, antworten: [{ text: spielTextG(s!, spielLoesungG(s!)), feedback: r.weg }], richtig: 0, mischen: false, spiel: s }
  }))
}
export const hatGleichungErklaerung = (a: Aufgabe) => rohe.has(a.id)
export function gleichungKarte(a: Aufgabe, titel: string, neu = false): ErkKarte {
  const weg = a.antworten[a.richtig].feedback ?? '', w = rohe.get(a.id)?.wahl, n = neu ? { neu } : {}
  if (w) return { titel, auftrag: a.frage, bild: null, label: '', art: 'wahl', wahl: w.antworten.map((x) => x.text), richtig: a.antworten[a.richtig].text, tipp: w.tipp, tippZu: (e) => w.antworten.find((x) => x.text === e)?.feedback ?? w.tipp, loesung: weg, lob: weg, ...n }
  return { titel, auftrag: a.frage, bild: null, label: '', art: 'spiel', spiel: a.spiel, richtig: a.antworten[0].text, tipp: '', loesung: weg, lob: weg, ...n }
}
/** Mitmach-Erklärung: die Schritte zu dieser Aufgabe, am Schluss die Aufgabe selbst */
export const gleichungWeg = (a: Aufgabe): ErkKarte[] => [...rohe.get(a.id)!.schritte(), gleichungKarte(a, 'Deine Aufgabe')]
/** Für «Jetzt du»: Aufgaben mit der gleichen Handlung und der gleichen Situation */
export const gleichungBauart = (a: Aufgabe) => `${a.vorlage}|${a.schwierigkeit}|${rohe.get(a.id)?.sorte ?? ''}`

/** Fragen mit vier Antworten für Live-Quiz und Wandtafel */
export function gleichungAuswahl(): Aufgabe[] {
  return GLEICHUNG_VORLAGEN.flatMap((v) => gleichungAufgaben(v)).flatMap((a): Aufgabe[] => {
    const { spiel: s, ...rest } = a
    if (s?.art !== 'gZahl' && s?.art !== 'gSchloss' && s?.art !== 'gProbe') return []
    const falsch = [...new Set([...s.fehler.map((x) => x.wert), s.wert + 1, s.wert - 1, s.wert + 2])].filter((x) => x > 0 && x !== s.wert).slice(0, 3)
    return [{
      ...rest, id: `${a.id}-wahl`, richtig: 0, mischen: true, ...(s.art === 'gZahl' && s.rechnung && !a.frage.includes('□') ? { frage: `${a.frage} ${s.rechnung}` } : {}),
      antworten: [s.wert, ...falsch].map((x, i) => ({ text: spielTextG(s, [String(x)]), feedback: i ? pruefeSpielG(s, [String(x)]).rueck : a.antworten[0].feedback })),
    }]
  })
}
