/*
  Thema «Winkel und Konstruktionen»: 7 Level, je 2 Lernziele mit je 2 Aufgabentypen, bis 40 Aufgaben pro Schwierigkeit.
  Die Aufgaben stehen in winkelStufe1.ts bis winkelStufe67.ts, die Regeln in winkelSpiel.ts, die Zeichnungen in winkelFigur.ts.
*/
import type { ErkKarte } from './erklaerungKarte'
import type { Aufgabe, Schwierigkeit, Stufe } from './types'
import type { WErzeuger, WRoh } from './winkelBau'
import { figurSvg } from './winkelFigur'
import { spielLoesungW, spielTextW } from './winkelSpiel'
import { WINKEL1 } from './winkelStufe1'
import { WINKEL2 } from './winkelStufe2'
import { WINKEL3, WINKEL4 } from './winkelStufe34'
import { WINKEL5 } from './winkelStufe5'
import { WINKEL6, WINKEL7 } from './winkelStufe67'
import { karteWinkel } from './winkelBau'

const ERZEUGER: Record<string, WErzeuger> = { ...WINKEL1, ...WINKEL2, ...WINKEL3, ...WINKEL4, ...WINKEL5, ...WINKEL6, ...WINKEL7 }
export const WINKEL_VORLAGEN = Object.keys(ERZEUGER)
export const WINKEL_NAMEN: Record<string, string> = {
  'winkel1-sortieren': 'Winkel in Körbe sortieren', 'winkel1-drehen': 'Winkel einstellen', 'winkel1-teile': 'Scheitel und Schenkel antippen', 'winkel1-ordnen': 'Winkel der Grösse nach ordnen',
  'winkel2-messen': 'Mit dem Geodreieck messen', 'winkel2-bezeichnen': 'Winkel mit drei Buchstaben', 'winkel2-schaetzen': 'Nach Gefühl einstellen', 'winkel2-uhr': 'Winkel an der Uhr',
  'winkel3-legen': 'Winkelplättchen legen', 'winkel3-rechnen': 'Nebenwinkel und voller Winkel', 'winkel3-kreuzung': 'Alle Winkel an der Kreuzung', 'winkel3-paare': 'Winkelpaare antippen',
  'winkel4-dreieck': 'Der fehlende Winkel im Dreieck', 'winkel4-abreissen': 'Drei Ecken, ein Dreieck', 'winkel4-viereck': 'Winkel im Viereck', 'winkel4-zerlegen': 'Vielecke zerlegen',
  'winkel5-gleiche': 'Winkel an Parallelen antippen', 'winkel5-rechnen': 'Rechnen an Parallelen', 'winkel5-gleichschenklig': 'Gleichschenklige Dreiecke', 'winkel5-bauen': 'Dreieck auf dem Gitter bauen',
  'winkel6-reihenfolge': 'Konstruktion ordnen', 'winkel6-erkennen': 'Was zeigt die Linie?', 'winkel6-ort': 'Den richtigen Ort finden', 'winkel6-rechnen': 'Rechnen mit Konstruktionen',
  'winkel7-staebe': 'Drei Stäbe, ein Dreieck', 'winkel7-anzahl': 'Wie viele Dreiecke gibt es?', 'winkel7-kreismitte': 'Mittelpunkt finden', 'winkel7-thales': 'Winkel im Halbkreis',
}
const rohe = new Map<string, WRoh>()
/** Alle Aufgaben einer Vorlage */
export function winkelAufgaben(vorlage: string, themaId = 'm9'): Aufgabe[] {
  const stufe = Number(vorlage[6]) as Stufe
  return ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => ERZEUGER[vorlage](schwierigkeit).map((r, i): Aufgabe => {
    const id = `${vorlage}-${schwierigkeit}-${i}`
    /* Ein typischer Fehler, der bei diesen Zahlen zufällig stimmt, ist kein Fehler */
    if (r.spiel.art === 'wZahlen') r.spiel.felder.forEach((f) => { f.fehler = f.fehler?.filter((x) => x.wert !== f.wert) })
    rohe.set(id, r)
    return {
      id, vorlage, themaId, stufe, schwierigkeit, frage: r.frage, bild: null, antworten: [{ text: spielTextW(r.spiel, spielLoesungW(r.spiel)), feedback: r.weg }], richtig: 0, mischen: false, hinweise: [...r.hinweise], spiel: r.spiel,
      erklaerung: { schritte: [{ titel: 'So geht es', text: r.weg, bild: null }], merke: r.hinweise[1], merkeBild: null, kontrolle: r.weg },
    }
  }))
}
export const hatWinkelErklaerung = (a: Aufgabe) => rohe.has(a.id)
/** Mitmach-Erklärung: die Schritte zu dieser Aufgabe, am Schluss die Aufgabe selbst */
export function winkelWeg(a: Aufgabe): ErkKarte[] {
  const r = rohe.get(a.id)!
  return [...r.schritte(), winkelKarte(a, 'Deine Aufgabe')]
}
export const winkelKarte = (a: Aufgabe, titel: string, neu = false): ErkKarte => ({ titel, auftrag: a.frage, bild: null, label: '', art: 'spiel', spiel: a.spiel, richtig: a.antworten[0].text, tipp: '', loesung: a.antworten[0].feedback, lob: a.antworten[0].feedback, ...(neu ? { neu } : {}) })
/** Für «Jetzt du»: Aufgaben mit der gleichen Handlung und den gleichen Fragen */
export const winkelBauart = (a: Aufgabe) => { const s = a.spiel!; return `${a.vorlage}|${a.schwierigkeit}|${s.art}|${s.art === 'wZahlen' ? s.felder.map((f) => f.name).sort().join() : s.art === 'wPunkt' ? s.soll.map((b) => b.art).join() : ''}` }

/* ---------- Fragen mit vier Antworten für Live-Quiz und Wandtafel ---------- */
const ARTEN = ['ein spitzer Winkel', 'ein rechter Winkel', 'ein stumpfer Winkel', 'ein gestreckter Winkel', 'ein überstumpfer Winkel']
const LINIEN = ['eine Mittelsenkrechte', 'eine Winkelhalbierende', 'ein Lot', 'eine Parallele']
export function winkelAuswahl(): Aufgabe[] {
  const l: Aufgabe[] = []
  const dazu = (a: Aufgabe, id: string, frage: string, bild: Aufgabe['bild'], richtig: string, falsch: string[], weg: string) => {
    const { spiel, ...rest } = a
    void spiel
    if (falsch.length === 3 && new Set([richtig, ...falsch]).size === 4) l.push({ ...rest, id: `${a.id}-${id}`, frage, bild, richtig: 0, mischen: true, antworten: [{ text: richtig, feedback: weg }, ...falsch.map((text) => ({ text, feedback: a.hinweise[1] }))] })
  }
  for (const v of WINKEL_VORLAGEN) for (const a of winkelAufgaben(v)) {
    const s = a.spiel!, weg = a.antworten[0].feedback
    if (s.art === 'wZahlen') {
      const f = s.felder[s.felder.length - 1], e = f.einheit === undefined ? '°' : f.einheit && ` ${f.einheit}`, w = f.wert
      const andere = [...new Set([...(f.fehler ?? []).map((x) => x.wert), ...s.felder.map((x) => x.wert), ...(e === '°' ? [180 - w, w + 10, w - 10, w + 20] : [w + 1, w - 1, w + 2])])].filter((x) => x > 0 && x !== w && Number.isInteger(x)).slice(0, 3)
      const frage = s.felder.length > 1 ? `${a.frage.replace(/ [^.?]*\?$/, '')} Wie gross ist ${f.name}?` : a.frage
      if (s.felder.length > 1 && !/^[α-ω]$/.test(f.name)) continue
      dazu(a, 'wahl', frage, { svg: figurSvg(s.figur), alt: s.figur.alt, breit: true }, `${w}${e}`, andere.map((x) => `${x}${e}`), weg)
    } else if (v === 'winkel1-sortieren' && s.art === 'wSortieren') s.karten.slice(0, 2).forEach((k, i) => {
      const r = ARTEN[s.richtig[i]], g = k.figur!.boegen![0], f = karteWinkel(g.von, g.bis - g.von)
      dazu(a, `wahl${i}`, 'Was für ein Winkel ist das?', { svg: figurSvg(f), alt: 'Winkel' }, r, ARTEN.filter((x) => x !== r).slice(0, 3), a.hinweise[1])
    })
    else if (v === 'winkel6-erkennen' && s.art === 'wSortieren' && s.karten[0].figur) s.karten.slice(0, 2).forEach((k, i) => dazu(a, `wahl${i}`, 'Was zeigt die blaue Linie?', { svg: figurSvg(k.figur!), alt: 'Konstruktion' }, LINIEN[s.richtig[i]], LINIEN.filter((_, x) => x !== s.richtig[i]), a.hinweise[1]))
  }
  return l
}
