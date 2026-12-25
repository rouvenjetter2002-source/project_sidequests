/* Schreibweise der Sätze im Thema «Satzglieder»: «|» trennt die Satzglieder, «*» steht vor dem Verb (auch vor seinem zweiten Teil),
   «>» vor dem Satzglied, das nach vorne kommt, «<» vor dem Subjekt, «+» vor dem Akkusativobjekt, «~» vor dem Dativobjekt. Nach «#» folgt ein Zusatz. Der Anfang steht klein, wenn das Wort auch mitten im Satz klein ist. */
import { gross } from './faelle2'

export interface Satz { teile: string[]; /** Nummern der Verbteile */ verb: number[]; /** Nummern der Satzglieder */ glieder: number[]; /** Dieses Satzglied kommt nach vorne */ vorne: number; subjekt: number; akk: number; dat: number; text: string; tipp: string }
export const satzAus = (teile: string[]) => gross(teile.join(' '))
export function liesSatz(t: string): Satz {
  const [satz, tipp = ''] = t.split('#'), roh = satz.split('|'), teile = roh.map((x) => x.replace(/^[*<>+~]/, '')), nr = roh.map((_, i) => i)
  return { teile, verb: nr.filter((i) => roh[i][0] === '*'), glieder: nr.filter((i) => roh[i][0] !== '*'), vorne: roh.findIndex((x) => x[0] === '>'), subjekt: roh.findIndex((x) => x[0] === '<'), akk: roh.findIndex((x) => x[0] === '+'), dat: roh.findIndex((x) => x[0] === '~'), text: `${satzAus(teile)}.`, tipp }
}
