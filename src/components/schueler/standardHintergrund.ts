/* Hintergrund eines Kindes für Rangliste und Live-Quiz: der gewählte, sonst immer dasselbe schöne Bild (aus dem Namen gewählt). */
import { hintergrundBilder } from '../../assets/design'

const STANDARD = ['aurora', 'nebel', 'galaxie', 'tiefsee', 'wald', 'wellen', 'stadt', 'eishoehle']

export function hintergrundFuer(name: string, gewaehlt?: string | null): string | undefined {
  if (gewaehlt) return hintergrundBilder[gewaehlt]
  let h = 0
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 997
  return hintergrundBilder[STANDARD[h % STANDARD.length]]
}
