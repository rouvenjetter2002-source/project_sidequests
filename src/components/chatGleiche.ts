import type { Kontakt } from '../api'

/** Wer aus derselben Klasse gerade auch auf eine Antwort zur gleichen Art von Aufgabe wartet (die Zahlen sind bei jedem Kind anders) */
export function gleicheFrage(ziel: Kontakt | undefined, alle: Kontakt[]): Kontakt[] {
  if (!ziel?.wartet || !ziel.aufgabe_art) return []
  return alle.filter((c) => c.wartet && c.klasse === ziel.klasse && c.kind !== ziel.kind && c.aufgabe_art === ziel.aufgabe_art)
}

/** «Noah», «Noah und Lea», «Noah, Lea und Elia», «Noah, Lea und 3 weitere» */
export function namenListe(namen: string[], hoechstens = 3): string {
  if (namen.length <= 1) return namen[0] ?? ''
  if (namen.length > hoechstens) return `${namen.slice(0, hoechstens - 1).join(', ')} und ${namen.length - hoechstens + 1} weitere`
  return `${namen.slice(0, -1).join(', ')} und ${namen.at(-1)}`
}
