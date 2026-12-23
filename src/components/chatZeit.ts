import { tagText, uhrzeit } from '../api'

/** Zeit in der Liste: heute «14:05», sonst «Gestern», «Montag» oder «7.12.» */
export function chatZeit(iso: string, jetzt = new Date()): string {
  const tag = tagText(iso, jetzt)
  if (tag === 'Heute') return uhrzeit(iso)
  if (tag === 'Gestern') return tag
  const d = new Date(iso)
  return jetzt.getTime() - d.getTime() < 6 * 86_400_000 ? d.toLocaleDateString('de-CH', { weekday: 'long' }) : `${d.getDate()}.${d.getMonth() + 1}.`
}

/** Tag und Uhrzeit stehen nur über einem neuen Abschnitt: am Anfang, an einem neuen Tag oder nach einer halben Stunde Pause */
export function neuerAbschnitt(n: { zeit: string }, vorher?: { zeit: string }): boolean {
  return !vorher || tagText(n.zeit) !== tagText(vorher.zeit) || new Date(n.zeit).getTime() - new Date(vorher.zeit).getTime() > 30 * 60_000
}
