/* Schreibweise der Sätze im Thema «Satzglieder»: «|» trennt die Satzglieder, «*» steht vor dem Verb (auch vor seinem zweiten Teil),
   «>» vor dem Satzglied, das nach vorne kommt, «<» vor dem Subjekt, «+» vor dem Akkusativobjekt, «~» vor dem Dativobjekt.
   «@» steht vor einem Adverbiale, danach ein Buchstabe für seine Frage: z Wann, l Wie lange, o Wo, h Wohin, a Wie, g Warum. «!» steht vor dem Präpositionalobjekt, danach ein Buchstabe: s Sache (Worauf), a Person im Akkusativ (Auf wen), d Person im Dativ (Mit wem). Nach «#» folgt ein Zusatz. Der Anfang steht klein, wenn das Wort auch mitten im Satz klein ist. */
import { gross } from './faelle2'

export type AdvFrage = 'z' | 'l' | 'o' | 'h' | 'a' | 'g'
export type ProArt = 's' | 'a' | 'd'
export interface Satz { teile: string[]; /** Nummern der Verbteile */ verb: number[]; /** Nummern der Satzglieder */ glieder: number[]; /** Dieses Satzglied kommt nach vorne */ vorne: number; subjekt: number; akk: number; dat: number; /** Adverbiale: Nummer des Teils und seine Frage */ adv: Partial<Record<number, AdvFrage>>; /** Präpositionalobjekt, -1 ohne */ pro: number; proArt?: ProArt; text: string; tipp: string }
export const satzAus = (teile: string[]) => gross(teile.join(' '))
export function liesSatz(t: string): Satz {
  const [satz, tipp = ''] = t.split('#'), roh = satz.split('|'), teile = roh.map((x) => x.replace(/^([*<>+~]|@[zlohag]|![sad])/, '')), nr = roh.map((_, i) => i)
  return { teile, verb: nr.filter((i) => roh[i][0] === '*'), glieder: nr.filter((i) => roh[i][0] !== '*'), vorne: roh.findIndex((x) => x[0] === '>'), subjekt: roh.findIndex((x) => x[0] === '<'), akk: roh.findIndex((x) => x[0] === '+'), dat: roh.findIndex((x) => x[0] === '~'), adv: Object.fromEntries(nr.filter((i) => roh[i][0] === '@').map((i) => [i, roh[i][1] as AdvFrage])), pro: roh.findIndex((x) => x[0] === '!'), proArt: roh.find((x) => x[0] === '!')?.[1] as ProArt | undefined, text: `${satzAus(teile)}.`, tipp }
}
/* Umstellen: jede richtige Reihenfolge */
const FUERWORT = /^(ich|du|er|sie|es|wir|ihr)$/
const reihen = (l: number[]): number[][] => (l.length < 2 ? [l] : l.flatMap((x) => reihen(l.filter((y) => y !== x)).map((r) => [x, ...r])))
/** Verb, dann die übrigen Satzglieder, dann der zweite Teil des Verbs. «ich, du, wir» stehen immer gleich hinter dem Verb. Die erste Reihe ist die gewöhnliche */
export const folgen = (s: Satz, vorne = s.vorne): number[][] => reihen(s.glieder.filter((i) => i !== vorne))
  .filter((r) => { const k = r.findIndex((i) => FUERWORT.test(s.teile[i])); return k <= 0 })
  .map((r) => [...(vorne < 0 ? [] : [vorne]), s.verb[0], ...r, ...s.verb.slice(1)])
