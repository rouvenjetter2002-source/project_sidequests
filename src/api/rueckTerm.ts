/* Rückmeldungen für «Stimmt das?» und «Was ist passiert?»: Zu jeder Beschreibung gehört das, was bei diesem Fehler herauskäme.
   Dazu die Probe mit einer Zahl für eingetippte Terme. */
import { normiereTerm } from './termEingabe'
import { wertVon } from './termRechner'

type X = string | number
/** Beschreibung passt nicht zum behaupteten Ergebnis «da» */
export const beiDiesemFehler = (x: X, da: X) => (typeof x === 'number' ? `Bei diesem Fehler käme ${x} heraus, nicht ${da}.` : `Bei diesem Fehler stünde da ${x}, nicht ${da}.`)
/** Gewählt wurde «richtig gerechnet», aber es ist falsch */
export const dochFalsch = (richtig: X, da: X) => `Rechne nach: Es gibt ${richtig}, nicht ${da}.`

const eins = (t: string) => [...new Set(t.match(/[a-z]/g) ?? [])]
/** Sagt nach einem falschen Term, was er für eine einfache Zahl ergibt. Leer, wenn die Probe hier nicht hilft. */
export function probeSatz(eingabe: string, richtig: string): string {
  const e = normiereTerm(eingabe), r = normiereTerm(richtig)
  const [L, zweiter] = eins(r), andere = eins(e).filter((b) => !eins(r).includes(b))
  if (!L) return ''
  if (andere.length) return zweiter ? '' : `In der Aufgabe steht der Buchstabe ${L}, nicht ${andere[0]}.`
  if (zweiter) return ''
  let verglichen = 0
  for (const x of [2, 3, 5]) {
    const we = wertVon(e, { [L]: x }), wr = wertVon(r, { [L]: x })
    if (!Number.isInteger(we) || !Number.isInteger(wr)) continue
    verglichen++
    if (we !== wr) return `Probe mit ${L} = ${x}: Dein Term gibt ${String(we).replace('-', '−')}. Es müsste aber ${String(wr).replace('-', '−')} geben.`
  }
  return verglichen === 3 ? 'Der Wert stimmt schon. Der Term hat aber noch nicht die gesuchte Form.' : ''
}
