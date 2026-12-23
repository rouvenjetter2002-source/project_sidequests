import { tagText, uhrzeit } from '../api'

/** Zeit in der Liste: heute «14:05», sonst «Gestern», «Montag» oder «7.12.» */
export function chatZeit(iso: string, jetzt = new Date()): string {
  const tag = tagText(iso, jetzt)
  if (tag === 'Heute') return uhrzeit(iso)
  if (tag === 'Gestern') return tag
  const d = new Date(iso)
  return jetzt.getTime() - d.getTime() < 6 * 86_400_000 ? d.toLocaleDateString('de-CH', { weekday: 'long' }) : `${d.getDate()}.${d.getMonth() + 1}.`
}

/** Die Uhrzeit steht nur unter der letzten von mehreren Nachrichten kurz hintereinander */
export function trenntZeit(n: { zeit: string; lehrer: boolean }, danach?: { zeit: string; lehrer: boolean }): boolean {
  return !danach || danach.lehrer !== n.lehrer || new Date(danach.zeit).getTime() - new Date(n.zeit).getTime() > 5 * 60_000
}
