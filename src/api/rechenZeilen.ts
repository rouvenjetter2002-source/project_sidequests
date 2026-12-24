/* Rechnungen Zeile für Zeile ausrechnen: zuerst die Klammern, dann ⋅ und ÷, zuletzt + und −.
   So stimmen die Zeilen in Theorie, Stationen und Tests immer mit der Rechnung überein. */
export type Stufe = 'einsetzen' | 'klammer' | 'punkt' | 'strich'
/** Eine Zeile; neue Zahlen stehen in eckigen Klammern: «2 + 2 ⋅ [4]» */
export interface RechenZeile { text: string; stufe: Stufe }

/** Setzt eine Zahl in einen Term ein und schreibt jedes ⋅ aus: «2+2(n+1)» und 3 → «2 + 2 ⋅ (3 + 1)» */
export function einsetzen(term: string, wert: number): string {
  return term.replace(/(\d)([a-z(])/g, '$1⋅$2').replace(/[a-z]/g, String(wert)).replace(/([+−⋅÷])/g, ' $1 ')
}
const marke = (z: number) => `[${z}]`
/** Ein Stück ohne Klammer: alle ⋅ und ÷ ausrechnen, oder wenn keine da sind, alle + und − der Reihe nach */
function eineStufe(t: string): { text: string; stufe: 'punkt' | 'strich' } {
  if (/[⋅÷]/.test(t)) {
    return { stufe: 'punkt', text: t.split(/ ([+−]) /).map((stueck) => {
      if (!/[⋅÷]/.test(stueck)) return stueck
      const [erst, ...rest] = stueck.split(/ (?=[⋅÷])/)
      return marke(rest.reduce((a, r) => (r[0] === '⋅' ? a * Number(r.slice(2)) : a / Number(r.slice(2))), Number(erst)))
    }).join(' ') }
  }
  const [erst, ...rest] = t.split(/ (?=[+−])/)
  return { stufe: 'strich', text: marke(rest.reduce((a, r) => (r[0] === '+' ? a + Number(r.slice(2)) : a - Number(r.slice(2))), Number(erst))) }
}
/** Die nächste Zeile; null, wenn nur noch eine Zahl dasteht */
export function naechsteZeile(rechnung: string): RechenZeile | null {
  if (/^−?\d+$/.test(rechnung)) return null
  if (!rechnung.includes('(')) return eineStufe(rechnung)
  return { stufe: 'klammer', text: rechnung.replace(/\(([^)]+)\)/g, (_, innen: string) => { const s = eineStufe(innen); return s.stufe === 'punkt' ? `(${s.text})` : s.text }) }
}
export const ohneMarken = (t: string) => t.replace(/[[\]]/g, '')
export function rechenZeilen(rechnung: string): RechenZeile[] {
  const l: RechenZeile[] = []
  for (let z = naechsteZeile(rechnung); z; z = naechsteZeile(ohneMarken(l[l.length - 1].text))) l.push(z)
  return l
}
/** Wert einer Rechnung mit Klammern */
export const rechne = (rechnung: string): number => { const z = rechenZeilen(rechnung); return Number((z.length ? ohneMarken(z[z.length - 1].text) : rechnung).replace('−', '-')) }
/** Ein Stück Zeile: fester Text oder eine neue Zahl */
export const stuecke = (text: string): { text: string; neu: boolean }[] => text.split(/(\[[^\]]+\])/).filter(Boolean).map((t) => (t[0] === '[' ? { text: t.slice(1, -1), neu: true } : { text: t, neu: false }))
