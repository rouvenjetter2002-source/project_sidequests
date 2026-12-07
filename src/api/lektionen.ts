/*
  Lektionen (Modus «Lernen»): ein geführter Weg durch die Lernziele eines Themas.
  Eine Lektion ist nur eine Liste von Seiten. Die Lehrperson baut später im Editor genau diese Liste.
  Thema «Terme und Variablen», 1. Sek: vier Lektionen mit den zehn Lernzielen aus lernziele.ts.
  Jede Lektion hat drei Niveaus (leicht, mittel, schwer). Das Kind wählt selbst.
  Nicht alle Niveaus machen alle Lernziele. Die Seiten sind erst ein Entwurf
  (Einstufungstest, je Lernziel Erklärung und Üben, Lernkontrolle) und werden pro Lektion und Niveau mit der Lehrperson geplant.
*/
import type { Lektion, LektionNiveau, LektionSeite, Niveau } from './types'

/** Entwurf der Seiten: Einstufungstest, je Lernziel Erklärung und Üben, am Ende die Lernkontrolle */
function entwurf(lernziele: string[]): LektionNiveau {
  const seiten: LektionSeite[] = [
    { art: 'test', lernziele, anzahl: 2 * lernziele.length },
    ...lernziele.flatMap((lernzielId): LektionSeite[] => [{ art: 'erklaerung', lernzielId }, { art: 'uebung', lernzielId, anzahl: 4 }]),
    { art: 'kontrolle', lernziele },
  ]
  return { lernziele, seiten }
}

const lektion = (id: string, name: string, beschreibung: string, ziele: Record<Niveau, string[]>): Lektion => ({
  id,
  fachId: 'mathe',
  themaId: 'm6',
  klasse: '1. Sek',
  name,
  beschreibung,
  lernziele: [...new Set([...ziele.leicht, ...ziele.mittel, ...ziele.schwer])],
  niveaus: { leicht: entwurf(ziele.leicht), mittel: entwurf(ziele.mittel), schwer: entwurf(ziele.schwer) },
})

const [weiter, term, x, proportional, quadratisch, strecken, summen, klammern, rechteck, teilbarkeit] = [
  'tv-figurenfolgen-weiter', 'tv-figurenfolgen-term', 'tv-terme-x', 'tv-proportional', 'tv-quadratisch',
  'tv-strecken', 'tv-summen-vereinfachen', 'tv-klammern', 'tv-rechteck', 'tv-teilbarkeit',
]

export const LEKTIONEN: Lektion[] = [
  lektion('m6-1-figurenfolgen-terme', 'Figurenfolgen und Terme', 'Du setzt Figurenfolgen fort, beschreibst sie mit einem Term und findest Terme mit x.', {
    leicht: [weiter, term],
    mittel: [weiter, term, x],
    schwer: [weiter, term, x],
  }),
  lektion('m6-2-wachsende-muster', 'Wachsende Muster', 'Du erkennst proportionale Situationen und untersuchst Figurenfolgen, die quadratisch wachsen.', {
    leicht: [proportional],
    mittel: [proportional, quadratisch],
    schwer: [proportional, quadratisch],
  }),
  lektion('m6-3-summen-klammern', 'Summen und Klammern', 'Du stellst Summen mit Variablen auf Strecken dar, vereinfachst sie und löst Klammern auf.', {
    leicht: [strecken, summen],
    mittel: [strecken, summen, klammern],
    schwer: [strecken, summen, klammern],
  }),
  lektion('m6-4-produkte-teilbarkeit', 'Produkte und Teilbarkeit', 'Du stellst Produkte als Rechtecke dar und begründest mit Termen, wann etwas teilbar ist.', {
    leicht: [rechteck],
    mittel: [rechteck, teilbarkeit],
    schwer: [rechteck, teilbarkeit],
  }),
]
