/*
  Aufgaben zum Ausprobieren (Mathe, Thema «Brüche», Stufe 1), erzeugt aus einer Vorlage.
  Neue Vorlagen kommen in vorlagen.ts und werden hier erst in die Liste aufgenommen, wenn die Lehrperson das Konzept freigegeben hat.
  Noch nicht freigegeben (Code ist da, aber nicht geladen): ungefaerbtenBruchteilAufgaben, bruchWortZuBildAufgaben.
*/
import { tausenderImText } from './zahlAnzeige'
import { mitDreiHinweisen } from './dritterHinweis'
import { grundStufe1, GRUND1_VORLAGEN } from './grundStufe1'
import { grundStufe2, GRUND2_VORLAGEN } from './grundStufe2'
import { grundStufe3, GRUND3_VORLAGEN } from './grundStufe3'
import { grundStufe4, GRUND4_VORLAGEN } from './grundStufe4'
import { grundStufe5, GRUND5_VORLAGEN } from './grundStufe5'
import { grundStufe6, GRUND6_VORLAGEN } from './grundStufe6'
import { grundStufe7, GRUND7_VORLAGEN } from './grundStufe7'
import { RECHTECK_VORLAGEN, rechteckSpiele, rechteckStufe } from './rechteckSpiel'
import { KOPF_NAMEN, KOPF_VORLAGEN, kopfrechnen } from './kopfrechnen'
import { UMFORM_VORLAGEN, umformSpiele, umformStufe } from './umformSpiel'
import { alltagSpiele, ALLTAG_VORLAGEN } from './alltagSpiel'
import type { Aufgabe } from './types'
import { lernzielVon } from './lernziele'
import { faelleAufgaben, FAELLE_NAMEN, FAELLE_VORLAGEN } from './faelle'
import { verbenAufgaben, VERBEN_NAMEN, VERBEN_VORLAGEN } from './verben'
import { satzgliederAufgaben, SATZGLIEDER_NAMEN, SATZGLIEDER_VORLAGEN } from './satzglieder'
import { kommaAufgaben, KOMMA_NAMEN, KOMMA_VORLAGEN } from './kommas'
import { saetzeAufgaben, SAETZE_NAMEN, SAETZE_VORLAGEN } from './saetze1'
import { nebensatzAufgaben, NEBENSATZ_NAMEN, NEBENSATZ_VORLAGEN } from './nebensaetze'
import { wortschatzAufgaben, WORTSCHATZ_NAMEN, WORTSCHATZ_VORLAGEN } from './wortschatz'
import { wortartenAufgaben, WORTARTEN_NAMEN, WORTARTEN_VORLAGEN } from './wortarten'
import { wurzelAufgaben, WURZEL_NAMEN, WURZEL_VORLAGEN } from './wurzelAufgaben'
import { gleichungAufgaben, GLEICHUNG_NAMEN, GLEICHUNG_VORLAGEN } from './gleichungAufgaben'
import { dezimalAufgaben, DEZIMAL_NAMEN, DEZIMAL_VORLAGEN } from './dezimalAufgaben'
import { teilerAufgaben, TEILER_NAMEN, TEILER_VORLAGEN } from './teilerAufgaben'
import { negativAufgaben, NEGATIV_NAMEN, NEGATIV_VORLAGEN } from './negativAufgaben'
import { flaechenAufgaben, FLAECHEN_NAMEN, FLAECHEN_VORLAGEN } from './flaechenAufgaben'
import { winkelAufgaben, WINKEL_NAMEN, WINKEL_VORLAGEN } from './winkelAufgaben'
import { mitUmwandelnMitmach, mitWahlMitmach, mitTeilenBruchMitmach, mitFlaecheMitmach, mitMalTeilenMitmach, mitRechnenMitmach, mitErweiternMitmach, bruchFaerbenAufgaben, bruchSprechenAufgaben, stimmtDasAufgaben, bruchVergleichenAufgaben, bruchVergleichenZaehlerAufgaben, bruchHaelfteAufgaben, zahlenstrahlAblesenAufgaben, zahlenstrahlSetzenAufgaben, bruchOrdnenAufgaben, bruchMengeAufgaben, bruchSchreibenAufgaben, bruchZuBildAufgaben, gefaerbtenBruchteilAufgaben, zaehlerNennerAufgaben, erweiternBildAufgaben, erweiternZahlenAufgaben, erweiternErgaenzenAufgaben, kuerzenBildAufgaben, kuerzenZahlenAufgaben, gleichwertigAufgaben, kuerzenMaximalAufgaben, kuerzenEingabeAufgaben, erweiternEingabeAufgaben, gleichenNennerAufgaben, gleichnennerigEingabeAufgaben, bruchVergleichenVerschiedenAufgaben, bruchOrdnenVerschiedenAufgaben, zahlenstrahlAndererNennerAufgaben, addierenBildAufgaben, addierenEingabeAufgaben, subtrahierenBildAufgaben, subtrahierenEingabeAufgaben, verschiedenRechnenAufgaben, ergebnisKuerzenAufgaben, malGanzeBildAufgaben, malGanzeEingabeAufgaben, teilenGanzeBildAufgaben, malBruchBildAufgaben, malBruchEingabeAufgaben, teilenBruchBildAufgaben, teilenBruchEingabeAufgaben, kehrbruchBildenAufgaben, teilenKehrbruchWahlAufgaben, rechenartErkennenAufgaben, gemischteInUnechteAufgaben, unechteInGemischteAufgaben, gemischteRechnenAufgaben, mehrereRechnungenAufgaben, textaufgabenAufgaben, bruchDezimalProzentAufgaben, gleichungenBruecheAufgaben, fehlerFindenAufgaben, mitMerkeBild, titelPolieren, figurDazuAufgaben, figurLegenAufgaben, figurZahlAufgaben, figurRueckwaertsAufgaben, regelWaehlenAufgaben, tabelleAusfuellenAufgaben, tabelleFehlerAufgaben, rechnungLueckeAufgaben, wachstumErkennenAufgaben, wachstumZuwachsAufgaben, zweiAngabenAufgaben, zahlenreiheAufgaben, miaFehlerAufgaben, folgenVergleichenAufgaben, schachtelAufgaben, termLesenAufgaben, satzTermAufgaben, einsetzenAufgaben, weitFigurAufgaben, termEntwickelnAufgaben, termRechnenAufgaben, graphWaehlenAufgaben, angabePasstNichtAufgaben, graphWeiterAufgaben, situationTermAufgaben, situationRechnenAufgaben, situationBedeutungAufgaben, angebotVergleichenAufgaben } from './vorlagen'
import { bruchDazuAufgaben } from './vorlagenBruchDazu'
import { termeGleicheStelleAufgaben, zusammenEingabeAufgaben } from './vorlagenTerme4'
import { streckeGanzeAufgaben, streckeFehltAufgaben, streckeWertAufgaben } from './vorlagenStrecke4'
import { reihenfolgeZuerstAufgaben, reihenfolgeBerechnenAufgaben, reihenfolgeFehlerAufgaben, reihenfolgeVergleichAufgaben } from './vorlagenReihenfolge5'
import { figurUmfangAufgaben, figurFlaecheAufgaben, figurRaumAufgaben, figurWertAufgaben } from './vorlagenFigur5'
import { formelLesenAufgaben, formelEinsetzenAufgaben, formelAlltagAufgaben, formelFehlerAufgaben } from './vorlagenFormel5'
import { folgenFibonacciAufgaben, folgenTreppeAufgaben, folgenUnterscheidenAufgaben, folgenPruefenAufgaben } from './vorlagenFolgen6'
import { beweisTeilbarAufgaben } from './vorlagenBeweis7'
import { wuerfelFolgeAufgaben, hochzahlEinsetzenAufgaben, hochzahlTermAufgaben, hochzahlVergleichAufgaben } from './vorlagenHochzahl7'
import { potenzAusschreibenAufgaben, potenzMalAufgaben, potenzPotenzAufgaben, potenzPruefenAufgaben } from './vorlagenPotenz7'
import { bruchNennerEinsetzenAufgaben, bruchNennerKuerzenAufgaben, bruchNennerVerbotenAufgaben } from './vorlagenBruchNenner7'
import { potenzErgaenzenAufgaben, potenzKuerzenAufgaben, potenzTeilenAufgaben } from './vorlagenPotenzTeilen7'
import { buchstabenZusammenAufgaben, buchstabenKlammerAufgaben, buchstabenEinsetzenAufgaben, buchstabenSituationAufgaben } from './vorlagenBuchstaben7'
import { bruchTermGleichnamigAufgaben, bruchTermKuerzenAufgaben, bruchTermEinsetzenAufgaben, bruchTermAlltagAufgaben } from './vorlagenBruchTerm7'
import { alleBegruenden } from './vorlagenBegruenden7'
import { doppeltFlaecheAufgaben, doppeltRaumAufgaben, kreisFlaecheAufgaben, kreisRestAufgaben, raumPrismaAufgaben, raumZylinderAufgaben } from './vorlagenRaum7'
import { umstellenAlltagAufgaben, umstellenRueckwaertsAufgaben } from './vorlagenUmstellenAlltag7'
import { umstellenProduktAufgaben, umstellenPlusMinusAufgaben, umstellenEinsetzenAufgaben, umstellenPruefenAufgaben } from './vorlagenUmstellen7'
import { flaecheZusammenAufgaben, flaecheLochAufgaben, flaecheFormenAufgaben, flaechePruefenAufgaben } from './vorlagenFlaeche6'
import { klammernAusmultAufgaben, klammernFelderAufgaben, klammernPruefenAufgaben } from './vorlagenKlammer6'
import { binomFlaecheAufgaben, binomAusmultAufgaben, binomPruefenAufgaben, binomRechnenAufgaben } from './vorlagenBinom6'
import { quadratWachstumAufgaben, quadratZuwachsAufgaben, quadratTermAufgaben, quadratFliesenAufgaben, quadratVergleichAufgaben, quadratZusatzAufgaben } from './vorlagenQuadrat6'
import { faktorGemeinsamAufgaben, faktorKlammerAufgaben, faktorPruefenAufgaben, faktorLueckeAufgaben } from './vorlagenFaktor6'
import { klammerMalAufgaben, klammerMinusAufgaben, klammerZusammenAufgaben } from './vorlagenKlammer5'

/** Grosse Zahlen in den Texten der Aufgaben bekommen überall ein Apostroph (1'440°). Eigene Aufgaben der Lehrperson bleiben, wie sie sind: Dort kann eine Jahreszahl stehen. Bei «Schaltjahr» sind alle grossen Zahlen Jahreszahlen. */
const mitTausendern = (l: Aufgabe[]): Aufgabe[] => l.map((a) => (a.vorlage === 'teiler2-schaltjahr' ? a : {
  ...a,
  frage: tausenderImText(a.frage),
  hinweise: a.hinweise.map(tausenderImText),
  antworten: a.antworten.map((x) => ({ ...x, text: tausenderImText(x.text), ...(x.feedback ? { feedback: tausenderImText(x.feedback) } : {}) })),
  ...(a.zahl?.weg ? { zahl: { ...a.zahl, weg: tausenderImText(a.zahl.weg) } } : {}),
}))

export const aufgabenPool: Aufgabe[] = mitTausendern(mitDreiHinweisen(titelPolieren([...GLEICHUNG_VORLAGEN.flatMap((v) => gleichungAufgaben(v)), ...WURZEL_VORLAGEN.flatMap((v) => wurzelAufgaben(v)), ...DEZIMAL_VORLAGEN.flatMap((v) => dezimalAufgaben(v)), ...TEILER_VORLAGEN.flatMap((v) => teilerAufgaben(v)), ...NEGATIV_VORLAGEN.flatMap((v) => negativAufgaben(v)), ...FLAECHEN_VORLAGEN.flatMap((v) => flaechenAufgaben(v)), ...GRUND1_VORLAGEN.flatMap(grundStufe1), ...GRUND2_VORLAGEN.flatMap(grundStufe2), ...GRUND3_VORLAGEN.flatMap(grundStufe3), ...GRUND4_VORLAGEN.flatMap(grundStufe4), ...GRUND5_VORLAGEN.flatMap(grundStufe5), ...GRUND6_VORLAGEN.flatMap(grundStufe6), ...GRUND7_VORLAGEN.flatMap(grundStufe7), ...KOPF_VORLAGEN.flatMap(kopfrechnen), ...gefaerbtenBruchteilAufgaben('m2', 1), ...bruchZuBildAufgaben('m2', 1), ...zaehlerNennerAufgaben('m2', 1), ...bruchSchreibenAufgaben('m2', 1), ...bruchFaerbenAufgaben('m2', 1), ...mitWahlMitmach(bruchSprechenAufgaben('m2', 1)), ...stimmtDasAufgaben('m2', 1), ...bruchVergleichenAufgaben('m2', 2), ...bruchVergleichenZaehlerAufgaben('m2', 2), ...mitWahlMitmach(bruchHaelfteAufgaben('m2', 2)), ...zahlenstrahlAblesenAufgaben('m2', 2), ...zahlenstrahlSetzenAufgaben('m2', 2), ...mitWahlMitmach(bruchOrdnenAufgaben('m2', 2)), ...bruchMengeAufgaben('m2', 2), ...mitErweiternMitmach(erweiternBildAufgaben('m2', 3), 'erweitern'), ...mitErweiternMitmach(erweiternZahlenAufgaben('m2', 3), 'erweitern'), ...mitErweiternMitmach(erweiternErgaenzenAufgaben('m2', 3), 'erweitern'), ...mitErweiternMitmach(kuerzenBildAufgaben('m2', 3), 'kuerzen'), ...mitErweiternMitmach(kuerzenZahlenAufgaben('m2', 3), 'kuerzen'), ...mitErweiternMitmach(gleichwertigAufgaben('m2', 3), 'erweitern'), ...mitErweiternMitmach(kuerzenMaximalAufgaben('m2', 3), 'kuerzen'), ...mitErweiternMitmach(kuerzenEingabeAufgaben('m2', 3), 'kuerzen'), ...mitErweiternMitmach(erweiternEingabeAufgaben('m2', 3), 'erweitern'), ...mitWahlMitmach(gleichenNennerAufgaben('m2', 4)), ...mitWahlMitmach(gleichnennerigEingabeAufgaben('m2', 4)), ...mitWahlMitmach(bruchVergleichenVerschiedenAufgaben('m2', 4)), ...mitWahlMitmach(bruchOrdnenVerschiedenAufgaben('m2', 4)), ...mitWahlMitmach(zahlenstrahlAndererNennerAufgaben('m2', 4)), ...mitRechnenMitmach(addierenBildAufgaben('m2', 5), 'plus'), ...mitRechnenMitmach(addierenEingabeAufgaben('m2', 5), 'plus'), ...mitRechnenMitmach(subtrahierenBildAufgaben('m2', 5), 'minus'), ...mitRechnenMitmach(subtrahierenEingabeAufgaben('m2', 5), 'minus'), ...mitWahlMitmach(verschiedenRechnenAufgaben('m2', 5)), ...mitWahlMitmach(ergebnisKuerzenAufgaben('m2', 5)), ...mitMalTeilenMitmach(malGanzeBildAufgaben('m2', 6), 'mal'), ...mitMalTeilenMitmach(malGanzeEingabeAufgaben('m2', 6), 'mal'), ...mitMalTeilenMitmach(teilenGanzeBildAufgaben('m2', 6), 'geteilt'), ...mitFlaecheMitmach(malBruchBildAufgaben('m2', 6)), ...mitFlaecheMitmach(malBruchEingabeAufgaben('m2', 6)), ...mitTeilenBruchMitmach(teilenBruchBildAufgaben('m2', 6)), ...mitTeilenBruchMitmach(teilenBruchEingabeAufgaben('m2', 6)), ...mitTeilenBruchMitmach(kehrbruchBildenAufgaben('m2', 6)), ...mitTeilenBruchMitmach(teilenKehrbruchWahlAufgaben('m2', 6)), ...mitWahlMitmach(mitMerkeBild(rechenartErkennenAufgaben('m2', 7))), ...mitUmwandelnMitmach(mitMerkeBild(gemischteInUnechteAufgaben('m2', 7)), 'unecht'), ...mitUmwandelnMitmach(mitMerkeBild(unechteInGemischteAufgaben('m2', 7)), 'gemischt'), ...mitWahlMitmach(mitMerkeBild(gemischteRechnenAufgaben('m2', 7))), ...mitWahlMitmach(mitMerkeBild(mehrereRechnungenAufgaben('m2', 7))), ...mitWahlMitmach(mitMerkeBild(textaufgabenAufgaben('m2', 7))), ...mitWahlMitmach(bruchDezimalProzentAufgaben('m2', 7)), ...mitWahlMitmach(gleichungenBruecheAufgaben('m2', 7)), ...mitWahlMitmach(fehlerFindenAufgaben('m2', 7)), ...bruchDazuAufgaben(), ...figurDazuAufgaben('m6', 1), ...figurLegenAufgaben('m6', 1), ...figurZahlAufgaben('m6', 1), ...figurRueckwaertsAufgaben('m6', 1), ...regelWaehlenAufgaben('m6', 1), ...tabelleAusfuellenAufgaben('m6', 1), ...tabelleFehlerAufgaben('m6', 1), ...rechnungLueckeAufgaben('m6', 1), ...wachstumErkennenAufgaben('m6', 1), ...wachstumZuwachsAufgaben('m6', 1), ...zweiAngabenAufgaben('m6', 1), ...zahlenreiheAufgaben('m6', 1), ...miaFehlerAufgaben('m6', 1), ...folgenVergleichenAufgaben('m6', 1), ...schachtelAufgaben('m6', 2), ...termLesenAufgaben('m6', 2), ...satzTermAufgaben('m6', 2), ...einsetzenAufgaben('m6', 2), ...weitFigurAufgaben('m6', 3), ...termEntwickelnAufgaben('m6', 3), ...termRechnenAufgaben('m6', 3), ...graphWaehlenAufgaben('m6', 3), ...angabePasstNichtAufgaben('m6', 3), ...graphWeiterAufgaben('m6', 3), ...ALLTAG_VORLAGEN.flatMap((v) => alltagSpiele(v, 'm6', 3)), ...situationTermAufgaben('m6', 3), ...situationRechnenAufgaben('m6', 3), ...situationBedeutungAufgaben('m6', 3), ...angebotVergleichenAufgaben('m6', 3), ...UMFORM_VORLAGEN.flatMap((v) => umformSpiele(v, 'm6', umformStufe(v))), ...RECHTECK_VORLAGEN.flatMap((v) => rechteckSpiele(v, 'm6', rechteckStufe(v))), ...termeGleicheStelleAufgaben('m6', 4), ...zusammenEingabeAufgaben('m6', 4), ...streckeGanzeAufgaben('m6', 4), ...streckeFehltAufgaben('m6', 4), ...streckeWertAufgaben('m6', 4), ...klammerMalAufgaben('m6', 5), ...klammerMinusAufgaben('m6', 5), ...klammerZusammenAufgaben('m6', 5), ...reihenfolgeZuerstAufgaben('m6', 5), ...reihenfolgeBerechnenAufgaben('m6', 5), ...reihenfolgeFehlerAufgaben('m6', 5), ...reihenfolgeVergleichAufgaben('m6', 5), ...figurUmfangAufgaben('m6', 5), ...figurFlaecheAufgaben('m6', 5), ...figurRaumAufgaben('m6', 5), ...figurWertAufgaben('m6', 5), ...formelLesenAufgaben('m6', 5), ...formelEinsetzenAufgaben('m6', 5), ...formelAlltagAufgaben('m6', 5), ...formelFehlerAufgaben('m6', 5), ...faktorGemeinsamAufgaben('m6', 6), ...faktorKlammerAufgaben('m6', 6), ...faktorPruefenAufgaben('m6', 6), ...faktorLueckeAufgaben('m6', 6), ...quadratWachstumAufgaben('m6', 6), ...quadratZuwachsAufgaben('m6', 6), ...quadratTermAufgaben('m6', 6), ...quadratFliesenAufgaben('m6', 6), ...quadratVergleichAufgaben('m6', 6), ...quadratZusatzAufgaben('m6', 6), ...binomFlaecheAufgaben('m6', 6), ...binomAusmultAufgaben('m6', 6), ...binomPruefenAufgaben('m6', 6), ...binomRechnenAufgaben('m6', 6), ...klammernFelderAufgaben('m6', 6), ...klammernAusmultAufgaben('m6', 6), ...klammernPruefenAufgaben('m6', 6), ...flaecheZusammenAufgaben('m6', 6), ...flaecheLochAufgaben('m6', 6), ...flaecheFormenAufgaben('m6', 6), ...flaechePruefenAufgaben('m6', 6), ...folgenFibonacciAufgaben('m6', 6), ...folgenTreppeAufgaben('m6', 6), ...folgenUnterscheidenAufgaben('m6', 6), ...folgenPruefenAufgaben('m6', 6), ...beweisTeilbarAufgaben('m6', 7), ...wuerfelFolgeAufgaben('m6', 7), ...hochzahlEinsetzenAufgaben('m6', 7), ...hochzahlTermAufgaben('m6', 7), ...hochzahlVergleichAufgaben('m6', 7), ...potenzAusschreibenAufgaben('m6', 7), ...potenzMalAufgaben('m6', 7), ...potenzPotenzAufgaben('m6', 7), ...potenzPruefenAufgaben('m6', 7), ...potenzKuerzenAufgaben('m6', 7), ...potenzTeilenAufgaben('m6', 7), ...potenzErgaenzenAufgaben('m6', 7), ...buchstabenZusammenAufgaben('m6', 7), ...buchstabenKlammerAufgaben('m6', 7), ...buchstabenEinsetzenAufgaben('m6', 7), ...buchstabenSituationAufgaben('m6', 7), ...umstellenProduktAufgaben('m6', 7), ...umstellenPlusMinusAufgaben('m6', 7), ...umstellenEinsetzenAufgaben('m6', 7), ...umstellenPruefenAufgaben('m6', 7), ...umstellenAlltagAufgaben('m6', 7), ...umstellenRueckwaertsAufgaben('m6', 7), ...kreisFlaecheAufgaben('m6', 6), ...kreisRestAufgaben('m6', 6), ...raumPrismaAufgaben('m6', 7), ...raumZylinderAufgaben('m6', 7), ...doppeltFlaecheAufgaben('m6', 7), ...doppeltRaumAufgaben('m6', 7), ...alleBegruenden('m6', 7), ...WORTARTEN_VORLAGEN.flatMap(wortartenAufgaben), ...FAELLE_VORLAGEN.flatMap(faelleAufgaben), ...VERBEN_VORLAGEN.flatMap(verbenAufgaben), ...WORTSCHATZ_VORLAGEN.flatMap((v) => wortschatzAufgaben(v)), ...SATZGLIEDER_VORLAGEN.flatMap((v) => satzgliederAufgaben(v)), ...NEBENSATZ_VORLAGEN.flatMap((v) => nebensatzAufgaben(v)), ...SAETZE_VORLAGEN.flatMap((v) => saetzeAufgaben(v)), ...KOMMA_VORLAGEN.flatMap((v) => kommaAufgaben(v)), ...WINKEL_VORLAGEN.flatMap((v) => winkelAufgaben(v)), ...bruchTermGleichnamigAufgaben('m6', 7), ...bruchTermKuerzenAufgaben('m6', 7), ...bruchTermEinsetzenAufgaben('m6', 7), ...bruchTermAlltagAufgaben('m6', 7), ...bruchNennerEinsetzenAufgaben('m6', 7), ...bruchNennerKuerzenAufgaben('m6', 7), ...bruchNennerVerbotenAufgaben('m6', 7)])))

/** Namen der Aufgabentypen (nur für die Testseite) */
export const vorlagenNamen: Record<string, string> = {
  'grund1-mauer': 'Zahlenmauer',
  'grund1-ziel': 'Triff das Ziel',
  'grund1-rechteck': 'Rechteck aufziehen',
  'grund1-gitter': 'Mal-Gitter',
  'grund2-sprung': 'Sprungweg',
  'grund2-gleich': 'Gleich viel, aber einfacher',
  'grund2-klecks': 'Tintenklecks',
  'grund2-ueberschlag': 'Überschlag',
  'grund3-feld': 'Feld zerschneiden',
  'grund3-ziffern': 'Ziffern legen',
  'grund3-rest': 'Was tun mit dem Rest?',
  'grund3-etappen': 'Teilen in Etappen',
  'grund4-schrumpfen': 'Rechnung schrumpfen',
  'grund4-fehler': 'Fehlerjagd im Heft',
  'grund4-klammern': 'Klammern setzen',
  'grund4-ziel': 'Ziel-Zahl',
  'grund5-detektiv': 'Detektiv',
  'grund5-plan': 'Plan legen',
  'grund5-kasse': 'Kassenzettel',
  'grund5-reise': 'Schulreise planen',
  'grund6-maschine': 'Rechenmaschine',
  'grund6-schloss': 'Zahlenschloss',
  'grund6-waage': 'Waage',
  'grund6-symbole': 'Symbolrätsel',
  'grund7-wenn': 'Was passiert, wenn\u00a0…?',
  'grund7-abkuerzung': 'Ohne langes Rechnen',
  'grund7-widerlege': 'Widerlege es!',
  'grund7-summen': 'Lange Summen',
  'grund-vereinfachen': 'Rechnung vereinfachen',
  'grund-produktvergleich': 'Produkte vergleichen',
  'grund-abschaetzen': 'Kann das stimmen?',
  'grund-gegenbeispiel': 'Gegenbeispiel finden',
  'grund-maschine-rueckwaerts': 'Rechenmaschine rückwärts',
  'grund-mittlere-luecke': 'Fülle die Lücke in der Mitte',
  'grund-rueckweg-fehler': 'Finde den Fehler im Rückweg',
  'grund-mehrere-wege': 'Finde mehrere Lösungen',
  'grund-passendes-produkt': 'Finde die passende Rechnung',
  'grund-fehlender-faktor': 'Fülle die Lücke',
  'grund-fasse-zusammen': 'Fasse zusammen',
  'grund-umformfehler': 'Korrigiere den Rechenweg',
  'grund-rechne-zuerst': 'Was rechnest du zuerst?',
  'grund-rechenluecke': 'Fülle die Rechenlücke',
  'grund-setze-klammern': 'Setze die Klammern',
  'grund-fehler-im-rechenweg': 'Finde den ersten Rechenfehler',
  'grund-mal-zerlegen': 'Zerlege fürs Malrechnen (Auswahl, Zahlenstrahl und Eingabe)',
  'grund-teilen-zerlegen': 'Zerlege fürs Teilen (Auswahl, Zahlenstrahl und Eingabe)',
  'grund-hilfsrechnung': 'Rechne mit einer runden Zahl (Auswahl, Zahlenstrahl und Eingabe)',
  'grund-denkfehler': 'Finde den Rechenfehler (Auswahl und Lücken)',
  'grund-frage': 'Welche Frage passt zur Rechnung? (Auswahl und Eingabe)',
  'grund-geschichte': 'Welche Rechnung passt zur Geschichte? (Auswahl und Eingabe)',
  'grund-rechnung': 'Welches Bild passt zur Rechnung? (Auswahl und Eingabe)',
  'grund-bild': 'Welche Rechnung passt zum Bild? (Auswahl und Eingabe)',
  'bruchteil-gefaerbt': 'Gefärbten Bruchteil benennen (Auswahl)',
  'bruch-zu-bild': 'Welches Bild zeigt den Bruch? (Auswahl mit Bildern)',
  'zaehler-nenner': 'Zähler und Nenner (Auswahl und Eingabe)',
  'bruch-schreiben': 'Bruch schreiben (Eingabe)',
  'bruch-faerben': 'Bruch färben (Teile anklicken)',
  'bruch-vergleichen': 'Grösser oder kleiner? Gleicher Nenner (Auswahl und Eingabe)',
  'bruch-vergleichen-zaehler': 'Grösser oder kleiner? Gleicher Zähler (Auswahl und Eingabe)',
  'bruch-haelfte': 'Kleiner oder grösser als die Hälfte? (Auswahl)',
  'zahlenstrahl-ablesen': 'Zahlenstrahl ablesen (Auswahl)',
  'bruch-menge': 'Bruch einer Menge (Eingabe)',
  'bruch-ordnen': 'Brüche ordnen (Antippen)',
  'zahlenstrahl-setzen': 'Zahlenstrahl: Bruch setzen (Antippen und Auswahl)',
  'stimmt-das': 'Stimmt das? (Theorie, Stimmt / Stimmt nicht)',
  'erweitern-bild': 'Erweitern mit Bild (Auswahl)',
  'erweitern-zahlen': 'Erweitern ohne Bild (Auswahl)',
  'erweitern-ergaenzen': 'Zähler oder Nenner ergänzen (Auswahl)',
  'kuerzen-bild': 'Kürzen mit Bild (Auswahl)',
  'kuerzen-zahlen': 'Kürzen ohne Bild (Auswahl)',
  'gleichwertig': 'Gleichwertig oder nicht? (Auswahl und Eingabe)',
  'kuerzen-maximal': 'So weit wie möglich kürzen (Auswahl)',
  'kuerzen-eingabe': 'Selbst kürzen (Eingabe)',
  'erweitern-eingabe': 'Selbst erweitern (Eingabe)',
  'gleichen-nenner': 'Gleichen Nenner finden (Auswahl)',
  'gleichnennerig-eingabe': 'Selbst gleichnennerig machen (Eingabe)',
  'bruch-vergleichen-verschieden': 'Grösser oder kleiner? Verschiedene Nenner (Auswahl und Eingabe)',
  'bruch-ordnen-verschieden': 'Brüche mit verschiedenen Nennern ordnen (Antippen)',
  'zahlenstrahl-anderer-nenner': 'Zahlenstrahl: Bruch mit anderem Nenner setzen (Antippen)',
  'addieren-bild': 'Addieren mit Bild (Auswahl)',
  'addieren-eingabe': 'Selbst addieren (Eingabe)',
  'subtrahieren-bild': 'Subtrahieren mit Bild (Auswahl)',
  'subtrahieren-eingabe': 'Selbst subtrahieren (Eingabe)',
  'textaufgabe': 'Textaufgaben mit zwei Schritten (Eingabe)',
  'bruch-dezimal-prozent': 'Bruch, Dezimalzahl und Prozent (Auswahl und Eingabe)',
  'mehrere-rechnungen': 'Mehrere Rechnungen in einer Aufgabe (Eingabe)',
  'gleichung-brueche': 'Gleichungen mit Brüchen (Eingabe)',
  'fehler-finden': 'Fehler finden (Auswahl und Eingabe)',
  'gemischte-rechnen': 'Mit gemischten Zahlen rechnen (Eingabe)',
  'unechte-gemischte': 'Unechter Bruch in gemischte Zahl (Auswahl)',
  'gemischte-unechte': 'Gemischte Zahl in unechten Bruch (Eingabe)',
  'rechenart-erkennen': 'Rechenart erkennen (Auswahl)',
  'kehrbruch-bilden': 'Kehrbruch bilden',
  'teilen-kehrbruch-wahl': 'Geteilt = mal Kehrbruch (Auswahl und Eingabe)',
  'teilen-bruch-eingabe': 'Bruch durch Bruch (Eingabe)',
  'teilen-bruch-bild': 'Bruch durch Bruch (mit Bild)',
  'mal-bruch-eingabe': 'Bruch mal Bruch (Eingabe)',
  'mal-bruch-bild': 'Bruch mal Bruch (mit Bild)',
  'teilen-ganze-bild': 'Bruch geteilt durch ganze Zahl (mit Bild)',
  'mal-ganze-eingabe': 'Bruch mal ganze Zahl (Eingabe)',
  'mal-ganze-bild': 'Bruch mal ganze Zahl (mit Bild)',
  'ergebnis-kuerzen': 'Ergebnis kürzen oder über 1 (Auswahl und Eingabe)',
  'verschieden-rechnen': 'Erst gleichnennerig, dann rechnen (Eingabe)',
  'figur-dazu': 'Wie viele kommen dazu? (Eingabe)',
  'figur-legen': 'Figur legen (Hölzchen legen)',
  'figur-zahl': 'Wie viele Hölzchen? (Eingabe)',
  'figur-rueckwaerts': 'Welche Figur? Rückwärts (Eingabe)',
  'regel-waehlen': 'Regel auswählen (Auswahl)',
  'tabelle-ausfuellen': 'Tabelle ausfüllen (Eingabe)',
  'tabelle-fehler': 'Fehler in der Tabelle finden',
  'rechnung-luecke': 'Rechnung mit Lücke (Eingabe)',
  'zwei-angaben': 'Zwei Angaben (Eingabe)',
  'zahlenreihe': 'Zahlenreihe mit Lücke (Eingabe)',
  'schachtel': 'Schachtel mit n Stiften (Eingabe)',
  'term-lesen': 'Term lesen (Auswahl)',
  'satz-term': 'Satz zu Term (Auswahl)',
  'einsetzen': 'Zahl einsetzen (Eingabe)',
  'weit-figur': 'Weit entfernte Figur (Eingabe, Auswahl)',
  'term-entwickeln': 'Term entwickeln (Eingabe, Auswahl)',
  'term-rechnen': 'Mit dem Term rechnen (Eingabe, Auswahl)',
  'graph-waehlen': 'Welcher Graph passt? (Auswahl mit Bildern)',
  'graph-weiter': 'Graph weiterdenken (Eingabe)',
  'beet-abstecken': 'Beet abstecken (Ziehen)',
  'beet-paare': 'Terme zu Beeten legen (Ziehen)',
  'beet-term': 'Fläche als Term schreiben (Eingabe)',
  'beet-schnitt': 'Beet mit der Schnur teilen (Ziehen, Eingabe)',
  'beet-tabelle': 'Beet-Tabelle ergänzen (Eingabe)',
  'beet-finden': 'Rechtecke finden (Eingabe)',
  'beweis-gegen': 'Gegenbeispiel finden (Eingabe)',
  'trick-terme': 'Terme zum Zahlentrick (Eingabe)',
  'trick-bauen': 'Zahlentrick bauen (Ziehen)',
  'trick-lesen': 'Gedanken lesen (Eingabe)',
  'beweis-koerbe': 'Gerade oder ungerade (Körbe)',
  'beweis-zeilen': 'Beweis Zeile für Zeile (Eingabe)',
  'umform-luecke': 'Lücke füllen (Ziehen)',
  'umform-rechteck': 'Rechteck bauen (Ziehen)',
  'umform-koerbe': 'Immer, manchmal, nie (Körbe)',
  'umform-domino': 'Term-Domino (Ziehen)',
  'umform-tarnen': 'Term tarnen (Eingabe)',
  'umform-weg': 'Weg durchs Feld (Wischen)',
  'umform-quadrat': 'Zauberquadrat (Eingabe)',
  'umform-bauen': 'Klammer bauen (Ziehen)',
  'umform-kleckse': 'Verkleckste Klammer (Eingabe)',
  'umform-heft': 'Heft korrigieren (Antippen, Eingabe)',
  'alltag-schild': 'Schilderwerkstatt (Term)',
  'alltag-detektiv': 'Zettel-Detektiv (Antippen, Eingabe)',
  'alltag-gruppen': 'Drei gehören zusammen (Zuordnen)',
  'alltag-koerbe': 'Einmal oder jedes Mal? (Körbe)',
  'alltag-anhaenger': 'Schilder am Term (Zuordnen, Term)',
  'alltag-erfinden': 'Erfinde ein Angebot (Eingabe)',
  'alltag-klecks': 'Verkleckster Zettel (Eingabe, Term)',
  'alltag-budget': 'Einkaufen mit Budget (Korb, Eingabe)',
  'alltag-strahl': 'Färbe den Strahl (Färben)',
  'situation-term': 'Welcher Term passt zur Situation? (Auswahl, Term)',
  'situation-rechnen': 'Rechne mit der Situation (Eingabe)',
  'situation-bedeutung': 'Was bedeutet die Zahl im Term? (Auswahl)',
  'angebot-vergleichen': 'Welches Angebot ist günstiger? (Auswahl, Eingabe)',
  'terme-gleich': 'Gleich oder nicht gleich? (Auswahl)',
  'terme-gegenbeispiel': 'Bei welchem n sind beide gleich? (Auswahl)',
  'terme-behauptung': 'Was darf man sagen? (Auswahl)',
  'terme-gleiche-stelle': 'Für welches n sind beide gleich? (Eingabe)',
  'zusammen-welche': 'Welche Bausteine gehören zusammen? (Auswahl)',
  'zusammen-fassen': 'Fasse zusammen (Auswahl)',
  'zusammen-eingabe': 'Schreibe den zusammengefassten Term (Eingabe)',
  'zusammen-fehler': 'Was ist beim Zusammenfassen passiert? (Auswahl)',
  'strecke-ganze': 'Wie lang ist die ganze Strecke? (Auswahl, Eingabe)',
  'strecke-fehlt': 'Wie lang ist das fehlende Stück? (Auswahl, Eingabe)',
  'strecke-wert': 'Wie lang in Zentimetern? (Eingabe)',
  'strecke-fehler': 'Was stimmt hier? (Auswahl, Eingabe)',
  'klammer-mal': 'Klammer ausmultiplizieren (Auswahl, Eingabe)',
  'klammer-minus': 'Plus und Minus vor der Klammer (Auswahl, Eingabe)',
  'klammer-zusammen': 'Auflösen und zusammenfassen (Auswahl, Eingabe)',
  'klammer-fehler': 'Was stimmt hier? (Auswahl, Eingabe)',
  'rechteck-flaeche': 'Fläche eines geteilten Rechtecks (Bild, Auswahl, Eingabe)',
  'rechteck-summe': 'Fläche als Summe schreiben (Bild, Auswahl, Eingabe)',
  'rechteck-rechnung': 'Welche Rechnung passt zum Rechteck? (Bild, Auswahl, Eingabe)',
  'rechteck-fehler': 'Was stimmt hier? (Bild, Auswahl, Eingabe)',
  'reihenfolge-zuerst': 'Was rechnest du zuerst? (Auswahl, Eingabe)',
  'reihenfolge-berechnen': 'Term berechnen (Eingabe)',
  'reihenfolge-fehler': 'Was wurde falsch gerechnet? (Auswahl, Eingabe)',
  'reihenfolge-vergleich': 'Zwei Terme vergleichen (Auswahl, Eingabe)',
  'figur-umfang': 'Umfang einer Figur (Bild, Auswahl, Eingabe)',
  'figur-flaeche': 'Fläche aus Teilen (Bild, Auswahl, Eingabe)',
  'figur-raum': 'Rauminhalt (Bild, Auswahl, Eingabe)',
  'figur-wert': 'Term und Zahl (Auswahl, Eingabe)',
  'formel-lesen': 'Was bedeuten die Buchstaben? (Bild, Auswahl, Eingabe)',
  'formel-einsetzen': 'Zahlen in eine Formel einsetzen (Auswahl, Eingabe)',
  'formel-alltag': 'Formeln im Alltag (Auswahl, Eingabe)',
  'formel-fehler': 'Was wurde falsch eingesetzt? (Auswahl, Eingabe)',
  'faktor-gemeinsam': 'Was haben beide Teile gemeinsam? (Bild, Auswahl, Eingabe)',
  'faktor-klammer': 'Term als Produkt schreiben (Bild, Auswahl, Eingabe)',
  'faktor-pruefen': 'Stimmt das? (Auswahl, Eingabe)',
  'faktor-luecke': 'Was fehlt in der Klammer? (Auswahl, Eingabe)',
  'quadrat-wachstum': 'Wächst es gleichmässig? (Bild, Auswahl, Eingabe)',
  'quadrat-zuwachs': 'Wie viel kommt dazu? (Bild, Eingabe)',
  'quadrat-term': 'Term aufstellen (Auswahl, Eingabe, Term)',
  'quadrat-vergleich': 'Zwei Folgen vergleichen (Bild, Auswahl, Eingabe)',
  'quadrat-zusatz': 'Quadrat und Zusatzreihen (Bild, Auswahl, Eingabe, Term)',
  'folgen-fibonacci': 'Fibonacci-Folge (Bild, Auswahl, Eingabe)',
  'folgen-treppe': 'Quadrate und Treppen aus Kästchen (Bild, Auswahl, Eingabe)',
  'folgen-unterscheiden': 'Welche Folge ist das? (Auswahl, Eingabe)',
  'folgen-pruefen': 'Stimmt das? (Auswahl, Eingabe)',
  'beweis-uebersetzen': 'Zahlenrätsel als Term (Bild, Auswahl, Term)',
  'beweis-ergebnis': 'Was kommt immer heraus? (Auswahl, Eingabe)',
  'beweis-teilbar': 'Teilbarkeit begründen (Auswahl, Term)',
  'beweis-pruefen': 'Stimmt das immer? (Auswahl, Eingabe)',
  'wuerfel-folge': 'Würfel und Kleinwürfel (Bild, Auswahl, Eingabe, Term)',
  'hochzahl-einsetzen': 'Hochzahlen einsetzen (Auswahl, Eingabe)',
  'hochzahl-term': 'Welcher Term gehört zur Folge? (Auswahl, Term)',
  'hochzahl-vergleich': 'Wächst schneller? (Auswahl, Eingabe)',
  'potenz-ausschreiben': 'Potenz ausschreiben (Auswahl, Eingabe)',
  'potenz-mal': 'Gleiche Basis malnehmen (Auswahl, Term)',
  'potenz-potenz': 'Potenz einer Potenz (Auswahl, Term)',
  'potenz-pruefen': 'Stimmt das? (Auswahl, Eingabe)',
  'potenz-kuerzen': 'Potenzen teilen: ausschreiben und kürzen (Bild, Eingabe)',
  'potenz-teilen': 'Potenzen teilen: als eine Potenz (Auswahl, Term)',
  'potenz-ergaenzen': 'Potenzen teilen: prüfen und ergänzen (Auswahl, Eingabe, Term)',
  'mehr-buchstaben-zusammen': 'Gleiche Buchstaben zusammenfassen (Auswahl, Term)',
  'mehr-buchstaben-klammer': 'Klammern auflösen (Auswahl, Term)',
  'mehr-buchstaben-einsetzen': 'Zahlen einsetzen (Auswahl, Eingabe)',
  'mehr-buchstaben-situation': 'Alltag mit zwei Grössen (Auswahl, Term, Eingabe)',
  'bruch-term-gleichnamig': 'Brüche gleichnamig machen (Auswahl, Bruch)',
  'bruch-term-kuerzen': 'Brüche mit Buchstaben kürzen (Auswahl, Bruch)',
  'bruch-term-einsetzen': 'Zahlen in Brüche einsetzen (Eingabe)',
  'bruch-term-alltag': 'Brüche im Alltag (Auswahl, Bruch)',
  'bruch-nenner-einsetzen': 'Buchstabe im Nenner: Zahl einsetzen (Eingabe)',
  'bruch-nenner-kuerzen': 'Buchstabe im Nenner: kürzen (Auswahl, Bruch)',
  'bruch-nenner-verboten': 'Buchstabe im Nenner: verbotene Zahl (Auswahl, Eingabe)',
  'umstellen-produkt': 'Produkt umstellen (Auswahl, Formel)',
  'umstellen-plusminus': 'Mit Plus und Minus umstellen (Auswahl, Formel)',
  'umstellen-einsetzen': 'Mit Zahlen einsetzen (Eingabe)',
  'umstellen-pruefen': 'Stimmt das? (Auswahl, Eingabe)',
  'umstellen-alltag': 'Umstellen im Alltag (Auswahl, Eingabe)',
  'umstellen-rueckwaerts': 'Rückwärts rechnen (Auswahl, Eingabe)',
  'kreis-flaeche': 'Kreis und Halbkreis (Auswahl, Term)',
  'kreis-rest': 'Kreis abziehen (Auswahl, Term)',
  'raum-prisma': 'Prisma (Auswahl, Term)',
  'raum-zylinder': 'Zylinder (Auswahl, Term, Eingabe)',
  'doppelt-flaeche': 'Fläche mit längeren Seiten (Auswahl, Term, Eingabe)',
  'doppelt-raum': 'Rauminhalt mit längeren Kanten (Auswahl, Term, Eingabe)',
  'begruenden-paare': 'Gerade und ungerade als Term (Auswahl, Term, Eingabe)',
  'begruenden-nachbar': 'Zahlen, die aufeinander folgen (Auswahl, Term)',
  'begruenden-gerade': 'Immer gerade oder ungerade? (Auswahl, Term)',
  'begruenden-summe': 'Summe als Term (Eingabe, Term)',
  'begruenden-ziffern': 'Zahl aus Ziffern (Auswahl, Term)',
  'begruenden-tausch': 'Ziffern tauschen (Eingabe, Term)',
  'begruenden-rand': 'Quadrat mit Rand (Auswahl, Term)',
  'begruenden-quadrat': 'Quadratzahlen vergleichen (Eingabe)',
  'flaeche-zusammen': 'Zusammengesetzte Figur (Bild, Auswahl, Term)',
  'flaeche-loch': 'Rechteck mit Loch (Bild, Auswahl, Term)',
  'flaeche-formen': 'Dreieck, Parallelogramm, Trapez (Bild, Auswahl, Term)',
  'flaeche-pruefen': 'Stimmt der Term? (Auswahl, Eingabe)',
  'binom-flaeche': 'Quadrat aus Teilen (Bild, Auswahl, Eingabe)',
  'binom-ausmult': 'Ausmultiplizieren (Auswahl, Term)',
  'binom-pruefen': 'Stimmt das? (Auswahl, Eingabe)',
  'binom-rechnen': 'Geschickt rechnen (Auswahl, Eingabe)',
  'klammern-felder': 'Klammer mal Klammer: vier Felder (Bild, Auswahl, Term)',
  'klammern-ausmult': 'Klammer mal Klammer: ausmultiplizieren (Bild, Auswahl, Term)',
  'klammern-pruefen': 'Klammer mal Klammer: Stimmt das? (Auswahl, Eingabe)',
  'quadrat-fliesen': 'Plättchen, Fliesen und Rand (Bild, Auswahl, Eingabe)',
  'angabe-passt-nicht': 'Welche Angabe passt nicht? (Auswahl mit Bildern)',
  'mia-fehler': 'Mias Fehler (Eingabe)',
  'folgen-vergleichen': 'Zwei Folgen vergleichen (Eingabe)',
  'wachstum-erkennen': 'Gleichmässig oder schneller? (Auswahl)',
  'wachstum-zuwachs': 'Wie viel kommt dazu? (Eingabe)',
  'bruch-sprechen': 'Brüche sagen und schreiben (Theorie, Auswahl und Eingabe)',
  ...WINKEL_NAMEN,
  ...FLAECHEN_NAMEN,
  ...NEGATIV_NAMEN,
  ...TEILER_NAMEN,
  ...WURZEL_NAMEN,
  ...GLEICHUNG_NAMEN,
  ...DEZIMAL_NAMEN,
  ...KOPF_NAMEN,
  ...WORTARTEN_NAMEN,
  ...FAELLE_NAMEN,
  ...VERBEN_NAMEN,
  ...WORTSCHATZ_NAMEN,
  ...SATZGLIEDER_NAMEN,
  ...NEBENSATZ_NAMEN,
  ...SAETZE_NAMEN,
  ...KOMMA_NAMEN,
}

/* Jede Aufgabe gehört zu einem Lernziel (src/api/lernziele.ts). Fehlt eines, kommt beim Entwickeln eine Warnung. */
if (import.meta.env.DEV) {
  const ohne = [...new Set(aufgabenPool.filter((a) => !lernzielVon(a.vorlage)).map((a) => a.vorlage ?? a.themaId))]
  if (ohne.length > 0) console.warn(`Aufgabentypen ohne Lernziel: ${ohne.join(', ')}. Bitte in src/api/lernziele.ts eintragen.`)
}
