/*
  Thema «Potenzen und Wurzeln»: pro Level 2 Lernziele mit je 2 Aufgabentypen, bis 40 Aufgaben pro Schwierigkeit.
  Die Aufgaben stehen in wurzelStufe1.ts bis wurzelStufe3.ts, die Regeln in wurzelSpiel.ts.
*/
import type { ErkKarte } from './erklaerungKarte'
import { spielLoesungT, spielTextT, type TeilerSpiel } from './teilerSpiel'
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import type { PErzeuger, PRoh } from './wurzelBau'
import { spielLoesungP, spielTextP, type WurzelSpiel } from './wurzelSpiel'
import { WURZEL1 } from './wurzelStufe1'
import { WURZEL2 } from './wurzelStufe2'
import { WURZEL3 } from './wurzelStufe3'

const ERZEUGER: Record<string, PErzeuger> = { ...WURZEL1, ...WURZEL2, ...WURZEL3 }
export const WURZEL_VORLAGEN = Object.keys(ERZEUGER)
export const WURZEL_NAMEN: Record<string, string> = {
  'wurzel1-legen': 'Quadrat legen', 'wurzel1-karten': 'Quadrat-Karten', 'wurzel1-winkel': 'Winkel anlegen', 'wurzel1-umlegen': 'Reihe umlegen',
  'wurzel2-schachteln': 'Schachtel in Schachtel', 'wurzel2-kette': 'Lange Kette, kurze Form', 'wurzel2-waage': 'Gleich viel oder nicht?', 'wurzel2-reis': 'Reis auf dem Schachbrett',
  'wurzel3-rakete': 'Nullen-Rakete', 'wurzel3-zoom': 'Hinauszoomen', 'wurzel3-post': 'Post aus dem Weltraum', 'wurzel3-rekord': 'Rekordliste',
}
const rohe = new Map<string, PRoh>()
const eigen = (s: WurzelSpiel | TeilerSpiel): s is WurzelSpiel => /^p[A-Z]/.test(s.art)
const loesungText = (s: WurzelSpiel | TeilerSpiel) => (eigen(s) ? spielTextP(s, spielLoesungP(s)) : spielTextT(s, spielLoesungT(s)))
/** Alle Aufgaben einer Vorlage */
export function wurzelAufgaben(vorlage: string, themaId = 'm15'): Aufgabe[] {
  const stufe = Number(vorlage['wurzel'.length]) as Stufe
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((r, i): Aufgabe => {
    const id = `${vorlage}-${schwierigkeit}-${i}`, s = r.spiel
    rohe.set(id, r)
    const gemeinsam = {
      id, vorlage, themaId, stufe, schwierigkeit, frage: r.frage, hinweise: r.hinweise,
      erklaerung: { schritte: [{ titel: 'So geht es', text: r.weg, bild: null }], merke: r.hinweise[1], merkeBild: null, kontrolle: r.weg }, bild: null,
    }
    if (r.wahl) return { ...gemeinsam, antworten: r.wahl.antworten, richtig: r.wahl.richtig, mischen: true }
    return { ...gemeinsam, antworten: [{ text: loesungText(s!), feedback: r.weg }], richtig: 0, mischen: false, spiel: s }
  }))
}
export const hatWurzelErklaerung = (a: Aufgabe) => rohe.has(a.id)
export function wurzelKarte(a: Aufgabe, titel: string, neu = false): ErkKarte {
  const weg = a.antworten[a.richtig].feedback ?? '', w = rohe.get(a.id)?.wahl, n = neu ? { neu } : {}
  if (w) return { titel, auftrag: a.frage, bild: null, label: '', art: 'wahl', wahl: w.antworten.map((x) => x.text), richtig: a.antworten[a.richtig].text, tipp: w.tipp, tippZu: (e) => w.antworten.find((x) => x.text === e)?.feedback ?? w.tipp, loesung: weg, lob: weg, ...n }
  return { titel, auftrag: a.frage, bild: null, label: '', art: 'spiel', spiel: a.spiel, richtig: a.antworten[0].text, tipp: '', loesung: weg, lob: weg, ...n }
}
/** Mitmach-Erklärung: die Schritte zu dieser Aufgabe, am Schluss die Aufgabe selbst */
export const wurzelWeg = (a: Aufgabe): ErkKarte[] => [...rohe.get(a.id)!.schritte(), wurzelKarte(a, 'Deine Aufgabe')]
/** Für «Jetzt du»: Aufgaben mit der gleichen Handlung und der gleichen Situation */
export const wurzelBauart = (a: Aufgabe) => `${a.vorlage}|${a.schwierigkeit}|${rohe.get(a.id)?.sorte ?? ''}`

/** Fragen mit vier Antworten für Live-Quiz und Wandtafel */
export function wurzelAuswahl(): Aufgabe[] {
  return WURZEL_VORLAGEN.flatMap((v) => wurzelAufgaben(v)).flatMap((a): Aufgabe[] => {
    const { spiel: s, ...rest } = a
    if (s?.art !== 'tZahlen' || s.felder.length !== 1) return []
    const f = s.felder[0], falsch = [...new Set([...f.fehler.map((x) => x.wert), f.wert + 1, f.wert - 1, f.wert + 2])].filter((x) => x > 0 && x !== f.wert).slice(0, 3)
    return [{ ...rest, id: `${a.id}-wahl`, richtig: 0, mischen: true, antworten: [f.wert, ...falsch].map((x, i) => ({ text: String(x), feedback: i ? f.fehler.find((q) => q.wert === x)?.text ?? s.tipp : a.antworten[0].feedback })) }]
  })
}
