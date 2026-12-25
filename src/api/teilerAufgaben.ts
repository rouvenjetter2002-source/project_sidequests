/*
  Thema «Teilbarkeit und Primzahlen»: pro Level 2 Lernziele mit je 2 Aufgabentypen, bis 40 Aufgaben pro Schwierigkeit.
  Die Aufgaben stehen in teilerStufe1.ts bis teilerStufe7.ts, die Regeln in teilerSpiel.ts.
*/
import type { ErkKarte } from './erklaerungKarte'
import type { TErzeuger, TRoh } from './teilerBau'
import { spielLoesungT, spielTextT } from './teilerSpiel'
import { TEILER1 } from './teilerStufe1'
import { TEILER2 } from './teilerStufe2'
import { TEILER3 } from './teilerStufe3'
import { TEILER4 } from './teilerStufe4'
import { TEILER5 } from './teilerStufe5'
import { TEILER6 } from './teilerStufe6'
import { TEILER7 } from './teilerStufe7'
import type { Aufgabe, Schwierigkeit, Stufe } from './types'

const ERZEUGER: Record<string, TErzeuger> = { ...TEILER1, ...TEILER2, ...TEILER3, ...TEILER4, ...TEILER5, ...TEILER6, ...TEILER7 }
export const TEILER_VORLAGEN = Object.keys(ERZEUGER)
export const TEILER_NAMEN: Record<string, string> = {
  'teiler1-fangen': 'Vielfache fangen', 'teiler1-blinken': 'Blinklicht', 'teiler1-rechtecke': 'Rechtecke legen', 'teiler1-regenbogen': 'Teiler-Regenbogen',
  'teiler2-sortieren': 'Sortiermaschine', 'teiler2-fleck': 'Verschmierte Ziffer', 'teiler2-schneiden': 'Abschneiden', 'teiler2-schaltjahr': 'Schaltjahr',
  'teiler3-tafel': 'Plättchen in der Stellentafel', 'teiler3-geheim': 'Geheime Ziffer', 'teiler3-tore': 'Doppeltor', 'teiler3-sporttag': 'Sporttag',
  'teiler4-sieb': 'Zahlensieb', 'teiler4-passt': 'Wer passt nicht dazu?', 'teiler4-baum': 'Zahlenbaum', 'teiler4-steine': 'Primbausteine',
  'teiler5-saeckli': 'Chlaussäckli', 'teiler5-boden': 'Boden mit Platten', 'teiler5-busse': 'Zwei Busse', 'teiler5-raeder': 'Zahnräder',
  'teiler6-kreise': 'Zwei Kreise', 'teiler6-bausteine': 'Teiler aus Bausteinen', 'teiler6-runden': 'Was wiederholt sich?', 'teiler6-rest': 'Es bleibt etwas übrig',
  'teiler7-schraenke': 'Die verrückten Schränke', 'teiler7-summe': 'Summe aus zwei Primzahlen', 'teiler7-immer': 'Immer, manchmal, nie', 'teiler7-tauschen': 'Ziffern tauschen',
}
const rohe = new Map<string, TRoh>()
/** Alle Aufgaben einer Vorlage */
export function teilerAufgaben(vorlage: string, themaId = 'm14'): Aufgabe[] {
  const stufe = Number(vorlage['teiler'.length]) as Stufe
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((r, i): Aufgabe => {
    const id = `${vorlage}-${schwierigkeit}-${i}`, s = r.spiel
    rohe.set(id, r)
    const gemeinsam = {
      id, vorlage, themaId, stufe, schwierigkeit, frage: r.frage, hinweise: r.hinweise,
      erklaerung: { schritte: [{ titel: 'So geht es', text: r.weg, bild: null }], merke: r.hinweise[1], merkeBild: null, kontrolle: r.weg }, bild: null,
    }
    if (r.wahl) return { ...gemeinsam, antworten: r.wahl.antworten, richtig: r.wahl.richtig, mischen: true }
    return { ...gemeinsam, antworten: [{ text: spielTextT(s!, spielLoesungT(s!)), feedback: r.weg }], richtig: 0, mischen: false, spiel: s }
  }))
}
export const hatTeilerErklaerung = (a: Aufgabe) => rohe.has(a.id)
export function teilerKarte(a: Aufgabe, titel: string, neu = false): ErkKarte {
  const weg = a.antworten[a.richtig].feedback ?? '', w = rohe.get(a.id)?.wahl, n = neu ? { neu } : {}
  if (w) return { titel, auftrag: a.frage, bild: null, label: '', art: 'wahl', wahl: w.antworten.map((x) => x.text), richtig: a.antworten[a.richtig].text, tipp: w.tipp, tippZu: (e) => w.antworten.find((x) => x.text === e)?.feedback ?? w.tipp, loesung: weg, lob: weg, ...n }
  return { titel, auftrag: a.frage, bild: null, label: '', art: 'spiel', spiel: a.spiel, richtig: a.antworten[0].text, tipp: '', loesung: weg, lob: weg, ...n }
}
/** Mitmach-Erklärung: die Schritte zu dieser Aufgabe, am Schluss die Aufgabe selbst */
export const teilerWeg = (a: Aufgabe): ErkKarte[] => [...rohe.get(a.id)!.schritte(), teilerKarte(a, 'Deine Aufgabe')]
/** Für «Jetzt du»: Aufgaben mit der gleichen Handlung und der gleichen Situation */
export const teilerBauart = (a: Aufgabe) => `${a.vorlage}|${a.schwierigkeit}|${rohe.get(a.id)?.sorte ?? ''}`

/** Fragen mit vier Antworten für Live-Quiz und Wandtafel */
export function teilerAuswahl(): Aufgabe[] {
  return TEILER_VORLAGEN.flatMap((v) => teilerAufgaben(v)).flatMap((a): Aufgabe[] => {
    const { spiel: s, ...rest } = a
    if (s?.art !== 'tZahlen' || s.felder.length !== 1) return []
    const f = s.felder[0], nah = [...f.fehler].sort((x, y) => (s.bogen ? Math.abs(x.wert - f.wert) - Math.abs(y.wert - f.wert) : 0)).filter((x) => !s.bogen || !s.bogen.includes(x.wert))
    const falsch = [...new Set([...nah.map((x) => x.wert), f.wert + 1, f.wert - 1, f.wert + 2])].filter((x) => x > 0 && x !== f.wert && !s.bogen?.includes(x)).slice(0, 3)
    return [{
      ...rest, id: `${a.id}-wahl`, richtig: 0, mischen: true, ...(s.bogen ? { frage: `${a.frage} ${s.bogen.map((x) => x ?? '□').join(', ')}` } : {}),
      antworten: [f.wert, ...falsch].map((x, i) => ({ text: `${x}${f.einheit ? ` ${f.einheit}` : ''}`, feedback: i ? f.fehler.find((q) => q.wert === x)?.text ?? s.tipp : a.antworten[0].feedback })),
    }]
  })
}
