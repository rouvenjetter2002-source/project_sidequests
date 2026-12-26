/* Welche Schritte, Zahlen pro Platz und Lernkontrolle zu welcher Lektion gehören (Mathe «Terme und Variablen» und Deutsch «Sätze»). */
import { lektion1Niveau, seedsFuerPlatz, type KontrollAufgabe, type Schritt, type Seeds } from './lernenL1'
import { kontrolleNiveau } from './lernenKontrolle'
import { kontrolleL2, lektion2Niveau, seedsFuerPlatzL2 } from './lernenL2'
import { kontrolleL4, lektion4Niveau, seedsFuerPlatzL4 } from './lernenL4'
import { kontrolleL5, lektion5Niveau, seedsFuerPlatzL5 } from './lernenL5'
import { folgenNiveau, kontrolleFolgen, seedsFuerPlatzFolgen } from './lernenSek2L1'
import { buchstabenNiveau, kontrolleBuchstaben, seedsFuerPlatzBuchstaben } from './lernenSek2L3'
import { formelnNiveau, kontrolleFormeln, seedsFuerPlatzFormeln } from './lernenSek2L5'
import { kontrollePotenzen, potenzenNiveau, seedsFuerPlatzPotenzen } from './lernenSek3L1'
import { bruecheNiveau, kontrolleBrueche, seedsFuerPlatzBrueche } from './lernenSek3L2'
import { begruendenNiveau, kontrolleBegruenden, seedsFuerPlatzBegruenden } from './lernenSek3L5'
import { kontrolleRaum4, raumNiveau, seedsFuerPlatzRaum } from './lernenSek3L4'
import { kontrolleUmstellen, seedsFuerPlatzUmstellen, umstellenNiveau } from './lernenSek3L3'
import { flaechenNiveau, kontrolleFlaechen, seedsFuerPlatzFlaechen } from './lernenSek2L4'
import { besondereNiveau, kontrolleBesondere, seedsFuerPlatzBesondere } from './lernenSek2L2'
import { kontrolleSaetze } from './lernenSaetzeKontrolle'
import { saetzeNiveau, seedsFuerPlatzSaetze } from './lernenSaetzeL1'
import { leitStation, mitTheorie } from './lernenTheorie'
import { kontrolleL3, lektion3Niveau, seedsFuerPlatzL3 } from './lernenL3'

type Niveau = 'leicht' | 'mittel' | 'schwer'
const istSaetze = (lektionId: string) => lektionId === 'd15-1-einfach-zusammengesetzt'
const istL2 = (lektionId: string) => lektionId === 'm6-2-wachsende-muster'
const istL3 = (lektionId: string) => lektionId === 'm6-5-terme-alltag'
const istL5 = (lektionId: string) => lektionId === 'm6-6-rechtecke-zahlentricks'
const istFolgen = (lektionId: string) => lektionId === 'm6-7-folgen-darstellen'
const istBuchstaben = (lektionId: string) => lektionId === 'm6-9-mehrere-buchstaben'
const istFlaechen = (lektionId: string) => lektionId === 'm6-10-flaechen-volumen'
const istFormeln = (lektionId: string) => lektionId === 'm6-11-klammern-formeln'
const istBrueche = (lektionId: string) => lektionId === 'm6-13-brueche'
const istBegruenden = (lektionId: string) => lektionId === 'm6-16-begruenden'
const istRaum = (lektionId: string) => lektionId === 'm6-15-flaechen-koerper'
const istUmstellen = (lektionId: string) => lektionId === 'm6-14-formeln-umstellen'
const istPotenzen = (lektionId: string) => lektionId === 'm6-12-potenzen'
const istBesondere = (lektionId: string) => lektionId === 'm6-8-besondere-folgen'
const istL4 = (lektionId: string) => lektionId === 'm6-3-summen-klammern'

export function lektionSchritte(lektionId: string, niveau: Niveau, kind: string, samen: number, platz: number | undefined, klasse: string | undefined, seeds: Seeds): Schritt[] {
  const l = istSaetze(lektionId) ? saetzeNiveau(niveau, kind, seeds) : istBegruenden(lektionId) ? begruendenNiveau(niveau, kind, seeds) : istRaum(lektionId) ? raumNiveau(niveau, kind, seeds) : istUmstellen(lektionId) ? umstellenNiveau(niveau, kind, seeds) : istBrueche(lektionId) ? bruecheNiveau(niveau, kind, seeds) : istPotenzen(lektionId) ? potenzenNiveau(niveau, kind, seeds) : istFormeln(lektionId) ? formelnNiveau(niveau, kind, seeds) : istFlaechen(lektionId) ? flaechenNiveau(niveau, kind, seeds) : istBuchstaben(lektionId) ? buchstabenNiveau(niveau, kind, seeds) : istBesondere(lektionId) ? besondereNiveau(niveau, kind, seeds) : istFolgen(lektionId) ? folgenNiveau(niveau, kind, seeds) : istL5(lektionId) ? lektion5Niveau(niveau, kind, seeds) : istL4(lektionId) ? lektion4Niveau(niveau, kind, seeds) : istL3(lektionId) ? lektion3Niveau(niveau, kind, seeds) : istL2(lektionId) ? lektion2Niveau(niveau, kind, seeds) : lektion1Niveau(niveau, kind, samen, platz, klasse, seeds)
  return mitTheorie(lektionId, niveau, l)
}
export function lektionSeedsFuerPlatz(lektionId: string, niveau: Niveau, klasse: string, platz: number): Seeds {
  const s = istSaetze(lektionId) ? seedsFuerPlatzSaetze(niveau, klasse, platz) : istBegruenden(lektionId) ? seedsFuerPlatzBegruenden(niveau, klasse, platz) : istRaum(lektionId) ? seedsFuerPlatzRaum(niveau, klasse, platz) : istUmstellen(lektionId) ? seedsFuerPlatzUmstellen(niveau, klasse, platz) : istBrueche(lektionId) ? seedsFuerPlatzBrueche(niveau, klasse, platz) : istPotenzen(lektionId) ? seedsFuerPlatzPotenzen(niveau, klasse, platz) : istFormeln(lektionId) ? seedsFuerPlatzFormeln(niveau, klasse, platz) : istFlaechen(lektionId) ? seedsFuerPlatzFlaechen(niveau, klasse, platz) : istBuchstaben(lektionId) ? seedsFuerPlatzBuchstaben(niveau, klasse, platz) : istBesondere(lektionId) ? seedsFuerPlatzBesondere(niveau, klasse, platz) : istFolgen(lektionId) ? seedsFuerPlatzFolgen(niveau, klasse, platz) : istL5(lektionId) ? seedsFuerPlatzL5(niveau, klasse, platz) : istL4(lektionId) ? seedsFuerPlatzL4(niveau, klasse, platz) : istL3(lektionId) ? seedsFuerPlatzL3(niveau, klasse, platz) : istL2(lektionId) ? seedsFuerPlatzL2(niveau, klasse, platz) : seedsFuerPlatz(niveau, klasse, platz)
  /* Wer mit derselben Reihe oder Ware weiterarbeitet, bekommt die Zufallszahl der Leitstation */
  return Object.fromEntries(Object.entries(s).map(([id, x]) => [id, s[leitStation(lektionId, id) ?? id] ?? x]))
}
export function lektionKontrolle(lektionId: string, niveau: Niveau, kind: string, samen: number, platz: number | undefined, klasse: string | undefined): KontrollAufgabe[] {
  return istSaetze(lektionId) ? kontrolleSaetze(niveau, kind, samen, platz, klasse) : istBegruenden(lektionId) ? kontrolleBegruenden(niveau, kind, samen, platz, klasse) : istRaum(lektionId) ? kontrolleRaum4(niveau, kind, samen, platz, klasse) : istUmstellen(lektionId) ? kontrolleUmstellen(niveau, kind, samen, platz, klasse) : istBrueche(lektionId) ? kontrolleBrueche(niveau, kind, samen, platz, klasse) : istPotenzen(lektionId) ? kontrollePotenzen(niveau, kind, samen, platz, klasse) : istFormeln(lektionId) ? kontrolleFormeln(niveau, kind, samen, platz, klasse) : istFlaechen(lektionId) ? kontrolleFlaechen(niveau, kind, samen, platz, klasse) : istBuchstaben(lektionId) ? kontrolleBuchstaben(niveau, kind, samen, platz, klasse) : istBesondere(lektionId) ? kontrolleBesondere(niveau, kind, samen, platz, klasse) : istFolgen(lektionId) ? kontrolleFolgen(niveau, kind, samen, platz, klasse) : istL5(lektionId) ? kontrolleL5(niveau, kind, samen, platz, klasse) : istL4(lektionId) ? kontrolleL4(niveau, kind, samen, platz, klasse) : istL3(lektionId) ? kontrolleL3(niveau, kind, samen, platz, klasse) : istL2(lektionId) ? kontrolleL2(niveau, kind, samen, platz, klasse) : kontrolleNiveau(niveau, kind, samen, platz, klasse)
}
