/*
  Welche Aufgaben eine Seite der Lektion bekommt (reine Funktion, ohne Speichern).
  - Check-In und Lernkontrolle: 2 Aufgaben pro Lernziel
  - Üben: so viele Aufgaben, wie die Seite sagt, aus einem Lernziel
  Das Niveau bestimmt die Schwierigkeit (leicht = 1, mittel = 2, schwer = 3). «Schwerer» und «leichter» beim Üben verschieben sie um eine Stufe.
  Die Aufgaben wechseln zwischen den Aufgabenarten des Lernziels ab und wiederholen sich nicht.
*/
import type { Aufgabe, LektionSeite, Niveau } from './types'
import { lernzielVon } from './lernziele'

export const ANZAHL_PRO_ZIEL_TEST = 2
const STUFE: Record<Niveau, number> = { leicht: 1, mittel: 2, schwer: 3 }

const mische = <T>(liste: T[]): T[] => {
  const a = [...liste]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** n Aufgaben eines Lernziels zur gewünschten Schwierigkeit, abwechselnd aus den Aufgabenarten */
export function waehleFuerZiel(pool: Aufgabe[], lernzielId: string, n: number, schwierigkeit: number): Aufgabe[] {
  const imZiel = pool.filter((a) => lernzielVon(a.vorlage)?.id === lernzielId)
  const arten = mische([...new Set(imZiel.map((a) => a.vorlage ?? a.themaId))])
  const genommen: Aufgabe[] = []
  let letzteArt: string | null = null
  for (let k = 0; k < n && imZiel.length > 0; k++) {
    /* Die nächste Art in der Reihe, aber nicht zweimal hintereinander dieselbe (wenn es mehrere gibt) */
    const art = arten[k % arten.length] !== letzteArt || arten.length === 1 ? arten[k % arten.length] : arten[(k + 1) % arten.length]
    const frei = (liste: Aufgabe[]) => liste.filter((a) => !genommen.includes(a))
    let kandidaten = frei(imZiel.filter((a) => (a.vorlage ?? a.themaId) === art))
    if (kandidaten.length === 0) kandidaten = frei(imZiel)
    if (kandidaten.length === 0) break
    const abstand = Math.min(...kandidaten.map((a) => Math.abs((a.schwierigkeit ?? 2) - schwierigkeit)))
    const passend = kandidaten.filter((a) => Math.abs((a.schwierigkeit ?? 2) - schwierigkeit) === abstand)
    const wahl = passend[Math.floor(Math.random() * passend.length)]
    genommen.push(wahl)
    letzteArt = wahl.vorlage ?? wahl.themaId
  }
  return genommen
}

export function waehleLektionsAufgaben(pool: Aufgabe[], seite: LektionSeite, niveau: Niveau): Aufgabe[] {
  const basis = STUFE[niveau]
  if (seite.art === 'test' || seite.art === 'kontrolle') {
    return seite.lernziele.flatMap((id) => waehleFuerZiel(pool, id, ANZAHL_PRO_ZIEL_TEST, basis))
  }
  if (seite.art === 'uebung') {
    const diff = seite.schwierigkeit === 'schwerer' ? 1 : seite.schwierigkeit === 'leichter' ? -1 : 0
    return waehleFuerZiel(pool, seite.lernzielId, seite.anzahl, Math.min(3, Math.max(1, basis + diff)))
  }
  return []
}
