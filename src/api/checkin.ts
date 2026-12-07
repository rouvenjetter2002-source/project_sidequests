/*
  Die Fragen des Check-Ins einer Lektion, pro Niveau. Der Check-In prüft, was man schon kann.
  Es gibt keine Hinweise, keine Erklärung und keine Rückmeldung während der Fragen.
  Jede Frage gehört zu einem Lernziel (Nummern aus lernziele.ts). Pro Niveau sind es andere Fragen:
  leicht = 4 Fragen, mittel = 5 Fragen, schwer = 6 Fragen.
*/
import type { CheckInFrage, Niveau } from './types'
import { hoelzchenPlaetze } from './hoelzchen'

const A = 'tv-figurenfolgen-weiter'
const B = 'tv-figurenfolgen-term'
const C = 'tv-terme-x'

const CHECKIN: Record<string, Partial<Record<Niveau, CheckInFrage[]>>> = {
  'm6-1-figurenfolgen-terme': {
    mittel: [
      { id: 'm1', lernziel: A, text: 'Lege Figur 6.', legen: true, folge: { form: 'dreiecke', n: 6, zeige: [1, 2, 3] } },
      { id: 'm2', lernziel: A, text: 'Wie viele Hölzchen hat Figur 10?', zahl: 21, folge: { form: 'dreiecke', n: 10, zeige: [1, 2, 3] } },
      {
        id: 'm3',
        lernziel: B,
        text: 'Welcher Term sagt, wie viele Hölzchen Figur n hat?',
        folge: { form: 'dreiecke', n: 0, zeige: [1, 2, 3] },
        wahl: { antworten: ['3·n', 'n+2', '2·n+1', '2·(n+1)'], richtig: 2 },
      },
      { id: 'm4', lernziel: B, text: 'Der Term ist 5·n+1. Wie viele Hölzchen hat Figur 8?', zahl: 41, folge: { form: 'sechsecke', n: 8, zeige: [1, 2, 3] } },
      { id: 'm5', lernziel: C, text: 'Eine Figur hat 3·x+1 Hölzchen. Es sind 10 Hölzchen. Wie gross ist x?', zahl: 3 },
    ],
  },
}

/** Die Check-In-Fragen eines Niveaus (leer, wenn es dafür noch keinen Check-In gibt) */
export const checkInFragen = (lektionId: string, niveau: Niveau): CheckInFrage[] => CHECKIN[lektionId]?.[niveau] ?? []

/** Eine Antwort ist ein Text: bei «legen» eine Reihe aus 0 und 1 (ein Zeichen pro Platz), bei «wahl» die Nummer, bei «zahl» die Zahl */
export function istRichtig(f: CheckInFrage, antwort: string | undefined): boolean {
  if (antwort === undefined || antwort === '') return false
  if (f.legen && f.folge) {
    const plaetze = hoelzchenPlaetze(f.folge.form, f.folge.n + 1)
    return plaetze.length === antwort.length && plaetze.every((p, i) => (antwort[i] === '1') === (p.fig <= f.folge!.n))
  }
  if (f.wahl) return Number(antwort) === f.wahl.richtig
  if (f.zahl !== undefined) {
    const z = Number(antwort.trim().replace(',', '.'))
    return Number.isFinite(z) && z === f.zahl
  }
  return false
}
