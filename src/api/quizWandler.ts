/* Aufgaben zum Eintippen, Anmalen oder Antippen als Fragen mit vier Antworten, nur fürs Live-Quiz.
   Regel: Jedes Thema mit Aufgaben steht auch im Live-Quiz (geprüft in quizWandler.test.ts).
   Die falschen Antworten sind zuerst die typischen Fehler der Aufgabe, erst danach Zahlen in der Nähe. */
import { KOPF_THEMA } from './kopfrechnen'
import { tausender as t } from './zahlAnzeige'
import type { Aufgabe } from './types'

const streu = (text: string): number => { let h = 7; for (const c of text) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h >>> 3 }
const drehen = <T>(l: T[], n: number): T[] => (l.length ? [...l.slice(n % l.length), ...l.slice(0, n % l.length)] : l)

function frageMitVier(a: Aufgabe, frage: string, richtig: string, falsch: { text: string; feedback: string }[]): Aufgabe[] {
  if (falsch.length !== 3 || new Set([richtig, ...falsch.map((x) => x.text)].map((x) => x.toLocaleLowerCase('de-CH'))).size !== 4) return []
  const { spiel, zahl, ...rest } = a
  void spiel; void zahl
  return [{ ...rest, id: `${a.id}-quiz`, frage, antworten: [{ text: richtig, feedback: a.antworten[0].feedback }, ...falsch], richtig: 0, mischen: true }]
}

/* ---------- Kopfrechnen ---------- */

/** Zahlen in der Nähe: kleine Ergebnisse knapp daneben, grosse um einen Zehner oder Hunderter */
function nachbarn(w: number, dreh: number): number[] {
  const weiten = w <= 20 ? [1, 2, 3] : w >= 200 && w % 100 === 0 ? [100, 200, 10, 20] : w % 10 === 0 ? [10, 20, 5] : [10, 1, 2, 20]
  /* Mal alle grösser, mal alle kleiner, mal gemischt: Die Lösung soll nicht immer in der Mitte liegen */
  const mehr = weiten.map((d) => w + d), weniger = weiten.map((d) => w - d)
  return dreh % 5 < 2 ? [...mehr, ...weniger] : dreh % 5 < 4 ? [...weniger, ...mehr] : weiten.flatMap((d) => [w + d, w - d])
}
function kopfFrage(a: Aufgabe): Aufgabe[] {
  const z = a.zahl!, w = z.wert, h = streu(a.id)
  /* Eine Zahl aus der Rechnung selbst oder eine viel zu grosse erkennt man sofort als falsch */
  const inFrage = new Set((a.frage.replace(/['’]/g, '').match(/\d+/g) ?? []).map(Number))
  const geht = (x: number) => x > 0 && x !== w && !inFrage.has(x) && (Math.abs(x - w) <= 3 || (x >= w / 2 && x <= w * 2))
  /* Eine Null zu viel oder zu wenig ist ein typischer Fehler */
  const nullen = (x: number) => w >= 20 && !inFrage.has(x) && (x === w * 10 || x * 10 === w)
  const alle = drehen((z.fehler ?? []).filter((x) => geht(x.wert) || nullen(x.wert)), h)
  /* Meist zwei typische Fehler und eine Zahl in der Nähe, sonst drei typische */
  const typisch = h % 3 ? alle.slice(0, 2) : alle
  const werte = [...new Set([...typisch.map((x) => x.wert), ...nachbarn(w, h).filter(geht), ...nachbarn(w, h).filter((x) => x > 0)])].slice(0, 3)
  const luecke = !/\?$/.test(a.frage)
  return frageMitVier(a, luecke ? `Welche Zahl fehlt? ${a.frage.replace('?', '□')}` : a.frage, t(w),
    werte.map((x) => ({ text: t(x), feedback: typisch.find((f) => f.wert === x)?.text ?? z.rueck?.sonst ?? '' })))
}

/* ---------- Wortarten ---------- */

const WORTARTEN = ['Nomen', 'Verb', 'Adjektiv', 'Pronomen']
const ohneZeichen = (w: string) => w.replace(/[.,!?;:]+$/, '')

function wortFrage(a: Aufgabe): Aufgabe[] {
  const s = a.spiel!, h = streu(a.id), tipp = a.hinweise[1]
  if (s.art === 'sSatz') {
    const woerter = s.woerter.map(ohneZeichen), satz = `«${s.woerter.join(' ')}»`, richtig = s.richtig
    if (a.vorlage === 'wortarten2-anmalen') {
      const moeglich = woerter.flatMap((w, i) => (richtig[i] && woerter.filter((x) => x === w).length === 1 ? [i] : []))
      if (!moeglich.length) return []
      const i = moeglich[h % moeglich.length], r = WORTARTEN[Number(richtig[i])]
      return frageMitVier(a, `${satz} Welche Wortart ist «${woerter[i]}»?`, r, WORTARTEN.filter((x) => x !== r).map((text) => ({ text, feedback: tipp })))
    }
    /* Level 6 und 7: gleiches Wort, andere Wortart. Gefragt ist einer der Sätze */
    if (a.vorlage === 'wortarten6-gleich' || (a.vorlage === 'wortarten7-doppel' && s.saetze)) {
      const name = (f: string) => (f === '5' ? 'Partikel' : WORTARTEN[Number(f)]), i = h % woerter.length, r = name(richtig[i]), t = s.saetze![i]
      const ganz = `${t[0]} ${woerter[i]} ${t[1]}`.trim().replace(/ (?=[.,?!])/g, '')
      return frageMitVier(a, `«${ganz}» Welche Wortart ist «${woerter[i]}» hier?`, r, drehen([...WORTARTEN, 'Partikel'].filter((x) => x !== r), h).slice(0, 3).map((text) => ({ text, feedback: tipp })))
    }
    /* Level 5: alle fünf Wortarten (5 ist die Partikel) */
    if (a.vorlage === 'wortarten5-anmalen') {
      const name = (f: string) => (f === '5' ? 'Partikel' : WORTARTEN[Number(f)])
      const moeglich = woerter.flatMap((w, i) => (woerter.filter((x) => x.toLowerCase() === w.toLowerCase()).length === 1 ? [i] : [])), i = moeglich[h % moeglich.length], r = name(richtig[i])
      return frageMitVier(a, `${satz} Welche Wortart ist «${woerter[i]}»?`, r, drehen([...WORTARTEN, 'Partikel'].filter((x) => x !== r), h).slice(0, 3).map((text) => ({ text, feedback: tipp })))
    }
    if (a.vorlage === 'wortarten2-verbteile') {
      const teile = woerter.filter((_, i) => richtig[i]), andere = woerter.filter((_, i) => !richtig[i])
      if (teile.length !== 2) return []
      const fremd = andere[andere.length - 1]
      return frageMitVier(a, `${satz} Welche Wörter gehören zum Verb?`, `${teile[0]} und ${teile[1]}`,
        [`nur ${teile[0]}`, `nur ${teile[1]}`, `${teile[0]} und ${fremd}`].map((text) => ({ text, feedback: tipp })))
    }
    return []
  }
  if (s.art !== 'sForm' || !['wortarten2-grundform', 'wortarten3-gemeint'].includes(a.vorlage ?? '')) return []
  const falsch = (s.fehler ?? []).filter((x) => !s.richtig.includes(x.wert)).map((x) => ({ text: x.wert, feedback: x.text }))
  if (a.vorlage === 'wortarten2-grundform') return frageMitVier(a, `«${s.reihe[0]}» Wie heisst das Verb in der Grundform?`, s.richtig[0], falsch.filter((x) => x.text.length > 3 || ['hat', 'ist'].includes(x.text)).slice(0, 3))
  /* Nur echte Personalpronomen, keine Artikel */
  const pronomen = falsch.filter((x) => ['er', 'sie', 'es', 'ihn', 'ihm', 'ihr', 'ihnen'].includes(x.text))
  return frageMitVier(a, `«${s.reihe.join(' ')}» Welches Personalpronomen passt in die Lücke?`, s.richtig[0], drehen(pronomen, h).slice(0, 3))
}

/** Zusätzliche Quizfragen aus Aufgaben, die keine Antworten zum Auswählen haben */
export function quizWandeln(pool: readonly Aufgabe[]): Aufgabe[] {
  return pool.flatMap((a) => (a.themaId === KOPF_THEMA && a.zahl ? kopfFrage(a) : a.themaId === 'd1' && a.spiel ? wortFrage(a) : []))
}
