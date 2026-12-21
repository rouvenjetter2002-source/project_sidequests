/*
  Aufgaben zum Ausprobieren (Mathe, Thema «Brüche», Stufe 1), erzeugt aus einer Vorlage.
  Neue Vorlagen kommen in vorlagen.ts und werden hier erst in die Liste aufgenommen, wenn die Lehrperson das Konzept freigegeben hat.
  Noch nicht freigegeben (Code ist da, aber nicht geladen): ungefaerbtenBruchteilAufgaben, bruchWortZuBildAufgaben.
*/
import { grundDenkfehler, grundHilfsrechnung } from './grundAusgleich'
import { grundStufe1, GRUND1_VORLAGEN } from './grundStufe1'
import { grundMalZerlegen, grundTeilenZerlegen } from './grundZerlegung'
import { grundFehlerImRechenweg, grundRechenluecke, grundRechneZuerst, grundSetzeKlammern } from './grundReihenfolge'
import { grundUmformen } from './grundUmformen'
import { grundRueckwaerts } from './grundRueckwaerts'
import { grundStrategien, grundStrategieVorlagen } from './grundStrategien'
import { grundFragen } from './grundFragen'
import { grundGeschichten } from './grundGeschichten'
import { grundBildAufgaben, rechnungZuBildAufgaben } from './grundoperationen'
import type { Aufgabe } from './types'
import { lernzielVon } from './lernziele'
import { winkelAufgaben, WINKEL_VORLAGEN_NAMEN } from './vorlagenWinkel' // TEST Winkel: zum Löschen diese Zeile und «...winkelAufgaben('m9')» entfernen
import { mitUmwandelnMitmach, mitWahlMitmach, mitTeilenBruchMitmach, mitFlaecheMitmach, mitMalTeilenMitmach, mitRechnenMitmach, mitErweiternMitmach, bruchFaerbenAufgaben, bruchSprechenAufgaben, stimmtDasAufgaben, bruchVergleichenAufgaben, bruchVergleichenZaehlerAufgaben, bruchHaelfteAufgaben, zahlenstrahlAblesenAufgaben, zahlenstrahlSetzenAufgaben, bruchOrdnenAufgaben, bruchMengeAufgaben, bruchSchreibenAufgaben, bruchZuBildAufgaben, gefaerbtenBruchteilAufgaben, zaehlerNennerAufgaben, erweiternBildAufgaben, erweiternZahlenAufgaben, erweiternErgaenzenAufgaben, kuerzenBildAufgaben, kuerzenZahlenAufgaben, gleichwertigAufgaben, kuerzenMaximalAufgaben, kuerzenEingabeAufgaben, erweiternEingabeAufgaben, gleichenNennerAufgaben, gleichnennerigEingabeAufgaben, bruchVergleichenVerschiedenAufgaben, bruchOrdnenVerschiedenAufgaben, zahlenstrahlAndererNennerAufgaben, addierenBildAufgaben, addierenEingabeAufgaben, subtrahierenBildAufgaben, subtrahierenEingabeAufgaben, verschiedenRechnenAufgaben, ergebnisKuerzenAufgaben, malGanzeBildAufgaben, malGanzeEingabeAufgaben, teilenGanzeBildAufgaben, malBruchBildAufgaben, malBruchEingabeAufgaben, teilenBruchBildAufgaben, teilenBruchEingabeAufgaben, kehrbruchBildenAufgaben, teilenKehrbruchWahlAufgaben, rechenartErkennenAufgaben, gemischteInUnechteAufgaben, unechteInGemischteAufgaben, gemischteRechnenAufgaben, mehrereRechnungenAufgaben, textaufgabenAufgaben, bruchDezimalProzentAufgaben, gleichungenBruecheAufgaben, fehlerFindenAufgaben, mitMerkeBild, titelPolieren, figurDazuAufgaben, figurLegenAufgaben, figurZahlAufgaben, figurRueckwaertsAufgaben, regelWaehlenAufgaben, tabelleAusfuellenAufgaben, tabelleFehlerAufgaben, rechnungLueckeAufgaben, wachstumErkennenAufgaben, wachstumZuwachsAufgaben, zweiAngabenAufgaben, zahlenreiheAufgaben, miaFehlerAufgaben, folgenVergleichenAufgaben, schachtelAufgaben, termLesenAufgaben, satzTermAufgaben, einsetzenAufgaben, weitFigurAufgaben, termEntwickelnAufgaben, termRechnenAufgaben, graphWaehlenAufgaben, angabePasstNichtAufgaben, graphWeiterAufgaben, situationTermAufgaben, situationRechnenAufgaben, situationBedeutungAufgaben, angebotVergleichenAufgaben } from './vorlagen'
import { termeGleichAufgaben, termeGegenbeispielAufgaben, termeBehauptungAufgaben, termeGleicheStelleAufgaben, zusammenWelcheAufgaben, zusammenFassenAufgaben, zusammenEingabeAufgaben, zusammenFehlerAufgaben } from './vorlagenTerme4'
import { streckeGanzeAufgaben, streckeFehltAufgaben, streckeWertAufgaben, streckeFehlerAufgaben } from './vorlagenStrecke4'
import { rechteckFlaecheAufgaben, rechteckSummeAufgaben, rechteckRechnungAufgaben, rechteckFehlerAufgaben } from './vorlagenRechteck5'
import { reihenfolgeZuerstAufgaben, reihenfolgeBerechnenAufgaben, reihenfolgeFehlerAufgaben, reihenfolgeVergleichAufgaben } from './vorlagenReihenfolge5'
import { figurUmfangAufgaben, figurFlaecheAufgaben, figurRaumAufgaben, figurWertAufgaben } from './vorlagenFigur5'
import { formelLesenAufgaben, formelEinsetzenAufgaben, formelAlltagAufgaben, formelFehlerAufgaben } from './vorlagenFormel5'
import { folgenFibonacciAufgaben, folgenTreppeAufgaben, folgenUnterscheidenAufgaben, folgenPruefenAufgaben } from './vorlagenFolgen6'
import { beweisUebersetzenAufgaben, beweisErgebnisAufgaben, beweisTeilbarAufgaben, beweisPruefenAufgaben } from './vorlagenBeweis7'
import { wuerfelFolgeAufgaben, hochzahlEinsetzenAufgaben, hochzahlTermAufgaben, hochzahlVergleichAufgaben } from './vorlagenHochzahl7'
import { potenzAusschreibenAufgaben, potenzMalAufgaben, potenzPotenzAufgaben, potenzPruefenAufgaben } from './vorlagenPotenz7'
import { buchstabenZusammenAufgaben, buchstabenKlammerAufgaben, buchstabenEinsetzenAufgaben, buchstabenSituationAufgaben } from './vorlagenBuchstaben7'
import { bruchTermGleichnamigAufgaben, bruchTermKuerzenAufgaben, bruchTermEinsetzenAufgaben, bruchTermAlltagAufgaben } from './vorlagenBruchTerm7'
import { umstellenProduktAufgaben, umstellenPlusMinusAufgaben, umstellenEinsetzenAufgaben, umstellenPruefenAufgaben } from './vorlagenUmstellen7'
import { flaecheZusammenAufgaben, flaecheLochAufgaben, flaecheFormenAufgaben, flaechePruefenAufgaben } from './vorlagenFlaeche6'
import { binomFlaecheAufgaben, binomAusmultAufgaben, binomPruefenAufgaben, binomRechnenAufgaben } from './vorlagenBinom6'
import { quadratWachstumAufgaben, quadratZuwachsAufgaben, quadratTermAufgaben, quadratFliesenAufgaben, quadratVergleichAufgaben, quadratZusatzAufgaben } from './vorlagenQuadrat6'
import { faktorGemeinsamAufgaben, faktorKlammerAufgaben, faktorPruefenAufgaben, faktorLueckeAufgaben } from './vorlagenFaktor6'
import { klammerMalAufgaben, klammerMinusAufgaben, klammerZusammenAufgaben, klammerFehlerAufgaben } from './vorlagenKlammer5'

export const aufgabenPool: Aufgabe[] = titelPolieren([...GRUND1_VORLAGEN.flatMap(grundStufe1), ...grundBildAufgaben(), ...rechnungZuBildAufgaben(), ...grundGeschichten(), ...grundFragen(), ...grundHilfsrechnung(), ...grundDenkfehler(), ...grundMalZerlegen(), ...grundTeilenZerlegen(), ...grundRechneZuerst(), ...grundRechenluecke(), ...grundSetzeKlammern(), ...grundFehlerImRechenweg(), ...grundUmformen('grund-passendes-produkt'), ...grundUmformen('grund-fehlender-faktor'), ...grundUmformen('grund-fasse-zusammen'), ...grundUmformen('grund-umformfehler'), ...grundRueckwaerts('grund-maschine-rueckwaerts'), ...grundRueckwaerts('grund-mittlere-luecke'), ...grundRueckwaerts('grund-rueckweg-fehler'), ...grundRueckwaerts('grund-mehrere-wege'), ...grundStrategieVorlagen.flatMap(grundStrategien), ...gefaerbtenBruchteilAufgaben('m2', 1), ...bruchZuBildAufgaben('m2', 1), ...zaehlerNennerAufgaben('m2', 1), ...bruchSchreibenAufgaben('m2', 1), ...bruchFaerbenAufgaben('m2', 1), ...mitWahlMitmach(bruchSprechenAufgaben('m2', 1)), ...stimmtDasAufgaben('m2', 1), ...bruchVergleichenAufgaben('m2', 2), ...bruchVergleichenZaehlerAufgaben('m2', 2), ...mitWahlMitmach(bruchHaelfteAufgaben('m2', 2)), ...zahlenstrahlAblesenAufgaben('m2', 2), ...zahlenstrahlSetzenAufgaben('m2', 2), ...mitWahlMitmach(bruchOrdnenAufgaben('m2', 2)), ...bruchMengeAufgaben('m2', 2), ...mitErweiternMitmach(erweiternBildAufgaben('m2', 3), 'erweitern'), ...mitErweiternMitmach(erweiternZahlenAufgaben('m2', 3), 'erweitern'), ...mitErweiternMitmach(erweiternErgaenzenAufgaben('m2', 3), 'erweitern'), ...mitErweiternMitmach(kuerzenBildAufgaben('m2', 3), 'kuerzen'), ...mitErweiternMitmach(kuerzenZahlenAufgaben('m2', 3), 'kuerzen'), ...mitErweiternMitmach(gleichwertigAufgaben('m2', 3), 'erweitern'), ...mitErweiternMitmach(kuerzenMaximalAufgaben('m2', 3), 'kuerzen'), ...mitErweiternMitmach(kuerzenEingabeAufgaben('m2', 3), 'kuerzen'), ...mitErweiternMitmach(erweiternEingabeAufgaben('m2', 3), 'erweitern'), ...mitWahlMitmach(gleichenNennerAufgaben('m2', 4)), ...mitWahlMitmach(gleichnennerigEingabeAufgaben('m2', 4)), ...mitWahlMitmach(bruchVergleichenVerschiedenAufgaben('m2', 4)), ...mitWahlMitmach(bruchOrdnenVerschiedenAufgaben('m2', 4)), ...mitWahlMitmach(zahlenstrahlAndererNennerAufgaben('m2', 4)), ...mitRechnenMitmach(addierenBildAufgaben('m2', 5), 'plus'), ...mitRechnenMitmach(addierenEingabeAufgaben('m2', 5), 'plus'), ...mitRechnenMitmach(subtrahierenBildAufgaben('m2', 5), 'minus'), ...mitRechnenMitmach(subtrahierenEingabeAufgaben('m2', 5), 'minus'), ...mitWahlMitmach(verschiedenRechnenAufgaben('m2', 5)), ...mitWahlMitmach(ergebnisKuerzenAufgaben('m2', 5)), ...mitMalTeilenMitmach(malGanzeBildAufgaben('m2', 6), 'mal'), ...mitMalTeilenMitmach(malGanzeEingabeAufgaben('m2', 6), 'mal'), ...mitMalTeilenMitmach(teilenGanzeBildAufgaben('m2', 6), 'geteilt'), ...mitFlaecheMitmach(malBruchBildAufgaben('m2', 6)), ...mitFlaecheMitmach(malBruchEingabeAufgaben('m2', 6)), ...mitTeilenBruchMitmach(teilenBruchBildAufgaben('m2', 6)), ...mitTeilenBruchMitmach(teilenBruchEingabeAufgaben('m2', 6)), ...mitTeilenBruchMitmach(kehrbruchBildenAufgaben('m2', 6)), ...mitTeilenBruchMitmach(teilenKehrbruchWahlAufgaben('m2', 6)), ...mitWahlMitmach(mitMerkeBild(rechenartErkennenAufgaben('m2', 7))), ...mitUmwandelnMitmach(mitMerkeBild(gemischteInUnechteAufgaben('m2', 7)), 'unecht'), ...mitUmwandelnMitmach(mitMerkeBild(unechteInGemischteAufgaben('m2', 7)), 'gemischt'), ...mitWahlMitmach(mitMerkeBild(gemischteRechnenAufgaben('m2', 7))), ...mitWahlMitmach(mitMerkeBild(mehrereRechnungenAufgaben('m2', 7))), ...mitWahlMitmach(mitMerkeBild(textaufgabenAufgaben('m2', 7))), ...mitWahlMitmach(bruchDezimalProzentAufgaben('m2', 7)), ...mitWahlMitmach(gleichungenBruecheAufgaben('m2', 7)), ...mitWahlMitmach(fehlerFindenAufgaben('m2', 7)), ...figurDazuAufgaben('m6', 1), ...figurLegenAufgaben('m6', 1), ...figurZahlAufgaben('m6', 1), ...figurRueckwaertsAufgaben('m6', 1), ...regelWaehlenAufgaben('m6', 1), ...tabelleAusfuellenAufgaben('m6', 1), ...tabelleFehlerAufgaben('m6', 1), ...rechnungLueckeAufgaben('m6', 1), ...wachstumErkennenAufgaben('m6', 1), ...wachstumZuwachsAufgaben('m6', 1), ...zweiAngabenAufgaben('m6', 1), ...zahlenreiheAufgaben('m6', 1), ...miaFehlerAufgaben('m6', 1), ...folgenVergleichenAufgaben('m6', 1), ...schachtelAufgaben('m6', 2), ...termLesenAufgaben('m6', 2), ...satzTermAufgaben('m6', 2), ...einsetzenAufgaben('m6', 2), ...weitFigurAufgaben('m6', 3), ...termEntwickelnAufgaben('m6', 3), ...termRechnenAufgaben('m6', 3), ...graphWaehlenAufgaben('m6', 3), ...angabePasstNichtAufgaben('m6', 3), ...graphWeiterAufgaben('m6', 3), ...situationTermAufgaben('m6', 3), ...situationRechnenAufgaben('m6', 3), ...situationBedeutungAufgaben('m6', 3), ...angebotVergleichenAufgaben('m6', 3), ...termeGleichAufgaben('m6', 4), ...termeGegenbeispielAufgaben('m6', 4), ...termeBehauptungAufgaben('m6', 4), ...termeGleicheStelleAufgaben('m6', 4), ...zusammenWelcheAufgaben('m6', 4), ...zusammenFassenAufgaben('m6', 4), ...zusammenEingabeAufgaben('m6', 4), ...zusammenFehlerAufgaben('m6', 4), ...streckeGanzeAufgaben('m6', 4), ...streckeFehltAufgaben('m6', 4), ...streckeWertAufgaben('m6', 4), ...streckeFehlerAufgaben('m6', 4), ...klammerMalAufgaben('m6', 5), ...klammerMinusAufgaben('m6', 5), ...klammerZusammenAufgaben('m6', 5), ...klammerFehlerAufgaben('m6', 5), ...rechteckFlaecheAufgaben('m6', 5), ...rechteckSummeAufgaben('m6', 5), ...rechteckRechnungAufgaben('m6', 5), ...rechteckFehlerAufgaben('m6', 5), ...reihenfolgeZuerstAufgaben('m6', 5), ...reihenfolgeBerechnenAufgaben('m6', 5), ...reihenfolgeFehlerAufgaben('m6', 5), ...reihenfolgeVergleichAufgaben('m6', 5), ...figurUmfangAufgaben('m6', 5), ...figurFlaecheAufgaben('m6', 5), ...figurRaumAufgaben('m6', 5), ...figurWertAufgaben('m6', 5), ...formelLesenAufgaben('m6', 5), ...formelEinsetzenAufgaben('m6', 5), ...formelAlltagAufgaben('m6', 5), ...formelFehlerAufgaben('m6', 5), ...faktorGemeinsamAufgaben('m6', 6), ...faktorKlammerAufgaben('m6', 6), ...faktorPruefenAufgaben('m6', 6), ...faktorLueckeAufgaben('m6', 6), ...quadratWachstumAufgaben('m6', 6), ...quadratZuwachsAufgaben('m6', 6), ...quadratTermAufgaben('m6', 6), ...quadratFliesenAufgaben('m6', 6), ...quadratVergleichAufgaben('m6', 6), ...quadratZusatzAufgaben('m6', 6), ...binomFlaecheAufgaben('m6', 6), ...binomAusmultAufgaben('m6', 6), ...binomPruefenAufgaben('m6', 6), ...binomRechnenAufgaben('m6', 6), ...flaecheZusammenAufgaben('m6', 6), ...flaecheLochAufgaben('m6', 6), ...flaecheFormenAufgaben('m6', 6), ...flaechePruefenAufgaben('m6', 6), ...folgenFibonacciAufgaben('m6', 6), ...folgenTreppeAufgaben('m6', 6), ...folgenUnterscheidenAufgaben('m6', 6), ...folgenPruefenAufgaben('m6', 6), ...beweisUebersetzenAufgaben('m6', 7), ...beweisErgebnisAufgaben('m6', 7), ...beweisTeilbarAufgaben('m6', 7), ...beweisPruefenAufgaben('m6', 7), ...wuerfelFolgeAufgaben('m6', 7), ...hochzahlEinsetzenAufgaben('m6', 7), ...hochzahlTermAufgaben('m6', 7), ...hochzahlVergleichAufgaben('m6', 7), ...potenzAusschreibenAufgaben('m6', 7), ...potenzMalAufgaben('m6', 7), ...potenzPotenzAufgaben('m6', 7), ...potenzPruefenAufgaben('m6', 7), ...buchstabenZusammenAufgaben('m6', 7), ...buchstabenKlammerAufgaben('m6', 7), ...buchstabenEinsetzenAufgaben('m6', 7), ...buchstabenSituationAufgaben('m6', 7), ...umstellenProduktAufgaben('m6', 7), ...umstellenPlusMinusAufgaben('m6', 7), ...umstellenEinsetzenAufgaben('m6', 7), ...umstellenPruefenAufgaben('m6', 7), ...winkelAufgaben('m9'), ...bruchTermGleichnamigAufgaben('m6', 7), ...bruchTermKuerzenAufgaben('m6', 7), ...bruchTermEinsetzenAufgaben('m6', 7), ...bruchTermAlltagAufgaben('m6', 7)])

/** Namen der Aufgabentypen (nur für die Testseite) */
export const vorlagenNamen: Record<string, string> = {
  'grund1-mauer': 'Neu: Zahlenmauer',
  'grund1-ziel': 'Neu: Triff das Ziel',
  'grund1-rechteck': 'Neu: Rechteck aufziehen',
  'grund1-gitter': 'Neu: Mal-Gitter',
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
  'zaehler-nenner': 'Zähler und Nenner benennen (Auswahl)',
  'bruch-schreiben': 'Bruch schreiben (Eingabe)',
  'bruch-faerben': 'Bruch färben (Teile anklicken)',
  'bruch-vergleichen': 'Grösser oder kleiner? Gleicher Nenner (Auswahl)',
  'bruch-vergleichen-zaehler': 'Grösser oder kleiner? Gleicher Zähler (Auswahl)',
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
  'gleichwertig': 'Gleichwertig oder nicht? (Ja / Nein)',
  'kuerzen-maximal': 'So weit wie möglich kürzen (Auswahl)',
  'kuerzen-eingabe': 'Selbst kürzen (Eingabe)',
  'erweitern-eingabe': 'Selbst erweitern (Eingabe)',
  'gleichen-nenner': 'Gleichen Nenner finden (Auswahl)',
  'gleichnennerig-eingabe': 'Selbst gleichnennerig machen (Eingabe)',
  'bruch-vergleichen-verschieden': 'Grösser oder kleiner? Verschiedene Nenner (Auswahl)',
  'bruch-ordnen-verschieden': 'Brüche mit verschiedenen Nennern ordnen (Antippen)',
  'zahlenstrahl-anderer-nenner': 'Zahlenstrahl: Bruch mit anderem Nenner setzen (Antippen)',
  'addieren-bild': 'Addieren mit Bild (Auswahl)',
  'addieren-eingabe': 'Selbst addieren (Eingabe)',
  'subtrahieren-bild': 'Subtrahieren mit Bild (Auswahl)',
  'subtrahieren-eingabe': 'Selbst subtrahieren (Eingabe)',
  'textaufgabe': 'Textaufgaben mit zwei Schritten (Eingabe)',
  'bruch-dezimal-prozent': 'Bruch, Dezimalzahl und Prozent (Auswahl)',
  'mehrere-rechnungen': 'Mehrere Rechnungen in einer Aufgabe (Eingabe)',
  'gleichung-brueche': 'Gleichungen mit Brüchen (Eingabe)',
  'fehler-finden': 'Fehler finden (Auswahl)',
  'gemischte-rechnen': 'Mit gemischten Zahlen rechnen (Eingabe)',
  'unechte-gemischte': 'Unechter Bruch in gemischte Zahl (Auswahl)',
  'gemischte-unechte': 'Gemischte Zahl in unechten Bruch (Eingabe)',
  'rechenart-erkennen': 'Rechenart erkennen (Auswahl)',
  'kehrbruch-bilden': 'Kehrbruch bilden',
  'teilen-kehrbruch-wahl': 'Geteilt = mal Kehrbruch',
  'teilen-bruch-eingabe': 'Bruch durch Bruch (Eingabe)',
  'teilen-bruch-bild': 'Bruch durch Bruch (mit Bild)',
  'mal-bruch-eingabe': 'Bruch mal Bruch (Eingabe)',
  'mal-bruch-bild': 'Bruch mal Bruch (mit Bild)',
  'teilen-ganze-bild': 'Bruch geteilt durch ganze Zahl (mit Bild)',
  'mal-ganze-eingabe': 'Bruch mal ganze Zahl (Eingabe)',
  'mal-ganze-bild': 'Bruch mal ganze Zahl (mit Bild)',
  'ergebnis-kuerzen': 'Ergebnis kürzen oder über 1',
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
  'situation-term': 'Welcher Term passt zur Situation? (Auswahl)',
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
  'mehr-buchstaben-zusammen': 'Gleiche Buchstaben zusammenfassen (Auswahl, Term)',
  'mehr-buchstaben-klammer': 'Klammern auflösen (Auswahl, Term)',
  'mehr-buchstaben-einsetzen': 'Zahlen einsetzen (Auswahl, Eingabe)',
  'mehr-buchstaben-situation': 'Alltag mit zwei Grössen (Auswahl, Term, Eingabe)',
  'bruch-term-gleichnamig': 'Brüche gleichnamig machen (Auswahl, Bruch)',
  'bruch-term-kuerzen': 'Brüche mit Buchstaben kürzen (Auswahl, Bruch)',
  'bruch-term-einsetzen': 'Einsetzen und prüfen (Eingabe, Auswahl)',
  'bruch-term-alltag': 'Brüche im Alltag (Auswahl, Bruch)',
  'umstellen-produkt': 'Produkt umstellen (Auswahl, Formel)',
  'umstellen-plusminus': 'Mit Plus und Minus umstellen (Auswahl, Formel)',
  'umstellen-einsetzen': 'Mit Zahlen einsetzen (Eingabe)',
  'umstellen-pruefen': 'Stimmt das? (Auswahl, Eingabe)',
  'flaeche-zusammen': 'Zusammengesetzte Figur (Bild, Auswahl, Term)',
  'flaeche-loch': 'Rechteck mit Loch (Bild, Auswahl, Term)',
  'flaeche-formen': 'Dreieck, Parallelogramm, Trapez (Bild, Auswahl, Term)',
  'flaeche-pruefen': 'Stimmt der Term? (Auswahl, Eingabe)',
  'binom-flaeche': 'Quadrat aus Teilen (Bild, Auswahl, Eingabe)',
  'binom-ausmult': 'Ausmultiplizieren (Auswahl, Term)',
  'binom-pruefen': 'Stimmt das? (Auswahl, Eingabe)',
  'binom-rechnen': 'Geschickt rechnen (Auswahl, Eingabe)',
  'quadrat-fliesen': 'Plättchen, Fliesen und Rand (Bild, Auswahl, Eingabe)',
  'angabe-passt-nicht': 'Welche Angabe passt nicht? (Auswahl mit Bildern)',
  'mia-fehler': 'Mias Fehler (Eingabe)',
  'folgen-vergleichen': 'Zwei Folgen vergleichen (Eingabe)',
  'wachstum-erkennen': 'Gleichmässig oder schneller? (Auswahl)',
  'wachstum-zuwachs': 'Wie viel kommt dazu? (Eingabe)',
  'bruch-sprechen': 'Brüche sagen und schreiben (Theorie, Auswahl)',
  ...WINKEL_VORLAGEN_NAMEN,
}

/* Jede Aufgabe gehört zu einem Lernziel (src/api/lernziele.ts). Fehlt eines, kommt beim Entwickeln eine Warnung. */
if (import.meta.env.DEV) {
  const ohne = [...new Set(aufgabenPool.filter((a) => !lernzielVon(a.vorlage)).map((a) => a.vorlage ?? a.themaId))]
  if (ohne.length > 0) console.warn(`Aufgabentypen ohne Lernziel: ${ohne.join(', ')}. Bitte in src/api/lernziele.ts eintragen.`)
}
