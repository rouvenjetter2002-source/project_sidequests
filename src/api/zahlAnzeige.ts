/* Grosse Zahlen in der Oberfläche: ab 1000 mit Apostroph als Tausenderzeichen (9'030), überall gleich */

/** 9030 → «9'030», 1234567 → «1'234'567», 999 → «999», -4500 → «−4'500» */
export function tausender(n: number): string {
  if (!Number.isFinite(n)) return String(n)
  const t = String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, "'")
  return n < 0 ? `−${t}` : t
}
