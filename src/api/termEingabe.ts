/**
 * Einen eingetippten Term vergleichbar machen.
 * Leerzeichen, Gross- und Kleinschreibung und der Strich «-» statt «−» spielen keine Rolle.
 * Erlaubt sind nur Ziffern, ein Buchstabe, «+» und «−», «(» und «)». Dazu das Quadrat: «n²», «n^2» und «nn» zählen gleich.
 */
export function normiereTerm(eingabe: string): string {
  return eingabe
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[-–—‐]/g, '−')
    .replace(/\^2/g, '²')
    .replace(/\^3/g, '³')
    .replace(/\^4/g, '⁴')
    .replace(/\^5/g, '⁵')
    .replace(/\^6/g, '⁶')
    .replace(/[*·⋅×]/g, '')
}

/** Zeichen, die im Feld stehen dürfen (der Rest wird beim Tippen entfernt) */
export function bereinigeTermFeld(eingabe: string): string {
  return eingabe.replace(/[^0-9a-zA-Z+\-−–()²³⁴⁵⁶^\s]/g, '').slice(0, 10)
}

/** Einen Term der Form «an+b» (a, b ganze Zahlen) lesen. Gibt null zurück, wenn der Term eine andere Form hat. */
export function leseTerm(eingabe: string): { a: number; b: number } | null {
  const t = normiereTerm(eingabe)
  let m = t.match(/^(\d*)[a-z]$/)
  if (m) return { a: m[1] === '' ? 1 : Number(m[1]), b: 0 }
  m = t.match(/^(\d*)[a-z]([+−])(\d+)$/)
  if (m) return { a: m[1] === '' ? 1 : Number(m[1]), b: (m[2] === '−' ? -1 : 1) * Number(m[3]) }
  m = t.match(/^(\d+)([+−])(\d*)[a-z]$/)
  if (m) return { a: (m[2] === '−' ? -1 : 1) * (m[3] === '' ? 1 : Number(m[3])), b: Number(m[1]) }
  /* Ergebnisse mit negativem Buchstaben-Anteil: «−n», «−2n+5» */
  m = t.match(/^−(\d*)[a-z]$/)
  if (m) return { a: -(m[1] === '' ? 1 : Number(m[1])), b: 0 }
  m = t.match(/^−(\d*)[a-z]([+−])(\d+)$/)
  if (m) return { a: -(m[1] === '' ? 1 : Number(m[1])), b: (m[2] === '−' ? -1 : 1) * Number(m[3]) }
  return null
}

/**
 * Einen Term der Form «an²+bn+c» lesen (alle Teile in beliebiger Reihenfolge, auch nur ein Teil).
 * «n²», «n^2» und «nn» bedeuten dasselbe. Gibt null zurück, wenn etwas anderes drinsteht (Klammern, zwei verschiedene Buchstaben).
 */
export function lesePoly(eingabe: string): { q: number; a: number; b: number; buchstabe: string | null; k: number } | null {
  const t = normiereTerm(eingabe)
  if (t === '' || /[^0-9a-z+−²³]/.test(t)) return null
  const teile = t.match(/[+−]?[^+−]+/g)
  if (!teile || teile.join('') !== t) return null
  let k = 0
  let q = 0
  let a = 0
  let b = 0
  let buchstabe: string | null = null
  for (const teil of teile) {
    const m = /^([+−]?)(\d*)(?:([a-z])(²|³|\3)?)?$/.exec(teil)
    if (!m || (m[2] === '' && !m[3])) return null
    const wert = (m[1] === '−' ? -1 : 1) * (m[2] === '' ? 1 : Number(m[2]))
    if (m[3]) {
      if (buchstabe && buchstabe !== m[3]) return null
      buchstabe = m[3]
      if (m[4] === '³') k += wert
      else if (m[4]) q += wert
      else a += wert
    } else b += wert
  }
  return { q, a, b, buchstabe, k }
}

/**
 * Einen Term «k(an+b)» lesen: eine Zahl vor der Klammer, in der Klammer ein Term. Auch «(an+b)k» wird angenommen.
 * Der Term muss ein Produkt sein: ausmultiplizierte Terme zählen hier nicht.
 */
export function leseProdukt(eingabe: string): { k: number; innen: { q: number; a: number; b: number; buchstabe: string | null; k: number } } | null {
  const t = normiereTerm(eingabe)
  const m = /^(\d+)\((.+)\)$/.exec(t) ?? (/^\((.+)\)(\d+)$/.exec(t) ? ((x) => [x![0], x![2], x![1]])(/^\((.+)\)(\d+)$/.exec(t)) : null)
  if (!m) return null
  const innen = lesePoly(m[2])
  return innen ? { k: Number(m[1]), innen } : null
}

/** Gleichwertige Schreibweisen zählen: 3n+1, 1+3n, 1n statt n */
/** Ein Term mit nur einem Teil, auch mit Hochzahl bis 6: «6n⁵», «n⁴», «n» */
export function leseMonom(eingabe: string): { c: number; e: number; buchstabe: string } | null {
  const t = normiereTerm(eingabe)
  const m = /^(\d*)([a-z])([²³⁴⁵⁶])?$/.exec(t)
  if (!m) return null
  return { c: m[1] === '' ? 1 : Number(m[1]), e: m[3] ? '⁰¹²³⁴⁵⁶'.indexOf(m[3]) : 1, buchstabe: m[2] }
}

export function termStimmt(eingabe: string, richtig: string): boolean {
  if (normiereTerm(eingabe) === normiereTerm(richtig)) return true
  if (/[⁴⁵⁶]/.test(normiereTerm(richtig))) {
    const e = leseMonom(eingabe)
    const r = leseMonom(richtig)
    return !!e && !!r && e.c === r.c && e.e === r.e && e.buchstabe === r.buchstabe
  }
  const prr = leseProdukt(richtig)
  if (prr) {
    /* Ein Produkt wie 4(2n+3): die Zahl vor der Klammer und der Term in der Klammer müssen stimmen (ausmultiplizieren zählt nicht) */
    const pep = leseProdukt(eingabe)
    return !!pep && pep.k === prr.k && pep.innen.k === prr.innen.k && pep.innen.q === prr.innen.q && pep.innen.a === prr.innen.a && pep.innen.b === prr.innen.b && pep.innen.buchstabe === prr.innen.buchstabe
  }
  const pe = lesePoly(eingabe)
  const pr = lesePoly(richtig)
  if (pe && pr && (pe.k !== 0 || pr.k !== 0 || pe.q !== 0 || pr.q !== 0 || pe.a !== 0 || pe.b !== 0 || pr.a !== 0)) {
    if (pe.buchstabe !== pr.buchstabe && (pe.k !== 0 || pe.q !== 0 || pe.a !== 0) && (pr.k !== 0 || pr.q !== 0 || pr.a !== 0)) return false
    return pe.k === pr.k && pe.q === pr.q && pe.a === pr.a && pe.b === pr.b && (pe.buchstabe === pr.buchstabe || (pe.k === 0 && pe.q === 0 && pe.a === 0))
  }
  const e = leseTerm(eingabe)
  const r = leseTerm(richtig)
  /* Der Buchstabe muss derselbe sein (3a+1 ist nicht 3x+1) */
  const buchstabe = (t: string) => normiereTerm(t).match(/[a-z]/)?.[0]
  if (buchstabe(eingabe) !== buchstabe(richtig)) return false
  return !!e && !!r && e.a === r.a && e.b === r.b
}

/** Rechenzeichen bleiben erhalten, damit etwa 6 · 8 und 68 verschieden sind. */
export function normiereRechnung(text: string): string {
  return text.trim().replace(/[-–—]/g, '−').replace(/[xX×*⋅]/g, '·')
    .replace(/[÷/]/g, ':').replace(/\s*([+−·:])\s*/g, '$1')
}

export function rechnungStimmt(text: string, richtig: string): boolean {
  const soll = normiereRechnung(richtig)
  const ist = normiereRechnung(text)
  if (soll === ist) return true
  const teile = soll.match(/^(\d+)([+·])(\d+)$/)
  return !!teile && ist === teile[3] + teile[2] + teile[1]
}
