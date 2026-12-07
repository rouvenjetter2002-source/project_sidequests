/*
  Welche Aufgaben der Check-In einer Lektion bekommt (reine Funktion, ohne Speichern).
  4 bis 6 Fragen zu den Lernzielen des Niveaus, verteilt auf die Lernziele. Das Niveau bestimmt die Schwierigkeit
  (leicht = 1, mittel = 2, schwer = 3). Die Aufgaben wechseln zwischen den Aufgabenarten des Lernziels ab und wiederholen sich nicht.
*/
import type { Aufgabe, Niveau } from './types'
import { lernzielVon } from './lernziele'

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

/** Check-In: insgesamt 4 bis 6 Fragen, gleichmässig auf die Lernziele verteilt (ein Lernziel allein bekommt 5) */
export function waehleCheckIn(pool: Aufgabe[], lernziele: string[], niveau: Niveau): Aufgabe[] {
  if (lernziele.length === 0) return []
  const proZiel = Math.min(5, Math.max(2, Math.ceil(5 / lernziele.length)))
  return lernziele.flatMap((id) => waehleFuerZiel(pool, id, proZiel, STUFE[niveau]))
}
