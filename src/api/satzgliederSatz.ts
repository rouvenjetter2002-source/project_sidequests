/* Schreibweise der Sätze im Thema «Satzglieder»: «|» trennt die Satzglieder, «*» steht vor dem Verb (auch vor seinem zweiten Teil),
   «>» vor dem Satzglied, das nach vorne kommt, «<» vor dem Subjekt, «+» vor dem Akkusativobjekt, «~» vor dem Dativobjekt.
   «@» steht vor einem Adverbiale, danach ein Buchstabe für seine Frage: z Wann, l Wie lange, o Wo, h Wohin, a Wie, g Warum. Nach «#» folgt ein Zusatz. Der Anfang steht klein, wenn das Wort auch mitten im Satz klein ist. */
import { gross } from './faelle2'

export type AdvFrage = 'z' | 'l' | 'o' | 'h' | 'a' | 'g'
export interface Satz { teile: string[]; /** Nummern der Verbteile */ verb: number[]; /** Nummern der Satzglieder */ glieder: number[]; /** Dieses Satzglied kommt nach vorne */ vorne: number; subjekt: number; akk: number; dat: number; /** Adverbiale: Nummer des Teils und seine Frage */ adv: Partial<Record<number, AdvFrage>>; text: string; tipp: string }
export const satzAus = (teile: string[]) => gross(teile.join(' '))
export function liesSatz(t: string): Satz {
  const [satz, tipp = ''] = t.split('#'), roh = satz.split('|'), teile = roh.map((x) => x.replace(/^([*<>+~]|@[zlohag])/, '')), nr = roh.map((_, i) => i)
  return { teile, verb: nr.filter((i) => roh[i][0] === '*'), glieder: nr.filter((i) => roh[i][0] !== '*'), vorne: roh.findIndex((x) => x[0] === '>'), subjekt: roh.findIndex((x) => x[0] === '<'), akk: roh.findIndex((x) => x[0] === '+'), dat: roh.findIndex((x) => x[0] === '~'), adv: Object.fromEntries(nr.filter((i) => roh[i][0] === '@').map((i) => [i, roh[i][1] as AdvFrage])), text: `${satzAus(teile)}.`, tipp }
}
