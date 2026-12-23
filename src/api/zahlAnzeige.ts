/* Grosse Zahlen in der Oberfläche: ab 1000 mit Apostroph als Tausenderzeichen (9'030), überall gleich */

/** 9030 → «9'030», 1234567 → «1'234'567», 999 → «999», -4500 → «−4'500» */
export function tausender(n: number): string {
  if (!Number.isFinite(n)) return String(n)
  const t = String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, "'")
  return n < 0 ? `−${t}` : t
}

/** Grosse Zahlen in einem Text: «1600+80+1» → «1'600+80+1». Dezimalzahlen und schon geschriebene Apostrophe bleiben, wie sie sind. */
export const tausenderImText = (t: string): string => t.replace(/(?<![\d.,'’])\d{4,}(?![\d'’]|[.,]\d)/g, (z) => tausender(Number(z)))
