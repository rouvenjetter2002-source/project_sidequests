/* Merkt sich nur, welche korrigierten Prüfungen schon angeschaut wurden (dann wird der Streifen auf der Startseite klein). */
const SCHLUESSEL = 'sidequests-pruefungen-gelesen'
function lese(): string[] {
  try { return JSON.parse(localStorage.getItem(SCHLUESSEL) ?? '[]') as string[] } catch { return [] }
}
export const pruefungGelesen = (id: string) => lese().includes(id)
export function pruefungGelesenMerken(id: string) {
  try { localStorage.setItem(SCHLUESSEL, JSON.stringify([...new Set([...lese(), id])].slice(-20))) } catch { /* dann bleibt der Streifen gross */ }
}
