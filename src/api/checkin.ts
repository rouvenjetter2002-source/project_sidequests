/* Prüft gespeicherte Antworten aus früheren Lernkontrollen (Ansicht der Lehrperson) und Antworten im Live-Quiz. */
import type { CheckInFrage } from './types'
import { hoelzchenPlaetze } from './hoelzchen'

function termWert(text: string, variable: string, v: number): number | null {
  const t = text.toLowerCase().replace(/\s+/g, '').replace(/[·×]/g, '*').replace(/[−–]/g, '-').replace(/,/g, '.')
  if (!t || !new RegExp(`^[0-9${variable}+\\-*().]+$`).test(t)) return null
  const s = t.replace(new RegExp(`(\\d|\\)|${variable})(?=[${variable}(])`, 'g'), '$1*').replace(new RegExp(`(${variable}|\\))(?=\\d)`, 'g'), '$1*')
  let i = 0
  const ausdruck = (): number => {
    let w = produkt()
    while (s[i] === '+' || s[i] === '-') w = s[i++] === '+' ? w + produkt() : w - produkt()
    return w
  }
  const produkt = (): number => {
    let w = faktor()
    while (s[i] === '*') {
      i++
      w *= faktor()
    }
    return w
  }
  const faktor = (): number => {
    if (s[i] === '-') {
      i++
      return -faktor()
    }
    if (s[i] === '(') {
      i++
      const w = ausdruck()
      if (s[i++] !== ')') throw new Error('Klammer')
      return w
    }
    if (s[i] === variable) {
      i++
      return v
    }
    const m = /^\d+(\.\d+)?/.exec(s.slice(i))
    if (!m) throw new Error('Zahl')
    i += m[0].length
    return Number(m[0])
  }
  try {
    const w = ausdruck()
    return i === s.length && Number.isFinite(w) ? w : null
  } catch {
    return null
  }
}
const termStimmt = (text: string, f: NonNullable<CheckInFrage['term']>) => [1, 2, 3, 5, 8].every((v) => termWert(text, f.variable, v) === f.a * v + f.b)

/** Antwort «Weiss ich nicht»: zählt als nicht gekonnt */
export const WEISS_NICHT = 'weiss'

/** Eine Antwort ist ein Text: bei «legen» eine Reihe aus 0 und 1 (ein Zeichen pro Platz), bei «wahl» die Nummer, bei «zahl» die Zahl */
export function istRichtig(f: CheckInFrage, antwort: string | undefined): boolean {
  if (antwort === undefined || antwort === '') return false
  if (f.legen && f.folge) {
    const plaetze = hoelzchenPlaetze(f.folge.form, f.folge.n + 1)
    return plaetze.length === antwort.length && plaetze.every((p, i) => (antwort[i] === '1') === (p.fig <= f.folge!.n))
  }
  if (f.term) return termStimmt(antwort, f.term)
  if (f.wahl) return Number(antwort) === f.wahl.richtig
  if (f.zahl !== undefined) {
    const z = Number(antwort.trim().replace(',', '.'))
    return Number.isFinite(z) && z === f.zahl
  }
  return false
}
