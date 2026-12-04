/*
  Aufgaben zum Ausprobieren (Mathe, Thema «Brüche», Stufe 1), erzeugt aus einer Vorlage.
  Neue Vorlagen kommen in vorlagen.ts und werden hier erst in die Liste aufgenommen, wenn die Lehrperson das Konzept freigegeben hat.
  Noch nicht freigegeben (Code ist da, aber nicht geladen): ungefaerbtenBruchteilAufgaben, bruchWortZuBildAufgaben.
*/
import type { Aufgabe } from './types'
import { bruchSchreibenAufgaben, bruchZuBildAufgaben, gefaerbtenBruchteilAufgaben, zaehlerNennerAufgaben } from './vorlagen'

export const aufgabenPool: Aufgabe[] = [...gefaerbtenBruchteilAufgaben('m2', 1), ...bruchZuBildAufgaben('m2', 1), ...zaehlerNennerAufgaben('m2', 1), ...bruchSchreibenAufgaben('m2', 1)]
