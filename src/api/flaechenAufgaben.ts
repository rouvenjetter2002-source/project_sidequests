/*
  Thema «Flächen und Umfang»: pro Level 2 Lernziele mit je 2 Aufgabentypen, bis 40 Aufgaben pro Schwierigkeit.
  Die Aufgaben stehen in flaechenStufe1.ts bis flaechenStufe7.ts, die Regeln in flaechenSpiel.ts, die Figuren in flaechenFigur.ts.
*/
import type { ErkKarte } from './erklaerungKarte'
import type { FErzeuger, FRoh } from './flaechenBau'
import { glatt, kaestchenSvg, masse, seiten, skizzeSvg, vergleichSvg } from './flaechenFigur'
import { spielLoesungF, spielTextF } from './flaechenSpiel'
import { FLAECHEN1 } from './flaechenStufe1'
import { FLAECHEN2 } from './flaechenStufe2'
import { FLAECHEN3 } from './flaechenStufe3'
import { FLAECHEN4 } from './flaechenStufe4'
import { FLAECHEN5 } from './flaechenStufe5'
import { FLAECHEN6 } from './flaechenStufe6'
import { FLAECHEN7 } from './flaechenStufe7'
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import { tausender } from './zahlAnzeige'
import { spielLoesungW, spielTextW } from './winkelSpiel'

const ERZEUGER: Record<string, FErzeuger> = { ...FLAECHEN1, ...FLAECHEN2, ...FLAECHEN3, ...FLAECHEN4, ...FLAECHEN5, ...FLAECHEN6, ...FLAECHEN7 }
export const FLAECHEN_VORLAGEN = Object.keys(ERZEUGER)
export const FLAECHEN_NAMEN: Record<string, string> = {
  'flaechen1-rand': 'Ameise am Rand', 'flaechen1-gehege': 'Gehege bauen', 'flaechen1-boden': 'Unter dem Teppich', 'flaechen1-gleich': 'Gleich viel Platz',
  'flaechen2-sortieren': 'Rand oder innen?', 'flaechen2-wunsch': 'Rechteck nach Wunsch', 'flaechen2-zimmer': 'Zimmer ausmessen', 'flaechen2-plan': 'Der Plan ist zerrissen',
  'flaechen3-schnitt': 'Schnitt setzen', 'flaechen3-rahmen': 'Rahmen und Wege', 'flaechen3-treppe': 'Treppenfigur', 'flaechen3-schere': 'Schere',
  'flaechen4-schieben': 'Schneiden und schieben', 'flaechen4-hoehe': 'Welche Linie ist die Höhe?', 'flaechen4-halb': 'Das halbe Rechteck', 'flaechen4-ecke': 'Ecke verschieben',
  'flaechen5-trapez': 'Trapez verdoppeln', 'flaechen5-drachen': 'Drachen basteln', 'flaechen5-grund': 'Grundstück vermessen', 'flaechen5-insel': 'Insel schätzen',
  'flaechen6-rad': 'Rad abrollen', 'flaechen6-bahn': 'Rennbahn', 'flaechen6-kreis': 'Kreis zerschneiden', 'flaechen6-pizza': 'Pizza-Vergleich',
  'flaechen7-gehege': 'Das grösste Gehege', 'flaechen7-doppelt': 'Alles doppelt', 'flaechen7-immer': 'Immer, manchmal, nie', 'flaechen7-schatten': 'Schattenflächen',
}
/** Grosse Zahlen mit Apostroph, auch mit Stellen nach dem Punkt: 1'133.54 */
const gross = (t: string) => t.replace(/(?<![\d.,'])\d{4,}/g, (z) => tausender(Number(z)))
/** Zahl und Einheit bleiben auf der gleichen Zeile */
const zusammen = (t: string) => gross(t).replace(/(\d) (?=[cdk]?m²?(\W|$))/g, '$1\u00a0')
const rohe = new Map<string, FRoh>()
/** Alle Aufgaben einer Vorlage */
export function flaechenAufgaben(vorlage: string, themaId = 'm7'): Aufgabe[] {
  const stufe = Number(vorlage[8]) as Stufe
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((r, i): Aufgabe => {
    const id = `${vorlage}-${schwierigkeit}-${i}`, w = r.wahl
    rohe.set(id, r)
    const gemeinsam = { id, vorlage, themaId, stufe, schwierigkeit, frage: zusammen(r.frage), hinweise: r.hinweise.map(gross), erklaerung: { schritte: [{ titel: 'So geht es', text: r.weg, bild: null }], merke: r.hinweise[1], merkeBild: null, kontrolle: r.weg } }
    if (w) {
      /* Alle Bilder im gleichen Massstab */
      const m = [w.muster, ...w.figuren.map((x) => x.f)].map(masse), gross = { b: Math.max(...m.map((x) => x.b)), h: Math.max(...m.map((x) => x.h)) }
      return { ...gemeinsam, bild: { svg: kaestchenSvg(w.muster, gross), alt: 'Muster aus Kästchen' }, richtig: w.richtig, mischen: true, antworten: w.figuren.map((x) => ({ text: '', svg: kaestchenSvg(x.f, gross), alt: 'Figur aus Kästchen', feedback: x.text })) }
    }
    const s = r.spiel!
    return { ...gemeinsam, bild: null, antworten: [{ text: s.art === 'wSortieren' ? spielTextW(s, spielLoesungW(s)) : gross(spielTextF(s, spielLoesungF(s))), feedback: gross(r.weg) }], richtig: 0, mischen: false, spiel: s }
  }))
}
export const hatFlaechenErklaerung = (a: Aufgabe) => rohe.has(a.id)
/** Mitmach-Erklärung: die Schritte zu dieser Aufgabe, am Schluss die Aufgabe selbst */
export const flaechenWeg = (a: Aufgabe): ErkKarte[] => [...rohe.get(a.id)!.schritte().map((k) => ({ ...k, auftrag: zusammen(k.auftrag), tipp: zusammen(k.tipp), lob: zusammen(k.lob), loesung: zusammen(k.loesung) })), flaechenKarte(a, 'Deine Aufgabe')]
export function flaechenKarte(a: Aufgabe, titel: string, neu = false): ErkKarte {
  const r = rohe.get(a.id)!, w = r.wahl, n = neu ? { neu } : {}
  if (!w) return { titel, auftrag: a.frage, bild: null, label: '', art: 'spiel', spiel: a.spiel, richtig: a.antworten[0].text, tipp: '', loesung: gross(r.weg), lob: gross(r.weg), ...n }
  const namen = w.figuren.map((_, i) => `Figur ${i + 1}`)
  return { titel, auftrag: a.frage, bild: { art: 'flaechen', f: { art: 'umlegen', muster: w.muster, figuren: w.figuren.map((x) => x.f), namen, neu: namen.map((_, i) => i) } }, label: '', art: 'wahl', wahl: namen, richtig: namen[w.richtig], tipp: w.tipp, loesung: r.weg, lob: r.weg, ...n }
}
/** Für «Jetzt du»: Aufgaben mit der gleichen Handlung */
export const flaechenBauart = (a: Aufgabe) => `${a.vorlage}|${a.schwierigkeit}|${a.spiel?.art === 'fBauen' ? a.spiel.ziele.map((z) => (z.seite ? 's' : '')).join() : a.spiel?.art === 'fRechnen' ? a.spiel.felder[0].name : a.spiel?.art === 'fSchere' || a.spiel?.art === 'fTippen' ? a.frage : ''}`

/** Fragen mit vier Antworten für Live-Quiz und Wandtafel */
export function flaechenAuswahl(): Aufgabe[] {
  return FLAECHEN_VORLAGEN.flatMap((v) => flaechenAufgaben(v)).flatMap((a): Aufgabe[] => {
    const { spiel: s, ...rest } = a
    /* Schattenflächen brauchen ihr Bild */
    if (s?.art === 'fRechnen' && s.felder.length === 1 && !s.zusammen) {
      const f = s.felder[0], falsch = [...new Set([...s.fehler.map((x) => x.werte[0]!), f.wert + 2, f.wert - 1, f.wert + 1].map(glatt))].filter((x) => x > 0 && x !== f.wert).slice(0, 3)
      return [{ ...rest, id: `${a.id}-wahl`, bild: s.skizze ? { svg: skizzeSvg(s.skizze), alt: 'Figur mit Längen' } : null, richtig: 0, mischen: true, antworten: [f.wert, ...falsch].map((x, i) => ({ text: gross(`${x} ${f.einheit}`), feedback: i ? s.fehler.find((e) => e.werte[0] === x)?.text ?? s.tipp : a.antworten[0].feedback })) }]
    }
    if (s?.art === 'fSchnitt') {
      const falsch = [...new Set([...s.fehler.map((x) => x.wert), s.wert + 2, s.wert - 1, s.wert + 1])].filter((x) => x !== s.wert).slice(0, 3)
      return [{ ...rest, id: `${a.id}-wahl`, frage: 'Wie gross ist die Fläche dieser Figur?', bild: { svg: skizzeSvg({ ecken: seiten(s.figur).map((x) => x.a), lab: s.lab }), alt: 'Figur mit Längen' }, richtig: 0, mischen: true, antworten: [s.wert, ...falsch].map((x, i) => ({ text: `${x} cm²`, feedback: i ? s.fehler.find((e) => e.wert === x)?.text ?? s.tipp : a.antworten[0].feedback })) }]
    }
    if (s?.art === 'fSchere') {
      const paare = [[s.umfang, s.flaeche], ...[['gleich', 'kleiner'], ['kleiner', 'kleiner'], ['grösser', 'kleiner'], ['grösser', 'grösser'], ['kleiner', 'gleich']].filter(([u, f]) => u !== s.umfang || f !== s.flaeche)].slice(0, 4)
      return [{ ...rest, id: `${a.id}-wahl`, bild: { svg: vergleichSvg(s.vorher, s.nachher), alt: 'Figur vorher und nachher' }, richtig: 0, mischen: true, antworten: paare.map(([u, f], i) => ({ text: `Umfang ${u}, Fläche ${f}`, feedback: i ? (u !== s.umfang ? s.tippU : s.tippF) : a.antworten[0].feedback })) }]
    }
    if (s?.art !== 'fZahl') return []
    const andere = [...new Set([...s.fehler.map((x) => x.wert), s.wert + 2, s.wert - 2, s.wert + 1])].filter((x) => x > 0 && x !== s.wert).slice(0, 3)
    const text = (x: number) => (s.einheit === 'cm' ? `${x} cm` : String(x))
    return [{ ...rest, id: `${a.id}-wahl`, bild: { svg: kaestchenSvg(s.figur, { teppich: s.teppich }), alt: 'Figur aus Kästchen' }, richtig: 0, mischen: true, antworten: [{ text: text(s.wert), feedback: a.antworten[0].feedback }, ...andere.map((x) => ({ text: text(x), feedback: s.fehler.find((f) => f.wert === x)?.text ?? s.tipp }))] }]
  })
}
