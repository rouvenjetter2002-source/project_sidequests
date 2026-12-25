/* Einen eingetippten Term prüfen: «3n+1» und «1+3n» und «3*n+1» sind gleich. Zählt der Wert für mehrere n, ist der Term richtig. */

const WERTE_FUER_N = [1, 2, 3, 5, 8]

/** Schreibweise vereinheitlichen: Minus, Malzeichen, Gross-/Kleinschreibung, Leerzeichen */
function putzen(t: string): string {
  return t.toLowerCase().replace(/[−–—]/g, '-').replace(/[⋅·×]/g, '*').replace(/\^2/g, '²').replace(/\s+/g, '')
}

/** Wert des Terms für ein bestimmtes n; null, wenn der Text kein gültiger Term ist */
export function termWert(text: string, n: number): number | null {
  const s = putzen(text)
  if (s === '' || !/^[0-9n+\-*()²]+$/.test(s)) return null
  let i = 0
  let fehler = false
  const faktor = (): number => {
    const c = s[i]
    if (c === '-') { i += 1; return -faktor() }
    if (c === '(') {
      i += 1
      const w = ausdruck()
      if (s[i] === ')') i += 1
      else fehler = true
      return w
    }
    if (c === 'n') { i += 1; return n }
    if (c !== undefined && c >= '0' && c <= '9') {
      let z = ''
      while (i < s.length && s[i] >= '0' && s[i] <= '9') { z += s[i]; i += 1 }
      return Number(z)
    }
    fehler = true
    return 0
  }
  /** «n²»: Hochzahl 2 direkt nach einem Faktor */
  const potenz = (): number => {
    let w = faktor()
    while (!fehler && s[i] === '²') { i += 1; w *= w }
    return w
  }
  const produkt = (): number => {
    let w = potenz()
    /* «3n» und «2(n+1)»: Zahl oder Buchstabe oder Klammer direkt nach einem Faktor heisst malnehmen */
    while (!fehler && i < s.length && (s[i] === '*' || s[i] === 'n' || s[i] === '(' || (s[i] >= '0' && s[i] <= '9'))) {
      if (s[i] === '*') i += 1
      w *= potenz()
    }
    return w
  }
  const ausdruck = (): number => {
    let w = produkt()
    while (!fehler && i < s.length && (s[i] === '+' || s[i] === '-')) {
      const plus = s[i] === '+'
      i += 1
      const v = produkt()
      w = plus ? w + v : w - v
    }
    return w
  }
  const ergebnis = ausdruck()
  return fehler || i !== s.length || !Number.isFinite(ergebnis) ? null : ergebnis
}

/** Zusammengefasst: keine Klammer, kein Malzeichen, höchstens ein Teil mit n², einer mit n und eine Zahl */
export function istKurzerTerm(text: string): boolean {
  const s = putzen(text)
  /* Was in jedem Teil ausser der Zahl steht: «n²», «n» oder nichts. Jede Art darf nur einmal vorkommen */
  const arten = s.replace(/^[+-]/, '').split(/[+-]/).map((t) => t.replace(/^\d+/, '').replace(/^([a-z])\1$/, '$1²'))
  return !/[*()]/.test(s) && new Set(arten).size === arten.length
}

/** Sind zwei Terme für jedes geprüfte n gleich? */
export function termGleich(eingabe: string, richtig: string): boolean {
  if (!putzen(eingabe).includes('n')) return false
  return WERTE_FUER_N.every((n) => {
    const a = termWert(eingabe, n)
    return a !== null && a === termWert(richtig, n)
  })
}

/** «4(n+3)» oder «(n+3)4»: die Zahl vor (oder hinter) der Klammer, sonst null */
export function klammerFaktor(text: string): number | null {
  const t = text.replace(/\s+/g, '').replace(/[⋅·×]/g, '*'), m = /^(\d+)\*?\([^()]+\)$/.exec(t) ?? /^\([^()]+\)\*?(\d+)$/.exec(t)
  return m ? Number(m[1]) : null
}
