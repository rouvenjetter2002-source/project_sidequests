/* Rechnet einen Term mit n aus (nur für Tests und Kontrollen). */
/** Wert eines Terms mit n (nur für Tests und Kontrollen): «4(n+1)», «2n+1», «2(n+1)−1» */
export function termWert(term: string, n: number): number {
  const t = term.replace(/−/g, '-').replace(/(\d)n/g, '$1*n').replace(/(\d|\))\(/g, '$1*(').replace(/\)n/g, ')*n').replace(/n\(/g, 'n*(').replace(/n/g, `(${n})`).replace(/²/g, '**2').replace(/³/g, '**3').replace(/⁴/g, '**4').replace(/⁵/g, '**5').replace(/⁶/g, '**6')
  if (!/^[\d+\-*()\s]+$/.test(t)) throw new Error(`Term nicht lesbar: ${term}`)
  return Function(`return (${t})`)() as number
}
