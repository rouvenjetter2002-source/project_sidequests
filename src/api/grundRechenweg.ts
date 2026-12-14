export type Rechenzeichen = '+' | '−' | '·' | ':'
export type Rechenstein = number | Rechenzeichen | '(' | ')'

export interface Rechenschritt {
  operator: number
  von: number
  bis: number
  tiefe: number
  zeichen: Rechenzeichen
  text: string
  wert: number
}

export function rechenText(steine: Rechenstein[]): string {
  return steine.join(' ').replaceAll('( ', '(').replaceAll(' )', ')')
}

export function rechenzeichen(stein: Rechenstein): stein is Rechenzeichen {
  return stein === '+' || stein === '−' || stein === '·' || stein === ':'
}

function bindung(zeichen: Rechenzeichen): number {
  return zeichen === '·' || zeichen === ':' ? 2 : 1
}

function berechne(zeichen: Rechenzeichen, a: number, b: number): number {
  if (zeichen === '+') return a + b
  if (zeichen === '−') return a - b
  if (zeichen === '·') return a * b
  return a / b
}

export function leseRechnung(kompakt: string): Rechenstein[] | null {
  const tokens = kompakt.match(/\d+|[+−·:()]/g)
  if (!tokens || tokens.join('') !== kompakt) return null
  return tokens.map(t => /^\d/.test(t) ? Number(t) : t as Exclude<Rechenstein, number>)
}

/** Ein kleiner Parser für die vier Rechenarten. Die Indizes bleiben beim Lesen erhalten. */
export function moeglicheSchritte(steine: Rechenstein[]): Rechenschritt[] | null {
  let i = 0
  const bereit: Rechenschritt[] = []
  function operand(tiefe: number): number | null {
    const stein = steine[i++]
    if (typeof stein === 'number') return Number.isFinite(stein) ? stein : null
    if (stein !== '(') return null
    const innen = ausdruck(1, tiefe + 1)
    return steine[i++] === ')' ? innen : null
  }
  function ausdruck(minimum: number, tiefe: number): number | null {
    let linksEinzeln = typeof steine[i] === 'number'
    let links = operand(tiefe)
    if (links === null) return null
    while (i < steine.length) {
      const zeichen = steine[i]
      if (!rechenzeichen(zeichen) || bindung(zeichen) < minimum) break
      const operator = i++
      const rechts = ausdruck(bindung(zeichen) + 1, tiefe)
      if (rechts === null) return null
      const wert = berechne(zeichen, links, rechts)
      if (!Number.isFinite(wert)) return null
      // Der Schritt ist erst bereit, wenn beide Seiten bereits einzelne Zahlen sind.
      if (linksEinzeln && typeof steine[operator + 1] === 'number' && i === operator + 2) {
        let von = operator - 1
        let bis = operator + 1
        while (steine[von - 1] === '(' && steine[bis + 1] === ')') {
          von--
          bis++
        }
        bereit.push({ operator, von, bis, tiefe, zeichen, text: rechenText(steine.slice(operator - 1, operator + 2)), wert })
      }
      linksEinzeln = false
      links = wert
    }
    return links
  }
  const wert = ausdruck(1, 0)
  if (i !== steine.length || wert === null) return null
  if (bereit.length === 0) return []
  const tiefste = Math.max(...bereit.map(s => s.tiefe))
  const innen = bereit.filter(s => s.tiefe === tiefste)
  const hoechste = Math.max(...innen.map(s => bindung(s.zeichen)))
  // In getrennten Klammern darf unabhängig gerechnet werden.
  return innen.filter(s => tiefste > 0 || bindung(s.zeichen) === hoechste)
}

export function ersetzeSchritt(steine: Rechenstein[], schritt: Rechenschritt, wert = schritt.wert): Rechenstein[] {
  return [...steine.slice(0, schritt.von), wert, ...steine.slice(schritt.bis + 1)]
}

export function rechenkette(start: Rechenstein[]): Rechenstein[][] | null {
  const kette = [start]
  let zeile = start
  while (zeile.length > 1) {
    const wahl = moeglicheSchritte(zeile)?.[0]
    if (!wahl) return null
    zeile = ersetzeSchritt(zeile, wahl)
    kette.push(zeile)
  }
  return typeof zeile[0] === 'number' && Number.isFinite(zeile[0]) ? kette : null
}

export function klammerPasst(eingabe: string, basis: string, ziel: number): boolean {
  if ((eingabe.match(/\(/g) ?? []).length !== 1 || (eingabe.match(/\)/g) ?? []).length !== 1) return false
  if (eingabe.replace(/[()]/g, '') !== basis) return false
  const steine = leseRechnung(eingabe)
  const kette = steine && rechenkette(steine)
  const ergebnis = kette?.at(-1)?.[0]
  return typeof ergebnis === 'number' && Math.abs(ergebnis - ziel) < 1e-9
}
