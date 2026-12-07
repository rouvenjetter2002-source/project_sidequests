/*
  Lektionen (Modus «Lernen»): ein geführter Weg durch die Lernziele eines Themas.
  Eine Lektion ist nur eine Liste von Seiten. Die Lehrperson baut später im Editor genau diese Liste.
  Aufgaben, Erklärungen und Bilder sind die, die es schon gibt.
*/
import type { Lektion } from './types'

export const LEKTIONEN: Lektion[] = [
  {
    id: 'm6-platzhalter-rechnen',
    fachId: 'mathe',
    themaId: 'm6',
    klasse: '1. Sek',
    name: 'Mit Platzhaltern rechnen',
    beschreibung: 'Du lernst, was x bedeutet, wie du einen Term aufstellst und wie du ihn mit einer Zahl ausrechnest.',
    seiten: [
      { art: 'test', lernziele: ['tg3-platzhalter', 'tg3-aufstellen', 'tg3-berechnen'], anzahl: 6 },
      { art: 'erklaerung', lernzielId: 'tg3-platzhalter' },
      { art: 'uebung', lernzielId: 'tg3-platzhalter', anzahl: 4 },
      { art: 'erklaerung', lernzielId: 'tg3-aufstellen' },
      { art: 'uebung', lernzielId: 'tg3-aufstellen', anzahl: 4 },
      { art: 'erklaerung', lernzielId: 'tg3-berechnen' },
      { art: 'uebung', lernzielId: 'tg3-berechnen', anzahl: 4 },
      { art: 'kontrolle', lernziele: ['tg3-platzhalter', 'tg3-aufstellen', 'tg3-berechnen'] },
    ],
  },
]
