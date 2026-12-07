/*
  Lektionen (Modus «Lernen»): ein geführter Weg durch die Lernziele eines Themas.
  Eine Lektion ist nur eine Liste von Seiten. Die Lehrperson baut später im Editor genau diese Liste.
  Thema «Terme und Variablen», 1. Sek: vier Lektionen mit den zehn Lernzielen aus lernziele.ts.
  Die Seiten sind erst ein Entwurf (Einstufungstest, je Lernziel Erklärung und Üben, Lernkontrolle);
  sie werden pro Lektion mit der Lehrperson geplant. Niveaus (Differenzierung) folgen.
*/
import type { Lektion, LektionSeite } from './types'

/** Entwurf der Seiten: Einstufungstest, je Lernziel Erklärung und Üben, am Ende die Lernkontrolle */
function entwurf(lernziele: string[]): LektionSeite[] {
  return [
    { art: 'test', lernziele, anzahl: 2 * lernziele.length },
    ...lernziele.flatMap((lernzielId): LektionSeite[] => [{ art: 'erklaerung', lernzielId }, { art: 'uebung', lernzielId, anzahl: 4 }]),
    { art: 'kontrolle', lernziele },
  ]
}

const lektion = (id: string, name: string, beschreibung: string, lernziele: string[]): Lektion => ({
  id,
  fachId: 'mathe',
  themaId: 'm6',
  klasse: '1. Sek',
  name,
  beschreibung,
  lernziele,
  seiten: entwurf(lernziele),
})

export const LEKTIONEN: Lektion[] = [
  lektion('m6-1-figurenfolgen-terme', 'Figurenfolgen und Terme', 'Du setzt Figurenfolgen fort, beschreibst sie mit einem Term und findest Terme mit x.', ['tv-figurenfolgen-weiter', 'tv-figurenfolgen-term', 'tv-terme-x']),
  lektion('m6-2-wachsende-muster', 'Wachsende Muster', 'Du erkennst proportionale Situationen und untersuchst Figurenfolgen, die quadratisch wachsen.', ['tv-proportional', 'tv-quadratisch']),
  lektion('m6-3-summen-klammern', 'Summen und Klammern', 'Du stellst Summen mit Variablen auf Strecken dar, vereinfachst sie und löst Klammern auf.', ['tv-strecken', 'tv-summen-vereinfachen', 'tv-klammern']),
  lektion('m6-4-produkte-teilbarkeit', 'Produkte und Teilbarkeit', 'Du stellst Produkte als Rechtecke dar und begründest mit Termen, wann etwas teilbar ist.', ['tv-rechteck', 'tv-teilbarkeit']),
]
