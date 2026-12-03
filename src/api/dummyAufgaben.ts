/*
  Aufgaben zum Ausprobieren (Mathe, Thema «Brüche», Stufe 1), erzeugt aus einer Vorlage.
  Neue Vorlagen kommen in vorlagen.ts und werden hier in die Liste aufgenommen.
*/
import type { Aufgabe } from './types'
import { bruchZuBildAufgaben, gefaerbtenBruchteilAufgaben } from './vorlagen'

export const aufgabenPool: Aufgabe[] = [...gefaerbtenBruchteilAufgaben('m2', 1), ...bruchZuBildAufgaben('m2', 1)]
