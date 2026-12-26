/*
  Die EINZIGE Stelle, über die Seiten Daten holen.
  Heute: Beispieldaten aus dummy.ts. Später: Supabase (nur diese Datei ändert sich).
*/
import type { ThemaBereich } from './hubAusblenden'
import type { Erklaerung, Lektion, LektionLauf, DuellGegner, LernzielUebersicht, AufgabenTyp, Aufgabe, LernzielStand, Fach, KlassenEinstellung, Runde, RundenErgebnis, RundenFehler, Fortschritt, Id, Klasse, KursUebersicht, Schueler, SchuelerDetail, SchuelerFach, SchuelerStart, Rangliste, RanglistenAnsicht, RanglistenZeitraum, Stufe, Thema, ZuletztEintrag } from './types'
import type { Ausruestung, GarderobeStand, Kategorie } from './garderobe'
import type { FlammenStand } from './flamme'
import type { QuestTag } from './quests'
import type { BoosterFaktor, BoosterStand } from './booster'
import type { Truhe, TruhenInhalt } from './truhen'
import type { AntwortArt } from './types'
import { dummyApi } from './dummy'
import { mitEchtemKind } from './echtesKind'
export { lernzielVon, LERNZIELE, zielHatVorlagen, zielName, zielVonAufgabe } from './lernziele'
export { inErklaerungGezeigt, ohneGleiche, rundeMerken } from './gleicheAufgabe'
export { laufendeRundeSichern, laufendeRundeVergessen, laufendeRundeVon, type LaufendeRunde } from './laufendeRunde'
export { hatErklaerung } from './erklaerungenAus'
export { hatMitmachErklaerung } from './erklaerungAufgabe'
export { istRichtig, WEISS_NICHT } from './checkin'
export type { Lernziel } from './lernziele'
export { farbKlasse, farbStil, farbPunkt, farbHex, istHexFarbe, hexBereinigen, farbenAusHex } from './fachfarbe'
/* Neuer Lehrer-Hub: echtes Konto über Supabase */
export {
  registriereLehrperson,
  meldeLehrpersonAn,
  meldeLehrpersonAb,
  aktuelleLehrperson,
  schickePasswortLink,
  linkFuerNeuesPasswortGueltig,
  setzeNeuesPasswort,
} from './lehrerKonto'
export type { Lehrperson, Registrierung, RegistrierungsErgebnis } from './lehrerKonto'
export { passwortRegeln, passwortGueltig, emailGueltig, nameGueltig } from './passwortRegeln'
export type { PasswortRegel } from './passwortRegeln'
export {
  hubKlassenLaden,
  hubKlasseLaden,
  hubKlasseErstellen,
  hubKlasseUmbenennen,
  hubKlasseLoeschen,
  klassennameFehler,
  KLASSENNAME_MAX,
} from './hubKlassen'
export type { HubKlasse } from './hubKlassen'
export {
  hubSchuelerLaden,
  hubSchuelerErstellen,
  hubPasswortZuruecksetzen,
  hubSchuelerLoeschen,
  hubAnfragenLaden,
  hubAnfragenBeantworten,
  hubSperrenAnderswoLaden,
  sperrenAnderswoTexte,
  klassenlisteLesen,
  hubSchuelerUmbenennen,
  hubSortierungLaden,
  hubSortierungSpeichern,
  type Sortierung,
  hubKlassenSetzen,
  anzeigename,
  eindeutigeNamen,
  namenListeLesen,
  NAMENLISTE_MAX,
  vornameFehler,
  initialFehler,
  gleicherName,
  mehrBuchstabenErlaubt,
  initialBereinigen,
  passtZurSuche,
  VORNAME_MAX,
} from './hubSchueler'
export type { HubSchueler, GelesenerName, KlassenAnfrage, SperreAnderswo } from './hubSchueler'
export { shopPreiseLaden } from './shopPreise'
export { istLernen, mitFachfarbe } from './zuletzt'
export { heuteSchweiz, bonusTage, bonusText, sterneMax } from './bonus'
export { hoechsterRang, rangThemen, themenBisRang, themenGruppen, uebungAus } from './weiter'
export { hubCoinsLaden, hubCoinsGeben, coinsLiveBeobachten, coinsBetrag, COINS_MAX, hubCoinsVerlauf, buchungText, hubZuletztAktivLaden, aktivStufe } from './hubCoins'
export type { CoinsBuchung } from './hubCoins'
export {
  GRUNDKURSE,
  EIGENE_KURSFARBEN,
  KURSNAME_MAX,
  kursnameFehler,
  hubKurseLaden,
  hubBegleitkursHolen,
  hubEigeneGrundkursThemen,
  hubKursErstellen,
  hubKursAendern,
  hubKursLoeschen,
  hubKursLaden,
  hubKlassenKurseLaden,
  hubKursSchalten,
  hubGrundkursFarbenLaden,
  hubGrundkursFarbeSetzen,
} from './hubKurse'
export {
  AKTUELLES_TEXT_MAX,
  aktuellesTextFehler,
  terminDatumFehler,
  hubBeitraegeLaden,
  hubAntwortenLaden,
  hubPruefungsThemenLaden,
  themaMaxStufe,
  kindAntworten,
  beitragFehler,
  beitragStand,
  beitraegeSortieren,
  optionenBereinigen,
  BEITRAG_NAME,
  UMFRAGE_OPTIONEN_MAX,
  PRUEFUNG_THEMEN_MAX,
  hubAktuellesErstellen,
  hubAktuellesAendern,
  hubAktuellesLoeschen,
  kindAktuelles,
  kindAktuellesGesehen,
  kindAuftraege,
  auftragTitel,
  auftragPfad,
  auftragBisText,
  pruefungsZiele,
  hubAuftraegeStandLaden,
  hubMaxStufeLaden,
  terminDatumText,
  terminAbstandText,
  mitteilungDatumText,
} from './hubAktuelles'
export type { AktuellesEintrag, AktuellesFuerKind, AktuellesEingabe, AktuellesArt, BeitragStand, PruefungsThema, PruefungsStand, Auftrag, AuftragFuerKind } from './hubAktuelles'

export {
  hubKindRundenVoll,
  KIND_ZEITRAEUME,
  imZeitraum,
  trefferquote,
  lernzeitSekunden,
  dauerText,
  entwicklung,
  fehlerNachLernziel,
  lernzieleVomThema,
  rundenGruppieren,
} from './hubKindSeite'
export type { KindRundeVoll, KindZeitraum, LernzielFehler, FehlerEntwicklung, RundenGruppe } from './hubKindSeite'
export type { HubKurs, KlassenKurse, KursWahl, GrundkursId, EigeneKursFarbe, KursFarbWert } from './hubKurse'
export { hubThemenStandLaden, hilfeProKlasse, hilfeText, standVon, trefferProzent, ranglisteAus, letzteAktivitaet, vorTagenText, zuletztText, schuelerStatus, statusGewicht, hubOhneSternLaden, type SchuelerStatus, type ThemaOhneStern } from './hubFortschritt'
export type { ThemenStandZeile, HilfeEintrag, HilfeGrund, RangZeile, RundenStand } from './hubFortschritt'
export { hubRanglisteLaden, sterneLiveBeobachten } from './hubRangliste'
export {
  hubThemenLaden,
  hubThemaLaden,
  hubThemaErstellen,
  hubThemaUmbenennen,
  hubThemaLoeschen,
  hubThemenOrdnen,
  hubAufgabenLaden,
  hubAufgabeSpeichern,
  quizFrageSpeichern,
  hubAufgabeLoeschen,
  leererEntwurf,
  entwurfFehler,
  entwurfGueltig,
  entwurfKopie,
  AUFGABENARTEN,
  STIMMT_ANTWORTEN,
  stimmtRichtig,
  artName,
  antwortEntfernen,
  themennameFehler,
  verschieben,
  THEMENNAME_MAX,
  FRAGE_MAX,
  ANTWORT_MAX,
  HINWEIS_MAX,
  ERKLAERUNG_MAX,
  ANTWORTEN_MAX,
  ANTWORTEN_MIN,
  HINWEISE_MAX,
} from './hubAufgaben'
export * from './arten'
export * from './hubQuiz'
export * from './hubAusblenden'
export * from './hubThemenwahl'
export * from './hubLernen'
export { quizAufgabenVon, quizGrundkursThemen, fuersQuizGeeignet, grundkursVorlagen } from './hubQuizGrund'
export { quizZusammenstellen, quizSekunden, type QuizAbgabe, type QuizAnsicht, type QuizEchteFrage } from './quizAufgaben'
export {
  EINHEIT_MAX,
  FEHLER_ZAHLEN_MAX,
  FEHLERTEXT_MAX,
  liesZahl,
  zahlFeldFehler,
  zahlMitEinheit,
  zahlStimmt,
  zahlText,
} from './zahlEingabe'
export {
  BILD_ALT_MAX,
  BILD_ERLAUBT,
  bildAltFehler,
  bildDateiFehler,
  hubBildAdressen,
  hubBilderAufraeumen,
  hubBildHochladen,
} from './hubBilder'
export type { HubBild } from './hubBilder'
export type { HubThema, HubAufgabe, AufgabenEntwurf, EntwurfFehler} from './hubAufgaben'
export { entwurfAlsZeile } from './hubAufgaben'
export { eigeneAufgabeZuAufgabe } from './eigeneAufgabe'
/* Anmeldung der Kinder */
export { handyModusKind, imShopAusgeblendet } from './dummy'
export { hubHandyLaden, hubHandySpeichern, HANDY_MODI } from './hubHandy'
export type { HandyModus } from './hubHandy'
export { offeneRunden } from './rundenAblage'
export { echtesKindVerbinden, kurseFrischen, ansichtVerbinden, ansichtWettbewerb, ansichtLernenAn, geteilteTafelnFuerKind, echtesKindTrennen, kindFachFarbeSetzen, echteCoinsFrischLaden, kindStatus, kindWeg, rundeZusatzMelden, echteCoinsUebernehmen, ECHTES_KIND_ID, kameradenName, kameradenAusruestung, protokollMelden } from './echtesKind'
export { duellFigur } from './garderobe'
export * from './hubLiveDuell'
export {
  klasseZumCode,
  aktuellesKind,
  meldeKindAn,
  meldeKindAb,
  aendereEigenesPasswort,
  codeBereinigen,
  kinderPasswortFehler,
  namenVorschlaege,
  meineKlassen,
  klasseBeitreten,
} from './schuelerKonto'
export type { KlasseZumCode, KlassenKind, AngemeldetesKind, MeineKlasse } from './schuelerKonto'

/** Nur zum Ausprobieren: welche Beispiel-Kinder man ansehen kann (kein Login) */
export interface BeispielKind {
  id: Id
  titel: string
  beschreibung: string
}

export interface Api {
  /** Lektionen eines Themas (Modus «Lernen») */
  getLektionen(fachId: Id, themaId: Id): Promise<Lektion[]>
  /** Eine Lektion. null, wenn es sie nicht gibt */
  getLektion(lektionId: Id): Promise<Lektion | null>
  /** Wo ein Kind in seinen Lektionen steht (pro Lektion und Niveau) */
  getLektionLaeufe(schuelerId: Id): Promise<LektionLauf[]>
  /** Merkt sich den Stand des Kindes in einem Niveau, damit es nach dem Neuanmelden weitergeht */
  speichereLektionLauf(lauf: LektionLauf): Promise<void>
  /** Die zuletzt geöffneten Bereiche eines Kindes (neueste zuerst) */
  getZuletzt(schuelerId: Id): Promise<ZuletztEintrag[]>
  /** Merkt sich, dass ein Kind einen Bereich geöffnet hat */
  merkeZuletzt(schuelerId: Id, eintrag: Omit<ZuletztEintrag, 'zeit'>): Promise<void>
  getKlassen(): Promise<Klasse[]>
  getSchueler(klasseId: Id): Promise<Schueler[]>
  getFaecher(): Promise<Fach[]>
  getThemen(fachId: Id): Promise<Thema[]>
  getFortschritt(klasseId: Id, fachId: Id): Promise<Fortschritt[]>
  /** null, wenn es den Schüler nicht gibt */
  getSchuelerDetail(schuelerId: Id): Promise<SchuelerDetail | null>
  /** Startseite eines Kindes. null, wenn es das Kind nicht gibt */
  getSchuelerStart(schuelerId: Id): Promise<SchuelerStart | null>
  /** Rangliste der Klasse (die besten 10 und der eigene Platz). null, wenn es das Kind nicht gibt */
  getRangliste(schuelerId: Id, zeitraum: RanglistenZeitraum, ansicht: RanglistenAnsicht): Promise<Rangliste | null>
  /** Die drei Beispiel-Ansichten (Neu angemeldet, Anfänger, Profi) */
  getBeispielKinder(): Promise<BeispielKind[]>
  /** Alle Kurse eines Kindes (Seite «Alle Kurse») */
  getSchuelerKurse(schuelerId: Id): Promise<KursUebersicht[]>
  /** Fach-Seite eines Kindes. null, wenn es Kind oder Fach nicht gibt. Die Themen sind die, die das Kind in diesem Bereich sieht (sonst «sidequests») */
  getSchuelerFach(schuelerId: Id, fachId: Id, bereich?: ThemaBereich): Promise<SchuelerFach | null>
  /** Neue Runde mit höchstens 10 Aufgaben, die das Kind noch nicht hatte. themaId «mix» = aus allen Themen. null, wenn es Kind oder Fach nicht gibt */
  startRunde(schuelerId: Id, fachId: Id, themaId: Id, nurVorlage?: string, nurStufe?: Stufe, nurLernziele?: string[], nurBisStufe?: Stufe, vertiefenNiveau?: 'leicht' | 'mittel' | 'schwer'): Promise<Runde | null>
  /** Wie viele Aufgaben ein Lernziel hat und seine Erklärung */
  getLernzielInhalt(lernzielId: string): Promise<{ aufgaben: number; erklaerung: Erklaerung | null }>
  /** Duell: alle Mitschüler der Klasse, die man herausfordern kann */
  getKlassenkameraden(schuelerId: Id): Promise<DuellGegner[]>
  /** Live-Duell: Die Aufgaben für beide Kinder, gleich für beide (bestimmt durch «seed»), bis zum Level «maxStufe» */
  startDuellRunde(schuelerId: Id, fachId: Id, themaId: Id, maxStufe: Stufe, anzahl: number, seed: number): Promise<Runde | null>
  /** Live-Duell abgerechnet: Coins sind verschoben worden. Gibt den neuen Kontostand zurück. */
  coinsVerschoben(schuelerId: Id, delta: number): Promise<number>
  /** Alle Themen eines Fachs mit ihren Lernzielen. null, wenn es das Fach nicht gibt */
  getLernzielUebersicht(schuelerId: Id, fachId: Id): Promise<LernzielUebersicht | null>
  /** Nur zum Testen: alle Aufgabentypen. Mit «nurVorlage» bei startRunde gibt es eine Runde nur mit diesem Typ, mit «nurStufe» nur mit Aufgaben dieser Stufe (alle Typen gemischt). Beides auch mit Aufgaben, die das Kind schon hatte. */
  getAufgabenTypen(): Promise<AufgabenTyp[]>
  /** Nur für den Aufgaben-Prüfer der Lehrperson: alle Aufgaben eines Aufgabentyps mit Antworten, Rückmeldungen und Hinweisen. «gemischt»: Antworten in zufälliger Reihenfolge wie beim Kind. Ändert nichts. */
  getAufgabenZurPruefung(vorlage: string, gemischt?: boolean): Promise<Aufgabe[]>
  /** Flamme und Wochenziel eines Kindes */
  getFlamme(schuelerId: Id): Promise<FlammenStand | null>
  /** Eine Aufgabe wurde beantwortet: merkt sie sich (kommt nicht wieder), merkt sich richtig/falsch (für die Einschätzung des Kindes) und schreibt die Coins gut. Gibt den neuen Kontostand zurück */
  aufgabeBeantwortet(schuelerId: Id, aufgabeId: Id, coins: number, richtig: boolean, hilfe?: boolean, mehr?: AntwortArt): Promise<number>
  /** Die drei Quests von heute mit ihrem Stand (null: gerade nicht ladbar) */
  getQuests(schuelerId: Id): Promise<QuestTag | null>
  /** Coin-Booster: welcher läuft und welche bereitliegen */
  getBooster(schuelerId: Id): Promise<BoosterStand>
  /** Einen bereitliegenden Booster starten (läuft schon einer, ändert sich nichts); gibt den neuen Stand zurück */
  starteBooster(schuelerId: Id, faktor: BoosterFaktor): Promise<BoosterStand>
  /** Verdiente Truhen, die noch zu sind */
  getTruhen(schuelerId: Id): Promise<Truhe[]>
  /** Truhe öffnen: Coins und Gegenstand sind danach gutgeschrieben (null: hat nicht geklappt) */
  oeffneTruhe(schuelerId: Id, truheId: string): Promise<TruhenInhalt | null>
  /** Nur zum Testen und später für das Fortschritt-Panel: wie sicher das Kind jedes Lernziel kann */
  getLernzielStand(schuelerId: Id): Promise<LernzielStand[]>
  /** Das Kind hat die Erklärung einer Aufgabenart angesehen (merkt es sich) */
  erklaerungVerstanden(schuelerId: Id, vorlage: string): Promise<void>
  /** Einstellungen der Lehrperson für eine Klasse */
  getKlassenEinstellung(klasseId: Id): Promise<KlassenEinstellung>
  setzeKlassenEinstellung(klasseId: Id, aenderung: Partial<KlassenEinstellung>): Promise<KlassenEinstellung>
  /** Nur zum Ausprobieren: setzt ein Beispiel-Kind ganz zurück (Coins, Sterne, Serie, Fortschritt, Aufgaben-Verlauf, gesehene Erklärungen) */
  setzeKindZurueck(schuelerId: Id): Promise<void>
  /** Nur zum Ausprobieren: vergisst, welche Aufgaben die Beispiel-Kinder schon hatten */
  setzeVerlaufZurueck(): Promise<void>
  /** Die Sammlung eines Kindes: was es ausgerüstet hat und was es besitzt */
  getGarderobe(schuelerId: Id): Promise<GarderobeStand>
  /** Einen Gegenstand ausrüsten. null, wenn es ihn nicht gibt, er nicht zu diesem Bereich gehört oder das Kind ihn nicht besitzt */
  ruesteAus(schuelerId: Id, kategorie: Kategorie, gegenstandId: string): Promise<Ausruestung | null>
  /** Muss das Kind noch seine erste Figur wählen? (nur echte Kinder, beim ersten Anmelden) */
  getStartfigurOffen(schuelerId: Id): Promise<boolean>
  /** Erste Figur wählen (gratis, gleich ausgerüstet): «figur-katze», «figur-roboter» oder «figur-platzhalter». null, wenn es nicht klappt */
  waehleStartfigur(schuelerId: Id, figurId: string): Promise<Ausruestung | null>
  /** Alles auf die Basis zurücksetzen */
  setzeAusruestungZurueck(schuelerId: Id): Promise<Ausruestung>
  /** Hinweis kaufen. Gibt den neuen Kontostand zurück, oder null bei zu wenig Coins */
  kaufeHinweis(schuelerId: Id, preis: number): Promise<number | null>
  /** Gegenstand im Shop kaufen. null, wenn es ihn nicht gibt, er schon gekauft ist oder die Coins nicht reichen. «gratis»: ohne Coins (Ansicht Lehrperson) */
  kaufeGegenstand(schuelerId: Id, gegenstandId: string, gratis?: boolean): Promise<{ coins: number; besitz: string[] } | null>
  /** Runde abschliessen: Stern, Aufstieg und neuer Rang */
  beendeRunde(schuelerId: Id, fachId: Id, themaId: Id, richtig: number, gesamt: number, coins: number, hinweise: number, nachtraeglich: number, fehler?: RundenFehler[], testStufe?: Stufe): Promise<RundenErgebnis>
}

/** Beispieldaten; Runden eines echt angemeldeten Kindes werden zusätzlich in der Datenbank gespeichert */
export const api: Api = mitEchtemKind(dummyApi)

export type * from './types'
export { rasterFuer, zelle } from './formen'
export * from './garderobe'
export { RAENGE, NIVEAUS } from './types'
export { FLAMMEN_GROESSEN, ZIEL_AUFGABEN, ZIEL_TAGE, flammenStufe, geschaffteTage, wochentag, wochenText, wochenzielGeschafft, type FlammenStand } from './flamme'
export { TRUHEN_GRUND, TRUHEN_NAME, type Truhe, type TruhenArt, type TruhenInhalt } from './truhen'
export { BOOSTER_AUFGABEN, BOOSTER_NAME, boosterPlatz, type BoosterFaktor, type BoosterStand } from './booster'
export { QUEST_COINS, questText, type Quest, type QuestArt, type QuestTag } from './quests'
export { LEKTIONEN } from './lektionen'
export { hubHinweiseLaden, hubHinweisGesehen, hubPauseKinderLaden, type KlassenHinweis } from './hubHinweise'
export { hubFerienLaden, hubFerienEintragen, hubFerienLoeschen, ferienFehler, type Ferien } from './hubFerien'

export {
  hubPapierkorbLaden,
  hubWiederherstellen,
  hubEndgueltigLoeschen,
  hubAufgabenOrdnen,
  umsetzen,
  hubKlassenMitKurs,
  hubAufgabenStatistikLaden,
  themenAusRunden,
  haeufigeFehler,
  type PapierkorbEintrag,
  type AufgabenStatistik,
  type KindRunde,
} from './hubKursExtras'
export { aufgabenAusText, type EingefuegteAufgabe } from './hubEinfuegen'
export { kursAlsDatei, kursDateiLesen, kursImportieren, type KursDatei } from './hubKursDatei'
export * from './hubRaster'
export { hubFortschrittLaden, fortschrittGemerkt, fortschrittNachfuehren, fortschrittVorladen, type FortschrittDaten, type FortschrittKurs } from './hubFortschrittDaten'
export * from './hubAktivitaet'
export {
  protokollLaden,
  nachVorlagen,
  lernzielTitel,
  kontrollFrage,
  kontrollEintraege,
  richtigeAntwort,
  loesungStand,
  loesungAnsicht,
  nichtGeloest,
  ergebnisText,
  bildPfadAus,
  type ProtokollEintrag,
  type ProtokollArt,
  type Versuch,
  type VorlagenFehler,
} from './protokoll'
export { anwesenheit, hubPraesenzLaden, zeitraumGrenzen, hubZeitraumLaden, proSchueler, aufgabenZurRunde, type Anwesenheit, type Praesenz, type ZeitraumWahl, type ZeitraumEintrag } from './hubAnwesenheit'
export * from './hubSperre'
export * from './whiteboard'
export * from './aufgabenPruefen'
export * from './tafelGeometrie'
export * from './abo'

export { gruppenNamen, plaeneLaden, planSpeichern, planLoeschen, anzahlGruppen, neuEinteilen, gruppenAnpassen, gruppeWechseln, type Gruppenplan } from './hubGruppen'
export { mehrPunkte, PUNKTEFELD, type SpielMarke, type SpielPruefung } from './grundStufe1'
export { sprungStrahl, sprungZeilen, kartenText } from './grundStufe2'
export { etappenMax, etappenPaare, feldStuecke, restFelder, tafelZahlen } from './grundStufe3'
export { klammernPassen, mitKlammern, schrumpfZeilen, steinPasst } from './grundStufe4'
export type { WinkelSpiel } from './winkelSpiel'
export type { FlaechenSpiel } from './flaechenSpiel'
export type { TeilerSpiel } from './teilerSpiel'
export type { GleichungSpiel } from './gleichungSpiel'
export type { DezimalSpiel } from './dezimalSpiel'
export type { WurzelSpiel } from './wurzelSpiel'
export type { NegativSpiel } from './negativSpiel'
export { beweisSumme, KORB_NAME, gegenText, tabelleFeld, WIESE } from './rechteckSpiel'
export { schrittText, standTerm, trickStaende, trickWert } from './trick'
export { FALLFRAGE, FALLNAMEN, WORTARTEN, WORTFARBEN, umstellungen, wortBuchstabe, type SpracheSpiel } from './spracheSpiel'
export { bauLuecken, nachbarn, umTerm, wegFelder } from './umformSpiel'
export { alltagTerm, klecksStellen, korbTerm } from './alltagSpiel'
export { aktionText, kassenWerte, textStuecke } from './grundStufe5'
export { maschinenZiel, satzText, SYMBOLE } from './grundStufe6'
export { behauptung, immerText, lueckeText, RICHTUNGEN, summenText, summenWert, summenZahlen, URTEILE } from './grundStufe7'
export * from './grundSpiel'
export * from './tafelLive'
export * from './tafelAufgaben'

import { aufgabenPool as tafelPool } from './dummyAufgaben'
/** Aufgaben für das Whiteboard: genau die, welche die Schüler lösen */
export function tafelAuswahl() {
  return tafelPool.filter(a => a.frage.trim())
}
export * from './hubAusnahmen'
export * from './hubPassend'

export { quizSammlung, quizOrdnerAnlegen, quizVerschieben, quizKopieren, type QuizKarte, type QuizOrdner } from './quizSammlung'
export * from './hubZeiten'
export * from './chat'
export * from './hubStandard'
export * from './hubMaterial'
export * from './kursBereiche'
export * from './schlussprojekt'
export * from './pruefung'
export * from './hubPruefung'
