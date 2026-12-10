/*
  Viele Aufgaben auf einmal einfügen.
  - Aus Excel (Spalten mit Tab getrennt): Frage | richtige Antwort | falsche Antwort | falsche Antwort …
  - Aus Word (Blöcke mit Leerzeile dazwischen): erste Zeile die Frage, darunter die Antworten, die richtige mit «*».
    Freiwillig eine Zeile «Erklärung: …».
*/
import { entwurfFehler, leererEntwurf, type AufgabenEntwurf } from './hubAufgaben'
import type { Stufe } from './types'
import { liesZahl } from './zahlEingabe'

export interface EingefuegteAufgabe {
  /** Was in der Vorschau steht */
  titel: string
  entwurf: AufgabenEntwurf | null
  fehler: string
}

const sauber = (t: string) => t.trim().replace(/\s+/g, ' ')
const STIMMT: Record<string, boolean> = { stimmt: true, 'stimmt nicht': false }

function bauen(frage: string, richtige: string, falsche: string[], erklaerung: string, stufe: Stufe): EingefuegteAufgabe {
  const titel = frage || richtige
  const mitFehler = (fehler: string): EingefuegteAufgabe => ({ titel, entwurf: null, fehler })
  if (!frage) return mitFehler('Die Frage fehlt.')
  if (!richtige) return mitFehler('Die richtige Antwort fehlt.')

  let e: AufgabenEntwurf
  const stimmt = STIMMT[richtige.toLocaleLowerCase('de-CH')]
  if (stimmt !== undefined && falsche.length === 0) {
    e = leererEntwurf('stimmt')
    e.stimmt = stimmt
  } else if (falsche.length === 0) {
    if (liesZahl(richtige) === null) return mitFehler('Es fehlt eine falsche Antwort.')
    e = leererEntwurf('zahl')
    e.zahlWert = richtige
  } else {
    e = leererEntwurf('auswahl')
    e.antworten = [richtige, ...falsche]
    e.richtig = 0
    e.mischen = true
  }
  e.frage = frage
  e.stufe = stufe
  e.erklaerung = erklaerung || `Richtig ist: ${richtige}`
  const f = entwurfFehler(e)
  const erster = f.frage ?? f.antworten ?? Object.values(f.antwort ?? {})[0] ?? f.zahlWert ?? f.erklaerung
  if (erster) return mitFehler(erster)
  return { titel, entwurf: e, fehler: '' }
}

function ausTabelle(zeilen: string[], stufe: Stufe): EingefuegteAufgabe[] {
  return zeilen
    .map((z) => z.split('\t').map(sauber))
    .filter((s, i) => s.some(Boolean) && !(i === 0 && s[0]?.toLocaleLowerCase('de-CH') === 'frage'))
    .map(([frage = '', richtige = '', ...rest]) => bauen(frage, richtige, rest.filter(Boolean), '', stufe))
}

function ausBloecken(text: string, stufe: Stufe): EingefuegteAufgabe[] {
  return text
    .split(/\n\s*\n/)
    .map((b) => b.split('\n').map(sauber).filter(Boolean))
    .filter((b) => b.length > 0)
    .map(([frage = '', ...rest]) => {
      let erklaerung = ''
      const antworten: { text: string; richtig: boolean }[] = []
      for (const zeile of rest) {
        const erkl = /^erklärung\s*:\s*(.*)$/i.exec(zeile)
        if (erkl) {
          erklaerung = erkl[1] ?? ''
          continue
        }
        /* Aufzählungszeichen und «a)», «1.» am Anfang gehören nicht zur Antwort */
        const ohne = zeile.replace(/^(?:[-•–]\s+|[a-fA-F][).]\s+|\d[).]\s+)/, '')
        const richtig = ohne.startsWith('*') || ohne.endsWith('*')
        antworten.push({ text: sauber(ohne.replace(/^\*|\*$/g, '')), richtig })
      }
      const markiert = antworten.filter((a) => a.richtig)
      if (antworten.length === 1) return bauen(frage, antworten[0]?.text ?? '', [], erklaerung, stufe)
      if (markiert.length !== 1) return { titel: frage, entwurf: null, fehler: 'Markiere genau eine richtige Antwort mit * davor.' }
      return bauen(frage, markiert[0]?.text ?? '', antworten.filter((a) => !a.richtig).map((a) => a.text), erklaerung, stufe)
    })
}

export function aufgabenAusText(text: string, stufe: Stufe): EingefuegteAufgabe[] {
  const t = text.replace(/\r\n?/g, '\n')
  if (!t.trim()) return []
  return t.includes('\t') ? ausTabelle(t.split('\n'), stufe) : ausBloecken(t, stufe)
}
