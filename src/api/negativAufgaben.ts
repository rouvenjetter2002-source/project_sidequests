/*
  Thema «Negative Zahlen»: pro Level 2 Lernziele mit je 2 Aufgabentypen, bis 40 Aufgaben pro Schwierigkeit.
  Die Aufgaben stehen in negativStufe1.ts bis negativStufe7.ts, die Regeln in negativSpiel.ts.
*/
import type { ErkKarte } from './erklaerungKarte'
import type { NErzeuger, NRoh } from './negativBau'
import { mz, rund, spielLoesungN, spielTextN, type NegativSpiel } from './negativSpiel'
import { NEGATIV1 } from './negativStufe1'
import { NEGATIV2 } from './negativStufe2'
import { NEGATIV3 } from './negativStufe3'
import { NEGATIV4 } from './negativStufe4'
import { NEGATIV5 } from './negativStufe5'
import { NEGATIV6 } from './negativStufe6'
import { NEGATIV7 } from './negativStufe7'
import type { Aufgabe, Schwierigkeit, Stufe } from './types'

const ERZEUGER: Record<string, NErzeuger> = { ...NEGATIV1, ...NEGATIV2, ...NEGATIV3, ...NEGATIV4, ...NEGATIV5, ...NEGATIV6, ...NEGATIV7 }
export const NEGATIV_VORLAGEN = Object.keys(ERZEUGER)
export const NEGATIV_NAMEN: Record<string, string> = {
  'negativ1-thermometer': 'Thermometer einstellen', 'negativ1-null': 'Was ist hier null?', 'negativ1-haengen': 'Zahlen aufhängen', 'negativ1-frosch': 'Wo sitzt der Frosch?',
  'negativ2-kaelter': 'Kälter oder wärmer?', 'negativ2-bauen': 'Zahlen bauen', 'negativ2-spiegel': 'Spiegel bei null', 'negativ2-abstand': 'Wie weit ist es?',
  'negativ3-lift': 'Lift fahren', 'negativ3-konto': 'Kontoauszug', 'negativ3-sprung': 'Sprung zeichnen', 'negativ3-halt': 'Halt bei null',
  'negativ4-paare': 'Plus trifft Minus', 'negativ4-mauer': 'Zahlenmauer', 'negativ4-wegnehmen': 'Minus wegnehmen', 'negativ4-gleich': 'Gleiches Ergebnis',
  'negativ5-reihe': 'Die Reihe geht weiter', 'negativ5-schalter': 'Vorzeichen-Schalter', 'negativ5-maschine': 'Maschine rückwärts', 'negativ5-paar': 'Zwei Zahlen gesucht',
  'negativ6-lupe': 'Lupe auf den Zahlenstrahl', 'negativ6-dazwischen': 'Dazwischen', 'negativ6-wetter': 'Wetterstation', 'negativ6-zuerst': 'Was kommt zuerst?',
  'negativ7-quadrat': 'Magisches Quadrat', 'negativ7-beste': 'Das beste Ergebnis', 'negativ7-immer': 'Immer, manchmal, nie', 'negativ7-krimi': 'Vorzeichen-Krimi',
}
/** Zahl und Einheit bleiben auf der gleichen Zeile */
const zusammen = (t: string) => t.replace(/(\d) (?=(°C|cm|m|g|s)(\P{L}|$))/gu, '$1\u00a0')
const rohe = new Map<string, NRoh>()
/** Alle Aufgaben einer Vorlage */
export function negativAufgaben(vorlage: string, themaId = 'm13'): Aufgabe[] {
  const stufe = Number(vorlage['negativ'.length]) as Stufe
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((r, i): Aufgabe => {
    const id = `${vorlage}-${schwierigkeit}-${i}`, weg = zusammen(r.weg)
    rohe.set(id, r)
    const gemeinsam = {
      id, vorlage, themaId, stufe, schwierigkeit, frage: zusammen(r.frage), hinweise: r.hinweise.map(zusammen),
      erklaerung: { schritte: [{ titel: 'So geht es', text: weg, bild: null }], merke: r.hinweise[1], merkeBild: null, kontrolle: weg }, bild: null,
    }
    if (r.wahl) return { ...gemeinsam, antworten: r.wahl.antworten, richtig: r.wahl.richtig, mischen: true }
    const s = r.spiel!
    return { ...gemeinsam, antworten: [{ text: spielTextN(s, spielLoesungN(s)), feedback: weg }], richtig: 0, mischen: false, spiel: s }
  }))
}
export const hatNegativErklaerung = (a: Aufgabe) => rohe.has(a.id)
/** Mitmach-Erklärung: die Schritte zu dieser Aufgabe, am Schluss die Aufgabe selbst */
export const negativWeg = (a: Aufgabe): ErkKarte[] => [...rohe.get(a.id)!.schritte().map((k) => ({ ...k, auftrag: zusammen(k.auftrag), tipp: zusammen(k.tipp), lob: zusammen(k.lob), loesung: zusammen(k.loesung) })), negativKarte(a, 'Deine Aufgabe')]
export function negativKarte(a: Aufgabe, titel: string, neu = false): ErkKarte {
  const weg = a.antworten[a.richtig].feedback ?? '', w = rohe.get(a.id)?.wahl, n = neu ? { neu } : {}
  if (w) return { titel, auftrag: a.frage, bild: null, label: '', art: 'wahl', wahl: w.antworten.map((x) => x.text), richtig: a.antworten[a.richtig].text, tipp: w.tipp, tippZu: (e) => w.antworten.find((x) => x.text === e)?.feedback ?? w.tipp, loesung: weg, lob: weg, ...n }
  return { titel, auftrag: a.frage, bild: null, label: '', art: 'spiel', spiel: a.spiel, richtig: a.antworten[0].text, tipp: '', loesung: weg, lob: weg, ...n }
}
/** Für «Jetzt du»: Aufgaben mit der gleichen Handlung und der gleichen Situation */
export const negativBauart = (a: Aufgabe) => `${a.vorlage}|${a.schwierigkeit}|${rohe.get(a.id)?.sorte ?? ''}`

/** Der Zahlenstrahl mit dem Frosch als Bild für Quiz und Wandtafel */
function froschSvg(s: Extract<NegativSpiel, { art: 'nFrosch' }>): string {
  const x = (v: number) => Math.round((40 + ((v - s.von) / (s.bis - s.von)) * 520) * 10) / 10
  const striche = s.strich ? Array.from({ length: Math.round((s.bis - s.von) / s.strich) + 1 }, (_, i) => `M${x(s.von + i * s.strich)} 82V98`).join('') : s.schrift.map((v) => `M${x(v)} 80V100`).join('')
  const f = x(s.wert)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 140" width="900" height="210"><rect width="600" height="140" rx="10" fill="#1c2946"/><path d="M20 90H580${striche}" stroke="#ffffff" stroke-width="3" fill="none"/>${s.schrift.map((v) => `<text x="${x(v)}" y="126" fill="#ffffff" font-family="sans-serif" font-size="20" font-weight="700" text-anchor="middle">${mz(v)}</text>`).join('')}<path d="M${f} 88V66" stroke="#52d96f" stroke-width="4"/><circle cx="${f}" cy="50" r="16" fill="#52d96f"/><circle cx="${f - 8}" cy="36" r="6" fill="#ffffff"/><circle cx="${f + 8}" cy="36" r="6" fill="#ffffff"/><circle cx="${f - 8}" cy="36" r="2.5" fill="#1c2946"/><circle cx="${f + 8}" cy="36" r="2.5" fill="#1c2946"/></svg>`
}
/** Fragen mit vier Antworten für Live-Quiz und Wandtafel */
export function negativAuswahl(): Aufgabe[] {
  return NEGATIV_VORLAGEN.flatMap((v) => negativAufgaben(v)).flatMap((a): Aufgabe[] => {
    const { spiel: s, ...rest } = a
    const fragen = (wert: number, einheit: string, texte: { wert: number; text: string }[], tipp: string, weit: number, bild: Aufgabe['bild']): Aufgabe[] => {
      const falsch = [...new Set([...texte.map((x) => x.wert), rund(wert - weit), rund(wert + weit), rund(-wert - weit)])].filter((x) => x !== wert).slice(0, 3)
      return [{ ...rest, id: `${a.id}-wahl`, bild, richtig: 0, mischen: true, antworten: [wert, ...falsch].map((x, i) => ({ text: zusammen(`${mz(x)}${einheit ? ` ${einheit}` : ''}`), feedback: i ? texte.find((t) => t.wert === x)?.text ?? tipp : a.antworten[0].feedback })) }]
    }
    if (s?.art === 'nFrosch') return fragen(s.wert, '', s.fehler, s.tipp, s.strich || 2, { svg: froschSvg(s), alt: 'Zahlenstrahl mit Frosch' })
    if (s?.art === 'nZahlen' && s.felder.length === 1 && s.plaettchen?.tut !== 'weg' && s.schalter === undefined) { const f = s.felder[0]; return fragen(f.wert, f.einheit, [{ wert: -f.wert, text: f.vorzeichen }, ...(f.fehler ?? [])], s.tipp, 1, null) }
    return []
  })
}
