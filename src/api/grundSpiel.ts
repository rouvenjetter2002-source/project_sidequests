/* Gemeinsamer Zugang zu den Spiel-Aufgaben aller Stufen: Start, Lösung, Text und Prüfung. */
import * as eins from './grundStufe1'
import { grundStufe1Auswahl } from './grundStufe1Auswahl'
import { grundStufe2Auswahl, pruefeSpiel2, spielBereit2, spielLoesung2, spielStart2, spielText2 } from './grundStufe2'
import { grundStufe3Auswahl, pruefeSpiel3, spielBereit3, spielLoesung3, spielStart3, spielText3 } from './grundStufe3'
import { grundStufe4Auswahl, pruefeSpiel4, spielBereit4, spielLoesung4, spielStart4, spielText4 } from './grundStufe4'
import { grundStufe5Auswahl, pruefeSpiel5, spielBereit5, spielLoesung5, spielStart5, spielText5 } from './grundStufe5'
import { pruefeSpielR, spielBereitR, spielLoesungR, spielStartR, spielTextR } from './rechteckSpiel'
import { pruefeSpielU, spielBereitU, spielLoesungU, spielStartU, spielTextU } from './umformSpiel'
import { pruefeSpielW, spielBereitW, spielLoesungW, spielStartW, spielTextW, type WinkelSpiel } from './winkelSpiel'
import { winkelAuswahl } from './winkelAufgaben'
import { pruefeSpielF, spielBereitF, spielLoesungF, spielStartF, spielTextF, type FlaechenSpiel } from './flaechenSpiel'
import { flaechenAuswahl } from './flaechenAufgaben'
import { pruefeSpielG, spielBereitG, spielLoesungG, spielStartG, spielTextG, type GleichungSpiel } from './gleichungSpiel'
import { gleichungAuswahl } from './gleichungAufgaben'
import { pruefeSpielD, spielBereitD, spielLoesungD, spielStartD, spielTextD, type DezimalSpiel } from './dezimalSpiel'
import { pruefeSpielP, spielBereitP, spielLoesungP, spielStartP, spielTextP, type WurzelSpiel } from './wurzelSpiel'
import { wurzelAuswahl } from './wurzelAufgaben'
import { dezimalAuswahl } from './dezimalAufgaben'
import { pruefeSpielT, spielBereitT, spielLoesungT, spielStartT, spielTextT, type TeilerSpiel } from './teilerSpiel'
import { teilerAuswahl } from './teilerAufgaben'
import { pruefeSpielN, spielBereitN, spielLoesungN, spielStartN, spielTextN, type NegativSpiel } from './negativSpiel'
import { negativAuswahl } from './negativAufgaben'
import { pruefeSpielS, spielBereitS, spielLoesungS, spielStartS, spielTextS, type SpracheSpiel } from './spracheSpiel'
import { pruefeSpielA, spielBereitA, spielLoesungA, spielStartA, spielTextA } from './alltagSpiel'
import { grundStufe6Auswahl, pruefeSpiel6, spielBereit6, spielLoesung6, spielStart6, spielText6 } from './grundStufe6'
import { grundStufe7Auswahl, pruefeSpiel7, spielBereit7, spielLoesung7, spielStart7, spielText7 } from './grundStufe7'
import type { AlltagSpiel, RechteckSpiel, UmformSpiel, Aufgabe, GrundSpiel, GrundSpiel1, GrundSpiel2, GrundSpiel3, GrundSpiel4, GrundSpiel5, GrundSpiel6, GrundSpiel7 } from './types'

const STUFE1 = ['mauer', 'gitter', 'ziel', 'zeichen', 'rechteck']
const STUFE3 = ['feld', 'ziffern', 'rest', 'tafel', 'etappen']
const STUFE4 = ['schrumpfen', 'fehler', 'klammern', 'zielzahl']
const STUFE5 = ['detektiv', 'luecke', 'plan', 'bauen', 'kasse', 'ausflug', 'auswahl']
const STUFE6 = ['maschine', 'regel', 'schloss', 'waage', 'tausch', 'symbole']
const STUFE7 = ['wenn', 'wennLuecke', 'nachbar', 'zusammen', 'endziffer', 'widerlege', 'immer', 'summe']
export const istStufe1 = (s: GrundSpiel): s is GrundSpiel1 => STUFE1.includes(s.art)
export const istStufe2 = (s: GrundSpiel): s is GrundSpiel2 => ['spruenge', 'gleich', 'klecks', 'verteilen', 'ordnen', 'falsche'].includes(s.art)
export const istStufe3 = (s: GrundSpiel): s is GrundSpiel3 => STUFE3.includes(s.art)
export const istStufe4 = (s: GrundSpiel): s is GrundSpiel4 => STUFE4.includes(s.art)
/** Handlungs-Aufgaben zu «Terme im Alltag»: Ihre Arten beginnen mit einem kleinen a und einem Grossbuchstaben */
export const istAlltag = (s: GrundSpiel): s is AlltagSpiel => /^a[A-Z]/.test(s.art)
/** Handlungs-Aufgaben zu «Terme umformen»: Ihre Arten beginnen mit einem kleinen u und einem Grossbuchstaben */
export const istUmform = (s: GrundSpiel): s is UmformSpiel => /^u[A-Z]/.test(s.art)
/** Handlungs-Aufgaben zu «Rechtecke und Zahlentricks»: Ihre Arten beginnen mit einem kleinen r und einem Grossbuchstaben */
export const istRechteck = (s: GrundSpiel): s is RechteckSpiel => /^r[A-Z]/.test(s.art)
export const istWinkel = (s: GrundSpiel): s is WinkelSpiel => /^w[A-Z]/.test(s.art)
/** «Flächen und Umfang»: Ihre Arten beginnen mit einem kleinen f und einem Grossbuchstaben */
export const istFlaechen = (s: GrundSpiel): s is FlaechenSpiel => /^f[A-Z]/.test(s.art)
/** «Teilbarkeit und Primzahlen»: Ihre Arten beginnen mit einem kleinen t und einem Grossbuchstaben */
export const istTeiler = (s: GrundSpiel): s is TeilerSpiel => /^t[A-Z]/.test(s.art)
/** «Potenzen und Wurzeln»: Ihre Arten beginnen mit einem kleinen p und einem Grossbuchstaben */
export const istWurzel = (s: GrundSpiel): s is WurzelSpiel => /^p[A-Z]/.test(s.art)
/** «Gleichungen»: Ihre Arten beginnen mit einem kleinen g und einem Grossbuchstaben */
export const istGleichung = (s: GrundSpiel): s is GleichungSpiel => /^g[A-Z]/.test(s.art)
/** «Dezimalzahlen»: Ihre Arten beginnen mit einem kleinen d und einem Grossbuchstaben */
export const istDezimal = (s: GrundSpiel): s is DezimalSpiel => /^d[A-Z]/.test(s.art)
/** «Negative Zahlen»: Ihre Arten beginnen mit einem kleinen n und einem Grossbuchstaben */
export const istNegativ = (s: GrundSpiel): s is NegativSpiel => /^n[A-Z]/.test(s.art)
/** Sprachfächer: Ihre Arten beginnen mit einem kleinen s und einem Grossbuchstaben */
export const istSprache = (s: GrundSpiel): s is SpracheSpiel => /^s[A-Z]/.test(s.art)
export const istStufe5 = (s: GrundSpiel): s is GrundSpiel5 => STUFE5.includes(s.art)
export const istStufe6 = (s: GrundSpiel): s is GrundSpiel6 => STUFE6.includes(s.art)
export const istStufe7 = (s: GrundSpiel): s is GrundSpiel7 => STUFE7.includes(s.art)

interface Regeln<S> {
  start: (s: S) => string[]
  loesung: (s: S) => string[]
  bereit: (s: S, ein: string[]) => boolean
  text: (s: S, ein: string[]) => string
  pruefe: (s: S, ein: string[]) => eins.SpielPruefung
}
const R1: Regeln<GrundSpiel1> = { start: eins.spielStart, loesung: eins.spielLoesung, bereit: eins.spielBereit, text: eins.spielText, pruefe: eins.pruefeSpiel }
const R2: Regeln<GrundSpiel2> = { start: spielStart2, loesung: spielLoesung2, bereit: spielBereit2, text: spielText2, pruefe: pruefeSpiel2 }
const R3: Regeln<GrundSpiel3> = { start: spielStart3, loesung: spielLoesung3, bereit: spielBereit3, text: spielText3, pruefe: pruefeSpiel3 }
const R4: Regeln<GrundSpiel4> = { start: spielStart4, loesung: spielLoesung4, bereit: spielBereit4, text: spielText4, pruefe: pruefeSpiel4 }
const RA: Regeln<AlltagSpiel> = { start: spielStartA, loesung: spielLoesungA, bereit: spielBereitA, text: spielTextA, pruefe: pruefeSpielA }
const RU: Regeln<UmformSpiel> = { start: spielStartU, loesung: spielLoesungU, bereit: spielBereitU, text: spielTextU, pruefe: pruefeSpielU }
const RR: Regeln<RechteckSpiel> = { start: spielStartR, loesung: spielLoesungR, bereit: spielBereitR, text: spielTextR, pruefe: pruefeSpielR }
const RW: Regeln<WinkelSpiel> = { start: spielStartW, loesung: spielLoesungW, bereit: spielBereitW, text: spielTextW, pruefe: pruefeSpielW }
const RF: Regeln<FlaechenSpiel> = { start: spielStartF, loesung: spielLoesungF, bereit: spielBereitF, text: spielTextF, pruefe: pruefeSpielF }
const RT: Regeln<TeilerSpiel> = { start: spielStartT, loesung: spielLoesungT, bereit: spielBereitT, text: spielTextT, pruefe: pruefeSpielT }
const RP: Regeln<WurzelSpiel> = { start: spielStartP, loesung: spielLoesungP, bereit: spielBereitP, text: spielTextP, pruefe: pruefeSpielP }
const RG: Regeln<GleichungSpiel> = { start: spielStartG, loesung: spielLoesungG, bereit: spielBereitG, text: spielTextG, pruefe: pruefeSpielG }
const RD: Regeln<DezimalSpiel> = { start: spielStartD, loesung: spielLoesungD, bereit: spielBereitD, text: spielTextD, pruefe: pruefeSpielD }
const RN: Regeln<NegativSpiel> = { start: spielStartN, loesung: spielLoesungN, bereit: spielBereitN, text: spielTextN, pruefe: pruefeSpielN }
const RS: Regeln<SpracheSpiel> = { start: spielStartS, loesung: spielLoesungS, bereit: spielBereitS, text: spielTextS, pruefe: pruefeSpielS }
const R5: Regeln<GrundSpiel5> = { start: spielStart5, loesung: spielLoesung5, bereit: spielBereit5, text: spielText5, pruefe: pruefeSpiel5 }
const R6: Regeln<GrundSpiel6> = { start: spielStart6, loesung: spielLoesung6, bereit: spielBereit6, text: spielText6, pruefe: pruefeSpiel6 }
const R7: Regeln<GrundSpiel7> = { start: spielStart7, loesung: spielLoesung7, bereit: spielBereit7, text: spielText7, pruefe: pruefeSpiel7 }
/** Die Regeln der passenden Stufe */
const regeln = (s: GrundSpiel) => (istSprache(s) ? RS : istFlaechen(s) ? RF : istNegativ(s) ? RN : istTeiler(s) ? RT : istDezimal(s) ? RD : istGleichung(s) ? RG : istWurzel(s) ? RP : istWinkel(s) ? RW : istRechteck(s) ? RR : istUmform(s) ? RU : istAlltag(s) ? RA : istStufe1(s) ? R1 : istStufe3(s) ? R3 : istStufe4(s) ? R4 : istStufe5(s) ? R5 : istStufe6(s) ? R6 : istStufe7(s) ? R7 : R2) as Regeln<GrundSpiel>

/** Am Anfang steht nur, was gegeben ist */
export const spielStart = (s: GrundSpiel): string[] => regeln(s).start(s)
/** Eine richtige Lösung */
export const spielLoesung = (s: GrundSpiel): string[] => regeln(s).loesung(s)
/** Ist alles ausgefüllt, damit man prüfen kann? */
export const spielBereit = (s: GrundSpiel, ein: string[]): boolean => regeln(s).bereit(s, ein)
/** Die Eingabe als Text (für «Aufgaben anschauen» der Lehrperson) */
export const spielText = (s: GrundSpiel, ein: string[]): string => regeln(s).text(s, ein)
/** Stimmt die Eingabe? Wenn nicht: ein Tipp zum Fehler, der die Lösung nicht verrät. */
export const pruefeSpiel = (s: GrundSpiel, ein: string[]): eins.SpielPruefung => regeln(s).pruefe(s, ein)

let bereit: Aufgabe[] | null = null
/** Alle Spiel-Aufgaben als Fragen mit vier Antworten (Live-Quiz und Wandtafel). Einmal berechnet und dann behalten. */
export const grundAuswahl = (): Aufgabe[] => (bereit ??= [...grundStufe1Auswahl(), ...grundStufe2Auswahl(), ...grundStufe3Auswahl(), ...grundStufe4Auswahl(), ...grundStufe5Auswahl(), ...grundStufe6Auswahl(), ...grundStufe7Auswahl(), ...winkelAuswahl(), ...flaechenAuswahl(), ...negativAuswahl(), ...teilerAuswahl(), ...dezimalAuswahl(), ...gleichungAuswahl(), ...wurzelAuswahl()])
