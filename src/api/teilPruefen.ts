/* Stimmt eine eingetippte oder gewählte Antwort? Dieselben Regeln gelten beim Üben, in der Lernkontrolle und in der Prüfung.
   Für «zahl», «term» und «wahl» (bei «wahl» ist die Eingabe die Nummer der Antwort). */
import type { AufgabeTeil } from './types'
import { bruchTermStatus } from './bruchTerm'
import { formelFertig, formelStimmt } from './formelUmstellen'
import { termStimmt } from './termEingabe'
import { wortSchluessel } from './spracheSpiel'
import { istKurzerTerm, klammerFaktor, termGleich, termWert } from './termPruefen'

export const zahlNorm = (s: string) => s.trim().replace(',', '.').replace(/\s+/g, '')

/** Deutsch: Gross und klein, Satzzeichen und Abstände zählen nicht */
const wortNorm = (s: string) => wortSchluessel(s.replace(/[.,;:!?«»"„“]/g, ' '))
export const wortStimmt = (eingabe: string, richtig: string): boolean => wortNorm(eingabe) === wortNorm(richtig)

export function teilStimmt(t: AufgabeTeil, eingabe: string): boolean {
  if (t.art === 'wahl') return eingabe !== '' && Number(eingabe) === Number(t.richtig)
  if (t.art === 'wort') return [t.richtig, ...(t.auch ?? [])].some((r) => wortStimmt(eingabe, r))
  if (t.bruch) return bruchTermStatus(eingabe, t.richtig) === 'richtig'
  if (t.formel) return formelStimmt(eingabe, t.richtig) && (!t.fertig || formelFertig(eingabe, t.richtig))
  if (t.klammer) return termGleich(eingabe, t.richtig) && klammerFaktor(eingabe) === klammerFaktor(t.richtig)
  if (t.art === 'term') return termStimmt(eingabe, t.richtig) || ((t.kurz || t.gleichwertig || !!t.anders) && termGleich(eingabe, t.richtig))
  const zahl = zahlNorm(eingabe)
  if (t.gegenbeispiel) { const [a, b] = t.gegenbeispiel.map((x) => termWert(x, Number(zahl))); return /^\d+(\.\d+)?$/.test(zahl) && a !== b }
  if (t.nichtTeilbar) { const w = /^\d+$/.test(zahl) ? termWert(t.nichtTeilbar[0], Number(zahl)) : null; return w !== null && w % t.nichtTeilbar[1] !== 0 }
  return zahl === zahlNorm(t.richtig)
}

/** Stimmt, aber noch nicht so geschrieben wie verlangt (sonst leer). Beim Üben darf das Kind dann nochmals schreiben. */
export function teilNochNicht(t: AufgabeTeil, eingabe: string): string {
  if (t.art !== 'term') return ''
  if (t.bruch) return bruchTermStatus(eingabe, t.richtig) === 'ungekuerzt' ? 'Das ist gleich viel, aber du kannst noch weiter kürzen.' : ''
  if (t.anders && zahlNorm(eingabe) === zahlNorm(t.anders)) return 'Das ist genau derselbe Term. Schreibe ihn anders auf.'
  if (t.klammer && !teilStimmt(t, eingabe) && termGleich(eingabe, t.richtig)) return 'Der Wert stimmt. Schreibe ihn als Zahl mal Klammer, mit der grössten Zahl vor der Klammer.'
  if (t.kurz && teilStimmt(t, eingabe) && !istKurzerTerm(eingabe)) return eingabe.includes('(') ? 'Das stimmt, aber die Klammer soll weg.' : 'Das stimmt, aber es geht noch kürzer.'
  return ''
}
