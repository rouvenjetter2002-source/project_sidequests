/* Welche Schritte, Zahlen pro Platz und Lernkontrolle zu welcher Lektion gehören (Thema «Terme und Variablen», 1. Sek). */
import { lektion1Niveau, seedsFuerPlatz, type KontrollAufgabe, type Schritt, type Seeds } from './lernenL1'
import { kontrolleNiveau } from './lernenKontrolle'
import { kontrolleL2, lektion2Niveau, seedsFuerPlatzL2 } from './lernenL2'

type Niveau = 'leicht' | 'mittel' | 'schwer'
const istL2 = (lektionId: string) => lektionId === 'm6-2-wachsende-muster'

export function lektionSchritte(lektionId: string, niveau: Niveau, kind: string, samen: number, platz: number | undefined, klasse: string | undefined, seeds: Seeds): Schritt[] {
  return istL2(lektionId) ? lektion2Niveau(niveau, kind, seeds) : lektion1Niveau(niveau, kind, samen, platz, klasse, seeds)
}
export function lektionSeedsFuerPlatz(lektionId: string, niveau: Niveau, klasse: string, platz: number): Seeds {
  return istL2(lektionId) ? seedsFuerPlatzL2(niveau, klasse, platz) : seedsFuerPlatz(niveau, klasse, platz)
}
export function lektionKontrolle(lektionId: string, niveau: Niveau, kind: string, samen: number, platz: number | undefined, klasse: string | undefined): KontrollAufgabe[] {
  return istL2(lektionId) ? kontrolleL2(niveau, kind, samen, platz, klasse) : kontrolleNiveau(niveau, kind, samen, platz, klasse)
}
