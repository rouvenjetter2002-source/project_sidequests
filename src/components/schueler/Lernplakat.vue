<script setup lang="ts">
/* Lernplakat (eine Seite, kein Blättern), für jedes Lernziel gleich aufgebaut:
   Titel mit Merksatz, So geht es (mit Bild), Häufige Fehler. Kein Selbsttest (die Aufgaben sind das Üben). */
import { computed } from 'vue'
import TermText from './TermText.vue'
import SchachtelBild from './SchachtelBild.vue'
import HoelzchenReihe from './HoelzchenReihe.vue'
import QuadratReihe from './QuadratReihe.vue'
import AlltagErklaerungBild from './AlltagErklaerungBild.vue'
import UmformErklaerungBild from './UmformErklaerungBild.vue'
import RechteckErklaerungBild from './RechteckErklaerungBild.vue'
import FolgeBild from './FolgeBild.vue'
import type { FolgeBilder } from '../../api/lernenSek2L2'
import TermBild from './TermBild.vue'
import { murmeln, type TermBilder } from '../../api/lernenSek2L3'
import { MERKSATZ_FLAECHE } from '../../api/lernenSek2L4Flaeche'
import { MERKSATZ_RAUM, quader, type KoerperBild } from '../../api/lernenSek2L4Raum'
import { anbau, MERKSATZ_UMFANG, type FigurBild } from '../../api/lernenSek2L4'
import FigurFeld from './FigurFeld.vue'
import FaktorFeld from './FaktorFeld.vue'
import PotenzBild from './PotenzBild.vue'
import BandBildAnsicht from './BandBild.vue'
import FormelBalken from './FormelBalken.vue'
import RaumFeld from './RaumFeld.vue'
import { MERKSATZ_EINSETZEN, type BandBild } from '../../api/lernenSek3L2'
import { MERKSATZ_NENNER, type FrankenBild } from '../../api/lernenSek3L2Nenner'
import { MERKSATZ_LESEN, preisBild, type FormelBilderL3 } from '../../api/lernenSek3L3'
import { malBild, MERKSATZ_PUNKT } from '../../api/lernenSek3L3Punkt'
import { kettenBild, MERKSATZ_SCHRITTE } from '../../api/lernenSek3L3Schritte'
import { MERKSATZ_STRICH, plusBild } from '../../api/lernenSek3L3Strich'
import { figurN, MERKSATZ_QUADRAT, type PlanBild } from '../../api/lernenSek3L4'
import { MERKSATZ_DOPPELT, rasterFlaeche, rasterWuerfel } from '../../api/lernenSek3L4Doppelt'
import { MERKSATZ_ZAHL5 } from '../../api/lernenSek3L5'
import { randBild, vielePaare, zweiTerme } from '../../api/lernenSek3L5Bilder'
import { MERKSATZ_QUADRAT5 } from '../../api/lernenSek3L5Quadrat'
import { MERKSATZ_SUMME5 } from '../../api/lernenSek3L5Summe'
import { MERKSATZ_ZIFFERN5, tauschBild } from '../../api/lernenSek3L5Ziffern'
import { imQuadrat, kreisBild, MERKSATZ_KREIS } from '../../api/lernenSek3L4Kreis'
import { koerperBild, MERKSATZ_RAUM_L4 } from '../../api/lernenSek3L4Raum'
import { MERKSATZ_ZUSAMMEN, type PaarBild } from '../../api/lernenSek3L2Zusammen'
import { MERKSATZ_KUERZEN } from '../../api/lernenSek3L2Kuerzen'
import { MERKSATZ_HOCHZAHL, nachricht, type KettenPaarBild, type NachrichtBild } from '../../api/lernenSek3L1'
import { ketten, MERKSATZ_MAL } from '../../api/lernenSek3L1Mal'
import { bruch, merksatzTeilen, type BruchBild } from '../../api/lernenSek3L1Teilen'
import { MERKSATZ_HOCH, packBild } from '../../api/lernenSek3L1Hoch'
import FormelFeld from './FormelFeld.vue'
import VierFeld from './VierFeld.vue'
import { MERKSATZ_KLAMMERN, volleFelder } from '../../api/lernenSek2L5Klammer'
import { merksatzQuadrat, vollesQuadrat } from '../../api/lernenSek2L5Quadrat'
import type { FelderBild } from '../../api/felder'
import { MERKSATZ_FORMELN, streifen, type FormelBilder } from '../../api/lernenSek2L5Formeln'
import { faktorFertig, MERKSATZ_FAKTOR, type FaktorBild } from '../../api/lernenSek2L5'
import KoerperFeld from './KoerperFeld.vue'
import SchraegFeld from './SchraegFeld.vue'
import { dreieck, MERKSATZ_SCHRAEG, para, type SchraegBild } from '../../api/lernenSek2L4Schraeg'
import { packungBild } from '../../api/lernenSek2L3Klammer'
import { stabBild } from '../../api/lernenSek2L3Fassen'
import { HEFT_STIFT, korbBild, MERKSATZ_ZWEI } from '../../api/lernenSek2L3Zwei'
import type { RechteckBild } from '../../api/erklaerungRechteck'
import type { UmformBild } from '../../api/erklaerungUmform'
import TheorieBildAnsicht from './TheorieBildAnsicht.vue'
import type { Theorie } from '../../api/lernenTheorie'
import { plakatSaetze } from '../../api/lernenSaetzeTheorie'
import type { ErkBild } from '../../api/erklaerungKarte'

const props = defineProps<{ lernziel?: string; druck?: boolean; /** In den Lektionen ist die Theorie das Plakat: gleiche Reihe, gleiche Zahlen */ theorie?: Theorie; /** Steht am Schluss der Theorie: ohne das, was erst in den Übungen kommt */ schluss?: boolean }>()
const emit = defineEmits<{ drucken: [] }>()

interface Schritt { text: string; rechnung?: string }
interface Fehler { nein: string; ja: string; zusatz?: string }
interface Kette { name: string; zahlen: number[]; plus: string[] }
/** Bilder wie in den Erklärungen zu «Terme im Alltag», hier ohne Bewegung */
type AlltagBild = Extract<ErkBild, { art: 'zettel' | 'turm' | 'maschine' | 'balken' }>
interface Inhalt { titel: string; satz: string; chips: string[]; bild: 'schachtel' | 'reihe' | 'kette' | 'gruppen' | 'quadrate' | 'zusatz' | 'ketten' | 'alltag' | 'umform' | 'recht' | 'theorie' | 'folge' | 'term' | 'figur' | 'faktor' | 'potenz' | 'band' | 'umstellen' | 'plan' | 'felder' | 'formel' | 'koerper' | 'schraeg'; formel?: FormelBilder; schraeg?: SchraegBild[]; faktor?: FaktorBild; band?: BandBild | PaarBild | FrankenBild; umstellen?: FormelBilderL3; plan?: PlanBild[]; potenz?: NachrichtBild | KettenPaarBild | BruchBild; felder?: FelderBild; figur?: FigurBild; koerper?: KoerperBild; folge?: FolgeBilder; term?: TermBilder; recht?: { name?: string; bild: RechteckBild; /** Zeigt den Anfang, bevor sich etwas verschiebt */ anfang?: boolean }[]; umform?: { name?: string; bild: UmformBild }[]; alltag?: { name?: string; bild: AlltagBild }[]; ketten?: Kette[]; bildText?: string; schritte: Schritt[]; fehler: Fehler[] }

const EINZELN = { name: 'Einzeln', preis: 4, grund: 0 }
const ABO = { name: 'Abo', preis: 3, grund: 7 }
const besuche = (n: number) => ({ bild: { art: 'balken' as const, a: EINZELN, b: ABO, n, danach: 10, viele: 'Besuche', eins: 'Besuch' } })

const t = (a: number, b = 0) => ({ a, b })
const gleichBei = (n: number) => ({ bild: { art: 'paar' as const, v: 'n', l: { text: 'n+4', a: 1, b: 4 }, r: { text: '2n', a: 2, b: 0 }, n, bis: 4, fest: true } })

const INHALT: Record<string, Inhalt> = {
  'tv-1-1': {
    titel: 'Eine Reihe weiterbauen',
    satz: 'Eine Figurenreihe wächst nach einer festen Regel. Bei jeder neuen Figur kommt gleich viel dazu.',
    chips: ['Zuwachs +3'],
    bild: 'reihe',
    schritte: [
      { text: 'Zähle die Hölzchen jeder Figur.', rechnung: '4, 7, 10' },
      { text: 'Vergleiche zwei Figuren nebeneinander. Das Neue ist der Zuwachs.', rechnung: '7 − 4 = 3' },
      { text: 'Baue weiter: Zähle den Zuwachs zur letzten Figur.', rechnung: '10 + 3 = 13' },
    ],
    fehler: [
      { nein: 'Der Zuwachs ist nicht die Zahl bei Figur 1.', ja: 'Figur 1 hat 4 Hölzchen, es kommen aber nur 3 dazu.' },
      { nein: 'Figur 1 und Figur 3 unterscheiden sich um 6.', ja: 'Das sind zwei Schritte. Vergleiche immer zwei Figuren nebeneinander.' },
    ],
  },
  'tv-1-2': {
    titel: 'Die Regel beschreiben',
    satz: 'Die Regel sagt, wie viel bei jedem Schritt dazukommt. Mit ihr kommst du vorwärts und rückwärts von Figur zu Figur.',
    chips: ['4, 7, 10, 13', 'Regel: +3'],
    bild: 'kette',
    schritte: [
      { text: 'Rechne Zahl minus Nachbarzahl.', rechnung: '7 − 4 = 3' },
      { text: 'Prüfe, ob es überall gleich ist.', rechnung: '10 − 7 = 3' },
      { text: 'Vorwärts rechnest du +3, rückwärts −3.', rechnung: '13 + 3 = 16' },
      { text: 'Welche Figur hat 25 Hölzchen? Ziehe zuerst das Startstück ab, teile dann durch den Zuwachs.', rechnung: '25 − 4 = 21, 21 : 3 = 7' },
    ],
    fehler: [
      { nein: 'Nur einmal prüfen: Bei 4, 7, 11 ist der erste Schritt +3.', ja: 'Der zweite Schritt ist +4. Es gibt keine feste Regel.' },
      { nein: '25 gleich durch 3 teilen.', ja: 'Zuerst das Startstück abziehen: 25 − 4 = 21. Erst dann teilen: 21 : 3 = 7 Schritte, also Figur 8.' },
    ],
  },
  'tv-1-3': {
    titel: 'Folgen als Tabelle',
    satz: 'Zwei Zahlen reichen, um eine Tabelle zu füllen. Teile den Unterschied durch die Anzahl Sprünge.',
    chips: [],
    bild: 'kette',
    schritte: [
      { text: 'Zähle die Sprünge von Figur 1 bis Figur 4.', rechnung: '4 − 1 = 3' },
      { text: 'Berechne den Unterschied der zwei Zahlen.', rechnung: '13 − 4 = 9' },
      { text: 'Teile den Unterschied durch die Anzahl Sprünge. Das ist der Zuwachs.', rechnung: '9 ÷ 3 = 3' },
      { text: 'Fülle die Lücken mit dem Zuwachs.', rechnung: '4 + 3 = 7' },
    ],
    fehler: [
      { nein: 'Den ganzen Unterschied 9 als Zuwachs nehmen.', ja: '9 gehört zu allen 3 Sprüngen zusammen. Für einen Sprung sind es 3.' },
      { nein: 'Von Figur 1 bis Figur 4 die Figuren zählen: 4.', ja: 'Zähle die Sprünge dazwischen. Es sind 3.' },
    ],
  },
  'tv-3-1': {
    titel: 'Weit entfernte Figuren',
    satz: 'Zähle die Sprünge, nicht die Figuren. Rechne alle Sprünge auf einmal.',
    chips: [],
    bild: 'kette',
    schritte: [
      { text: 'Berechne den Zuwachs aus zwei Figuren nebeneinander.', rechnung: '7 − 4 = 3' },
      { text: 'Zähle die Sprünge von Figur 1 bis Figur 16.', rechnung: '16 − 1 = 15' },
      { text: 'Rechne Figur 1 + Anzahl Sprünge ⋅ Zuwachs.', rechnung: '4 + 15 ⋅ 3 = 49' },
      { text: 'Du kannst bei jeder bekannten Figur starten, hier bei Figur 4.', rechnung: '13 + 12 ⋅ 3 = 49' },
    ],
    fehler: [
      { nein: '4 + 16 ⋅ 3 rechnen.', ja: 'Das ist ein Sprung zu viel. Figur 1 ist schon da, es sind nur 15 Sprünge.' },
      { nein: 'Nur 15 ⋅ 3 rechnen.', ja: 'Die 4 Hölzchen von Figur 1 gehören auch dazu.' },
    ],
  },
  'tv-3-3': {
    titel: 'Vorwärts und rückwärts',
    satz: 'Rückwärts zuerst das Startstück wegnehmen, dann teilen. Geht es nicht auf, gibt es keine solche Figur.',
    chips: [],
    bild: 'kette',
    schritte: [
      { text: 'Vorwärts beim Term 3n+1: Rechne Figur 17 ⋅ Zuwachs + Startstück.', rechnung: '17 ⋅ 3 + 1 = 52' },
      { text: 'Rückwärts: Nimm zuerst das Startstück weg.', rechnung: '52 − 1 = 51' },
      { text: 'Teile dann durch den Zuwachs. Das ist die Figurnummer.', rechnung: '51 ÷ 3 = 17' },
      { text: '59 ist nicht durch 3 teilbar. Eine Figur mit 60 Hölzchen gibt es nicht.', rechnung: '60 − 1 = 59' },
    ],
    fehler: [
      { nein: '52 zuerst durch 3 teilen.', ja: 'Das Startstück 1 ist noch dabei. Nimm es zuerst weg.' },
      { nein: 'Rückwärts + 1 rechnen.', ja: 'Rückwärts wird aus + ein −, und aus ⋅ wird ÷.' },
    ],
  },
  'tv-5-3': {
    titel: 'Reihenfolge beachten',
    satz: 'Zuerst die Klammer, dann ⋅ und ÷, zuletzt + und −.',
    chips: [],
    bild: 'term',
    term: murmeln(4, 2, 1, 3, true),
    schritte: [
      { text: 'Setze die Zahl ein. Rechne zuerst die Klammer aus.', rechnung: '3 + 1 = 4' },
      { text: 'Dann kommt ⋅ (und ÷).', rechnung: '2 ⋅ 4 = 8' },
      { text: 'Zuletzt kommen + und −.', rechnung: '4 + 8 = 12' },
      { text: 'Stehen am Schluss + und − da, rechnest du der Reihe nach.', rechnung: '20 − 8 + 5 = 17' },
    ],
    fehler: [
      { nein: 'Zuerst 4 + 2 rechnen, weil es vorne steht.', ja: 'Die 2 gehört zur Klammer. Zuerst Klammer, dann ⋅, dann +.' },
      { nein: 'Bei 3n für n = 4 die Zahl 34 schreiben.', ja: '3n heisst: 3 und n mit ⋅ verbinden. 3 ⋅ 4 = 12.' },
    ],
  },
  'tv-5-4-flaeche': {
    titel: 'Zusammengesetzte Flächen',
    satz: MERKSATZ_FLAECHE,
    chips: [],
    bild: 'figur',
    figur: anbau('n', 3, 2, 2, { namen: [[0.5, 0, 1.5, '3n'], [1, 1, 2, '4']], term: 'Fläche: 3n+4' }),
    schritte: [
      { text: 'Zerschneide die Figur in Rechtecke.' },
      { text: 'Rechne bei jedem Teil Länge ⋅ Breite.', rechnung: '3n und 2 ⋅ 2 = 4' },
      { text: 'Zähle die Teile zusammen.', rechnung: '3n+4' },
      { text: 'Fehlt ein Stück, rechnest du das ganze Rechteck und ziehst das Stück ab.', rechnung: '3n−4' },
    ],
    fehler: [
      { nein: 'Nur die Seite rechnen: 3n+2.', ja: 'Die Fläche des Quadrats ist 2 ⋅ 2 = 4.' },
      { nein: 'Alles zusammenfassen: 7n.', ja: 'Zahlen mit n und Zahlen ohne n bleiben getrennt: 3n+4.' },
    ],
  },
  'tv-5-4-raum': {
    titel: 'Rauminhalt',
    satz: MERKSATZ_RAUM,
    chips: [],
    bild: 'koerper',
    koerper: quader('n', 3, 2, { text: '6n', hell: true, term: 'Rauminhalt: 6n' }),
    schritte: [
      { text: 'Rechne die Würfel einer Scheibe: Breite ⋅ Höhe.', rechnung: '3 ⋅ 2 = 6' },
      { text: 'Der Quader ist n lang. Das sind n Scheiben mit je 6 Würfeln.', rechnung: '6n' },
      { text: 'Kennst du die Länge, setzt du sie ein: n = 5.', rechnung: '6 ⋅ 5 = 30' },
      { text: 'Bei zwei Quadern rechnest du jeden einzeln.', rechnung: '6n+4n = 10n' },
    ],
    fehler: [
      { nein: 'Länge, Breite und Höhe zusammenzählen: n+5.', ja: 'Beim Rauminhalt rechnest du ⋅: 6n.' },
      { nein: 'Die Länge zur Scheibe dazuzählen: n+6.', ja: 'Jede der n Scheiben hat 6 Würfel: 6n.' },
    ],
  },
  'tv-6-4-schraeg': {
    titel: 'Dreieck, Parallelogramm, Trapez',
    satz: MERKSATZ_SCHRAEG,
    chips: [],
    bild: 'schraeg',
    schraeg: [para('n', { a: 1, z: 0 }, 3, { schnitt: true, verschoben: true, term: 'Parallelogramm: 3n' }), dreieck('n', { a: 4, z: 0 }, 3, { feldZwei: true, zweite: true, term: 'ein Dreieck: 6n' })],
    schritte: [
      { text: 'Beim Parallelogramm passt das schräge Stück auf die andere Seite. Es wird ein Rechteck.', rechnung: 'Grundseite n, Höhe 3: 3n' },
      { text: 'Zwei gleiche Dreiecke sind zusammen ein Parallelogramm.', rechnung: 'Grundseite 4n, Höhe 3: 12n' },
      { text: 'Ein Dreieck ist die Hälfte davon.', rechnung: '6n' },
      { text: 'Beim Trapez zählst du zuerst die parallelen Seiten zusammen.', rechnung: 'n und n+2: 2n+2' },
    ],
    fehler: [
      { nein: 'Beim Dreieck das Halbieren vergessen: 12n.', ja: '12n ist das Parallelogramm. Ein Dreieck ist die Hälfte: 6n.' },
      { nein: 'Mit der schrägen Seite rechnen.', ja: 'Die Höhe steht senkrecht auf der Grundseite.' },
    ],
  },
  'tv-5-4-umfang': {
    titel: 'Umfang',
    satz: MERKSATZ_UMFANG,
    chips: [],
    bild: 'figur',
    figur: anbau('n', 2, 2, 2, { schrift: { 0: true, 1: true, 2: true, 3: true, 4: true, 5: true }, hell: [0, 1, 2, 3, 4, 5], term: 'Umfang: 2n+8' }),
    schritte: [
      { text: 'Geh einmal ganz rundherum. Zähle jede Seite am Rand genau einmal.', rechnung: 'n+2+2+2+n+2' },
      { text: 'Fasse zusammen: zuerst alle n, dann alle Zahlen.', rechnung: '2n+8' },
      { text: 'Fehlt eine Länge, vergleichst du mit der Seite gegenüber.', rechnung: 'n und 2: n+2' },
      { text: 'Fehlt bei einem Rechteck eine Ecke, bleibt der Umfang gleich.' },
    ],
    fehler: [
      { nein: 'Nur zwei Seiten zählen: n+2.', ja: 'Beim Rechteck kommt jede Länge zweimal vor: 2n+4.' },
      { nein: 'Die Linie zwischen zwei Teilen mitzählen.', ja: 'Sie liegt im Innern. Nur der Rand zählt.' },
    ],
  },
  'tv-7-2-einsetzen': {
    titel: 'Zwei Buchstaben',
    satz: MERKSATZ_ZWEI,
    chips: [],
    bild: 'term',
    term: korbBild(HEFT_STIFT, 2, 3, { term: '2a+3b', preise: [5, 4] }),
    schritte: [
      { text: 'Ein Heft kostet a Franken, ein Stift b Franken. Schreibe jede Sorte einzeln auf.', rechnung: '2a+3b' },
      { text: 'Setze für jeden Buchstaben seine Zahl ein: a = 5 und b = 4.', rechnung: '2 ⋅ 5 + 3 ⋅ 4' },
      { text: 'Rechne zuerst ⋅, dann +.', rechnung: '10 + 12 = 22' },
      { text: 'Beim Rückgeld beginnst du mit dem Geld, das du gibst. Alles andere geht weg.', rechnung: '50−2a−3b' },
    ],
    fehler: [
      { nein: '2a+3b zu 5ab zusammenzählen.', ja: 'a und b sind verschiedene Preise. 2a+3b bleibt so stehen.' },
      { nein: 'Denken, a bedeutet «Heft».', ja: 'a ist eine Zahl: der Preis für ein Heft.' },
    ],
  },
  'tv-7-2-zusammen': {
    titel: 'Zusammenfassen',
    satz: 'Fasse nur gleiche Buchstaben zusammen. Das Zeichen vor einem Teil gehört dazu.',
    chips: [],
    bild: 'term',
    term: stabBild(['a', 'a', 'a', 'b', 'b'], { term: '3a+2b' }),
    schritte: [
      { text: 'Suche alle Teile mit gleichem Buchstaben.', rechnung: '4a+b−a+b' },
      { text: 'Fasse die a zusammen. Vor dem zweiten a steht ein −.', rechnung: '4a−a = 3a' },
      { text: 'Fasse die b zusammen.', rechnung: 'b+b = 2b' },
      { text: 'a und b bleiben getrennt.', rechnung: '3a+2b' },
    ],
    fehler: [
      { nein: '3a+2b zu 5ab zusammenfassen.', ja: 'a und b sind verschieden. 3a+2b bleibt so stehen.' },
      { nein: 'Bei 4a+b−a die a zu 5a zusammenzählen.', ja: 'Vor dem zweiten a steht ein −. 4a−a = 3a.' },
    ],
  },
  'tv-7-2-klammer': {
    titel: 'Klammern mit zwei Buchstaben',
    satz: 'Die Zahl vor der Klammer gilt für jeden Teil. Steht ein Minus vor der Klammer, dreht jedes Zeichen in der Klammer.',
    chips: [],
    bild: 'term',
    term: packungBild(2, 2, 1, { term: '2(2a+b) = 4a+2b' }),
    schritte: [
      { text: 'Multipliziere jeden Teil in der Klammer mit 2.', rechnung: '2(2a+b) = 4a+2b' },
      { text: 'Steht ein Minus vor der Klammer, dreht jedes Zeichen.', rechnung: '5a−(2a−b) = 5a−2a+b' },
      { text: 'Fasse am Schluss gleiche Buchstaben zusammen.', rechnung: '5a−2a+b = 3a+b' },
    ],
    fehler: [
      { nein: '2(2a+b) = 4a+b schreiben.', ja: 'Die 2 gilt auch für das b: 4a+2b.' },
      { nein: '5a−(2a−b) = 3a−b schreiben.', ja: 'Das zweite Zeichen dreht auch: 3a+b.' },
    ],
  },
  'tv-6-2-formeln': {
    titel: 'Formeln geschickt nutzen',
    satz: MERKSATZ_FORMELN,
    chips: [],
    bild: 'formel',
    formel: streifen('n', 3, 'unten', { ecke: '9', term: '(n+3)(n−3) = n²−9' }),
    schritte: [
      { text: 'Suche die runde Zahl genau in der Mitte.', rechnung: '19 ⋅ 21: die 20' },
      { text: 'Schreibe zwei Klammern.', rechnung: '(20−1)(20+1)' },
      { text: 'Rechne grosses Quadrat − kleines Quadrat.', rechnung: '400 − 1 = 399' },
      { text: 'Bei 29² kommen zwei Stücke weg und das kleine Quadrat dazu.', rechnung: '900 − 60 + 1 = 841' },
    ],
    fehler: [
      { nein: 'Für 19 ⋅ 21 nur 20 ⋅ 20 rechnen.', ja: 'Das kleine Quadrat fehlt noch: 400 − 1 = 399.' },
      { nein: '(n−3)² = n²−9 schreiben.', ja: 'Zwei Streifen kommen weg, die Ecke kommt zurück: n²−6n+9.' },
    ],
  },
  'tv-6-2-quadrat': {
    titel: 'Klammer im Quadrat',
    satz: merksatzQuadrat(3),
    chips: [],
    bild: 'felder',
    felder: vollesQuadrat({ L: 'n', k: 1, b: 3 }, { term: '(n+3)² = n²+6n+9' }),
    schritte: [
      { text: 'Schreibe die Klammer zweimal auf.', rechnung: '(n+3)(n+3)' },
      { text: 'Berechne die beiden Quadrate.', rechnung: 'n² und 9' },
      { text: 'Berechne die beiden gleichen Stücke.', rechnung: '3n und 3n' },
      { text: 'Zähle alle vier Teile zusammen.', rechnung: 'n²+6n+9' },
    ],
    fehler: [
      { nein: '(n+3)² = n²+9 schreiben.', ja: 'Zwei Stücke mit 3n gehören auch dazu.' },
      { nein: '(n+3)² = n²+3n+9 schreiben.', ja: 'Das Stück 3n kommt zweimal vor: 6n.' },
    ],
  },
  'tv-6-2-klammern': {
    titel: 'Klammer mal Klammer',
    satz: MERKSATZ_KLAMMERN,
    chips: [],
    bild: 'felder',
    felder: volleFelder({ L: 'n', p: 3, q: 2 }, { term: '(n+3)(n+2) = n²+5n+6' }),
    schritte: [
      { text: 'Teile das Rechteck in vier Felder.', rechnung: '(n+3)(n+2)' },
      { text: 'Berechne jedes Feld: Länge ⋅ Breite.', rechnung: 'n², 3n, 2n, 6' },
      { text: 'Schreibe alle vier Felder auf.', rechnung: 'n²+3n+2n+6' },
      { text: 'Fasse die Felder mit n zusammen.', rechnung: 'n²+5n+6' },
    ],
    fehler: [
      { nein: '(n+3)(n+2) = n²+6 schreiben.', ja: 'Es sind vier Felder. 3n und 2n gehören auch dazu.' },
      { nein: 'Die letzte Zahl als 3 + 2 = 5 rechnen.', ja: 'Das kleinste Feld ist 3 ⋅ 2 = 6 gross.' },
    ],
  },
  'tv-7-4-zusammen': {
    titel: 'Zusammenfassen',
    satz: MERKSATZ_ZUSAMMEN,
    chips: [],
    bild: 'band',
    band: { art: 'paar', laenge: 'n cm', baender: [{ c: 1, d: 2, text: 'n/2' }, { c: 1, d: 3, text: 'n/3' }], k: 6, zusammen: '5n/6' },
    schritte: [
      { text: 'Suche einen Nenner, der für beide Brüche passt: die erste gemeinsame Zahl der Reihen.', rechnung: '6 passt für 2 und 3' },
      { text: 'Schreibe die Brüche mit diesem Nenner.', rechnung: 'n/2 = 3n/6 und n/3 = 2n/6' },
      { text: 'Zähle die Zähler zusammen. Der Nenner bleibt.', rechnung: '3n/6 + 2n/6 = 5n/6' },
      { text: 'Bei − ziehst du die Zähler ab. Kürze am Schluss, wenn es geht.', rechnung: '3n/6 − 2n/6 = n/6' },
    ],
    fehler: [
      { nein: 'n/2 + n/3 = 2n/5 schreiben.', ja: 'Die Nenner werden nie zusammengezählt. Mach sie zuerst gleich: 5n/6.' },
      { nein: 'Bei n/2 nur den Nenner ändern: n/6.', ja: 'Auch der Zähler ändert sich: n/2 = 3n/6.' },
    ],
  },
  'tv-6-4-quadrat': {
    titel: 'Flächen mit n²',
    satz: MERKSATZ_QUADRAT,
    chips: [],
    bild: 'plan',
    plan: [figurN('n', 3, { teile: ['n²', '3n', '4'], loch: 2, titel: 'A = n²+3n−4' })],
    schritte: [
      { text: 'Teile die Figur in Quadrate und Rechtecke.', rechnung: 'n lang, n und 3 breit' },
      { text: 'Rechne jeden Teil einzeln: Länge ⋅ Breite.', rechnung: 'Quadrat n², Rechteck 3n' },
      { text: 'Zähle die Teile zusammen.', rechnung: 'n²+3n' },
      { text: 'Ein Loch ziehst du ab.', rechnung: '2 ⋅ 2 = 4, also n²+3n−4' },
    ],
    fehler: [
      { nein: 'Für n ⋅ n schreiben: 2n.', ja: '2n ist n + n. Richtig ist n².' },
      { nein: 'Von der Figur nur 2 abziehen.', ja: '2 ist die Seite vom Loch. Seine Fläche ist 4.' },
    ],
  },
  'tv-7-1-zahlen': {
    titel: 'Zahlen als Term',
    satz: MERKSATZ_ZAHL5,
    chips: [],
    bild: 'plan',
    plan: [vielePaare('n', 0, { titel: 'gerade: 2n' }), vielePaare('n', 1, { titel: 'ungerade: 2n+1' })],
    schritte: [
      { text: 'Gerade Zahlen sind lauter Paare.', rechnung: '12 = 2 ⋅ 6, allgemein 2n' },
      { text: 'Bei ungeraden Zahlen bleibt eines übrig.', rechnung: '13 = 2 ⋅ 6 + 1, allgemein 2n+1' },
      { text: 'Zahlen, die direkt aufeinander folgen:', rechnung: 'n, n+1, n+2' },
      { text: 'Durch 5 teilbar oder mit dem Rest 2:', rechnung: '5n oder 5n+2' },
    ],
    fehler: [
      { nein: 'Für eine ungerade Zahl n+1 schreiben.', ja: 'Bei n = 3 gibt das 4. Richtig ist 2n+1.' },
      { nein: 'Für die nächste gerade Zahl 3n schreiben.', ja: 'Es kommt immer 2 dazu: 2n+2.' },
    ],
  },
  'tv-7-1-gerade': {
    titel: 'Gerade und ungerade',
    satz: MERKSATZ_SUMME5,
    chips: [],
    bild: 'plan',
    plan: [zweiTerme('n', 'm', 1, 1, true, { titel: '2n+2m+2 = 2(n+m+1)' })],
    schritte: [
      { text: 'Schreibe beide Zahlen als Term, mit zwei Buchstaben.', rechnung: '2n+1 und 2m+1' },
      { text: 'Zähle zusammen.', rechnung: '2n+2m+2' },
      { text: 'Schreibe die 2 vor die Klammer.', rechnung: '2(n+m+1)' },
      { text: 'Es sind lauter Paare. Die Summe ist immer gerade.' },
    ],
    fehler: [
      { nein: '«5 + 7 = 12, also stimmt es immer.»', ja: 'Ein Beispiel ist kein Beweis. Der Term gilt für alle Zahlen.' },
      { nein: 'Für beide Zahlen 2n+1 schreiben.', ja: 'Dann wären sie gleich gross. Nimm für die zweite 2m+1.' },
    ],
  },
  'tv-7-1-ziffern': {
    titel: 'Ziffern tauschen',
    satz: MERKSATZ_ZIFFERN5,
    chips: [],
    bild: 'plan',
    plan: [tauschBild('a', 'b', { titel: 'Summe: 11(a+b)' })],
    schritte: [
      { text: 'Schreibe die Zahl mit Zehnern und Einern.', rechnung: '47 = 10 ⋅ 4 + 7, allgemein 10a+b' },
      { text: 'Tausche die Ziffern.', rechnung: '10b+a' },
      { text: 'Zähle zusammen.', rechnung: '11a+11b = 11(a+b)' },
      { text: 'Ziehst du ab, ist der Unterschied durch 9 teilbar.', rechnung: '9a−9b = 9(a−b)' },
    ],
    fehler: [
      { nein: 'Für 47 schreiben: a+b.', ja: 'a+b ist nur 11. a zählt Zehner, also 10a+b.' },
      { nein: 'Für die Zahl ab schreiben.', ja: 'ab bedeutet a ⋅ b, bei 47 also 28.' },
    ],
  },
  'tv-7-1-quadrat': {
    titel: 'Quadratzahlen vergleichen',
    satz: MERKSATZ_QUADRAT5,
    chips: [],
    bild: 'plan',
    plan: [randBild('n', 1, ['n²', 'n', 'n', '1'], { titel: '(n+1)² − n² = 2n+1' }), randBild('n', 2, ['n²', '2n', '2n', '4'], { titel: '(n+2)² − n² = 4n+4' })],
    schritte: [
      { text: 'Zeichne das alte Quadrat und den neuen Rand.', rechnung: 'n² und der Rand' },
      { text: 'Der Rand hat zwei Streifen und eine Ecke.', rechnung: '2n und 1' },
      { text: 'Der Unterschied ist der ganze Rand.', rechnung: '2n+1' },
      { text: 'So rechnest du im Kopf.', rechnung: '21² = 400 + 40 + 1 = 441' },
    ],
    fehler: [
      { nein: '(n+1)² = n²+1', ja: 'Es fehlen die beiden Streifen. Richtig ist n²+2n+1.' },
      { nein: 'Bei einem Rand mit der Breite 2 hat die Ecke 2 Felder.', ja: 'Die Ecke ist 2 lang und 2 breit, also 4 Felder.' },
    ],
  },
  'tv-6-4-kreis': {
    titel: 'Kreis und Halbkreis',
    satz: MERKSATZ_KREIS,
    chips: [],
    bild: 'plan',
    plan: [kreisBild('r', 'A = πr²'), imQuadrat({ seite: '2r', rest: true, titel: 'A = 4r²−πr²' })],
    schritte: [
      { text: 'Rechne den Radius ⋅ den Radius.', rechnung: 'r = 5: 5 ⋅ 5 = 25' },
      { text: 'Schreibe π dazu und lass es stehen.', rechnung: 'A = 25π' },
      { text: 'Beim Halbkreis teilst du durch 2.', rechnung: 'A = πr²:2' },
      { text: 'Fehlt ein Kreis in einem Quadrat, ziehst du ihn ab.', rechnung: 'A = 4r²−πr²' },
    ],
    fehler: [
      { nein: 'Für r = 5 rechnen: 2 ⋅ 5.', ja: 'r² bedeutet 5 ⋅ 5. Die Fläche ist 25π.' },
      { nein: 'Mit der ganzen Breite vom Kreis rechnen.', ja: 'Der Radius geht nur von der Mitte bis zum Rand. Er ist halb so lang.' },
    ],
  },
  'tv-7-5-raum': {
    titel: 'Prisma und Zylinder',
    satz: MERKSATZ_RAUM_L4,
    chips: [],
    bild: 'plan',
    plan: [koerperBild('zylinder', { r: 'r', h: 'h', schichten: 5, titel: 'V = πr²h' })],
    schritte: [
      { text: 'Rechne zuerst die Grundfläche.', rechnung: 'Kreis: πr²' },
      { text: 'Rechne sie dann ⋅ die Höhe.', rechnung: 'V = πr²h' },
      { text: 'Bei einem Prisma geht es gleich.', rechnung: 'a² ⋅ 5 = 5a²' },
      { text: 'Hängt die Höhe vom Radius ab, zählst du, wie oft r vorkommt.', rechnung: 'πr² ⋅ 2r = 2πr³' },
    ],
    fehler: [
      { nein: 'Beim Zylinder V = 2πrh rechnen.', ja: '2πr ist der Umfang. Du brauchst die Fläche vom Kreis: πr².' },
      { nein: 'Die Höhe dazuzählen: πr²+h.', ja: 'Jede Schicht ist gleich gross. Rechne Grundfläche ⋅ Höhe.' },
    ],
  },
  'tv-7-5-doppelt': {
    titel: 'Alles doppelt so lang',
    satz: MERKSATZ_DOPPELT,
    chips: [],
    bild: 'plan',
    plan: [rasterFlaeche(2, 'a', '(2a)² = 4a²', 2), rasterWuerfel(2, 'a', '(2a)³ = 8a³', 2)],
    schritte: [
      { text: 'Bei der Fläche wachsen zwei Seiten.', rechnung: '2a ⋅ 2a = 4a²' },
      { text: 'Beim Rauminhalt wachsen drei Seiten.', rechnung: '2a ⋅ 2a ⋅ 2a = 8a³' },
      { text: 'Das gilt auch beim Kreis.', rechnung: 'Radius 3r: A = 9πr²' },
    ],
    fehler: [
      { nein: '(2a)² = 2a² schreiben.', ja: 'Auch die 2 kommt zweimal vor. Richtig ist 4a².' },
      { nein: 'Doppelte Seite, also doppelte Fläche.', ja: 'Doppelt wird die Fläche nur, wenn eine einzige Seite wächst.' },
    ],
  },
  'tv-5-5': {
    titel: 'Formeln lesen',
    satz: MERKSATZ_LESEN,
    chips: [],
    bild: 'umstellen',
    umstellen: preisBild(4, 3, 'k', 5, { platz: 19, legende: [{ f: 'b', text: 'Einsteigen' }, { f: 'a', text: 'je 1 Kilometer' }] }),
    schritte: [
      { text: 'Lies die Formel als Satz.', rechnung: 'Preis = 4 + 3 ⋅ Kilometer' },
      { text: 'Setze die Zahl für den Buchstaben ein.', rechnung: 'k = 5: 4 + 3 ⋅ 5' },
      { text: 'Rechne zuerst ⋅, dann + und −.', rechnung: '4 + 15 = 19' },
      { text: 'Zwei Buchstaben ohne Zeichen dazwischen: Auch hier gehört ein ⋅ dazu.', rechnung: 'A = ab bedeutet a ⋅ b' },
    ],
    fehler: [
      { nein: 'Zuerst 4 + 3 rechnen und dann ⋅ 5.', ja: 'Die 4 Franken zahlst du nur einmal: 4 + 3 ⋅ 5 = 19.' },
      { nein: 'Bei 3k für k = 5 die Zahl 35 schreiben.', ja: 'Dazwischen gehört ein ⋅: 3 ⋅ 5 = 15.' },
    ],
  },
  'tv-7-6-plusminus': {
    titel: 'Plus und Minus umkehren',
    satz: MERKSATZ_STRICH,
    chips: [],
    bild: 'umstellen',
    umstellen: plusBild('G', 'x', 3, true, 'G = x+3'),
    schritte: [
      { text: 'Schau, was neben dem gesuchten Buchstaben steht.', rechnung: 'In G = x+3 ist es + 3' },
      { text: 'Rechne auf beiden Seiten das Gegenteil.', rechnung: 'G−3 = x' },
      { text: 'Bei − rechnest du auf beiden Seiten +.', rechnung: 'P = x−8, also x = P+8' },
      { text: 'Stehen mehrere Teile daneben, kommen alle auf die andere Seite.', rechnung: 'u = a+b+c, also a = u−b−c' },
    ],
    fehler: [
      { nein: 'Aus G = x+3 wird x = G+3.', ja: '«+» macht «+» nicht rückgängig. Richtig ist x = G−3.' },
      { nein: 'Nur auf einer Seite 3 wegnehmen.', ja: 'Dann sind die Balken nicht mehr gleich lang. Rechne immer auf beiden Seiten.' },
    ],
  },
  'tv-7-6-maldurch': {
    titel: 'Mal und Durch umkehren',
    satz: MERKSATZ_PUNKT,
    chips: [],
    bild: 'umstellen',
    umstellen: malBild('s', 'v', 3, true, 's = 3v'),
    schritte: [
      { text: 'Schau, was mit dem gesuchten Buchstaben gerechnet wird.', rechnung: 'In s = 3v ist es ⋅ 3' },
      { text: 'Rechne auf beiden Seiten das Gegenteil.', rechnung: 'v = s:3' },
      { text: 'Mit zwei Buchstaben geht es genau gleich.', rechnung: 's = vt, also t = s:v' },
      { text: 'Bei : rechnest du auf beiden Seiten ⋅.', rechnung: 'y = x:4, also x = 4y' },
    ],
    fehler: [
      { nein: 'Aus s = 3v wird v = s−3.', ja: 'In 3v steckt ein ⋅. Richtig ist v = s:3.' },
      { nein: 'Aus s = vt wird t = v:s.', ja: 'Du teilst die ganze Strecke. Richtig ist t = s:v.' },
    ],
  },
  'tv-7-6-schritte': {
    titel: 'In mehreren Schritten umstellen',
    satz: MERKSATZ_SCHRITTE,
    chips: [],
    bild: 'umstellen',
    umstellen: kettenBild({ R: 'P', v: 'k', m: 3, c: 4, minus: false, durch: false }, 2),
    schritte: [
      { text: 'Schreibe den Hinweg auf.', rechnung: 'k, ⋅ 3, + 4, P' },
      { text: 'Mach den letzten Schritt zuerst rückgängig.', rechnung: 'P−4 = 3k' },
      { text: 'Dann machst du den anderen Schritt rückgängig. Alles, was schon dasteht, kommt in eine Klammer.', rechnung: 'k = (P−4):3' },
      { text: 'So geht es auch mit bekannten Formeln.', rechnung: 'U = 2a+2b, also a = (U−2b):2' },
    ],
    fehler: [
      { nein: 'k = P−4:3 schreiben.', ja: 'So wird nur die 4 geteilt. Setze eine Klammer: k = (P−4):3.' },
      { nein: 'Zuerst durch 3 teilen und dann − 4.', ja: 'Der letzte Schritt vom Hinweg kommt zuerst zurück, also − 4.' },
    ],
  },
  'tv-7-4-nenner': {
    titel: 'Buchstabe im Nenner',
    satz: MERKSATZ_NENNER,
    chips: [],
    bild: 'band',
    band: { art: 'franken', geld: 12, kinder: 4, text: '12/n' },
    schritte: [
      { text: 'Setze die Zahl in den Nenner ein und teile.', rechnung: '12/n für n = 4: 3' },
      { text: 'Der Nenner darf nie 0 werden. Suche diese verbotene Zahl.', rechnung: '12/(n−3): n = 3 ist verboten' },
      { text: 'Beim Kürzen teilst du Zähler und Nenner durch dieselbe Zahl.', rechnung: '12/(4n) = 3/n' },
      { text: 'Steht der Buchstabe in Zähler und Nenner, streichst du immer ein Paar.', rechnung: '8a/(12a²) = 2/(3a)' },
    ],
    fehler: [
      { nein: '12/(4n) = 3n schreiben.', ja: 'Der Buchstabe steht im Nenner und bleibt dort: 3/n.' },
      { nein: 'Bei 12/(n−3) ist die 0 verboten.', ja: 'Der Nenner muss 0 werden. Das passiert für n = 3.' },
    ],
  },
  'tv-7-4-kuerzen': {
    titel: 'Kürzen',
    satz: MERKSATZ_KUERZEN,
    chips: [],
    bild: 'band',
    band: { art: 'band', d: 6, farbig: [0, 1, 2, 3], laenge: 'n cm', kleben: 2, stueck: 'n/3', zusammen: '4n/6 = 2n/3' },
    schritte: [
      { text: 'Suche eine Zahl, die Zähler und Nenner teilt.', rechnung: '2 teilt 4n und 6' },
      { text: 'Teile Zähler und Nenner durch diese Zahl.', rechnung: '4n : 2 = 2n und 6 : 2 = 3' },
      { text: 'Schreibe den neuen Bruch. Geht es noch weiter?', rechnung: '4n/6 = 2n/3' },
      { text: 'Bei einer Summe im Zähler teilst du jeden Teil.', rechnung: '(4n+6)/8 = (2n+3)/4' },
    ],
    fehler: [
      { nein: 'Bei 4n/6 nur den Zähler teilen: 2n/6.', ja: 'Teile Zähler und Nenner durch dieselbe Zahl: 2n/3.' },
      { nein: '(n+4)/4 wird zu n+1.', ja: 'Hier geht Kürzen nicht. Auch n gehört zum Zähler und wurde nicht geteilt.' },
    ],
  },
  'tv-7-4-einsetzen': {
    titel: 'Zahlen einsetzen',
    satz: MERKSATZ_EINSETZEN,
    chips: [],
    bild: 'band',
    band: { art: 'band', d: 3, farbig: [0, 1], laenge: 'n cm', stueck: 'n/3', zusammen: '2n/3' },
    schritte: [
      { text: 'Setze die Zahl für n ein.', rechnung: '2n/3 für n = 12' },
      { text: 'Rechne zuerst den ganzen Zähler aus.', rechnung: '2 ⋅ 12 = 24' },
      { text: 'Teile dann durch den Nenner.', rechnung: '24 : 3 = 8' },
      { text: 'Auch eine Summe im Zähler rechnest du zuerst ganz aus, zum Beispiel (n+6)/2 für n = 8.', rechnung: '8 + 6 = 14, 14 : 2 = 7' },
    ],
    fehler: [
      { nein: '2n/3 als 2n − 3 lesen.', ja: 'Der Bruchstrich bedeutet geteilt: 2n/3 ist 2n : 3.' },
      { nein: 'Bei (n+6)/2 nur die 6 teilen.', ja: 'Der Bruchstrich geht unter dem ganzen Zähler durch. Rechne zuerst n+6.' },
    ],
  },
  'tv-7-5-hochzahl': {
    titel: 'Hochzahlen verstehen',
    satz: MERKSATZ_HOCHZAHL,
    chips: [],
    bild: 'potenz',
    potenz: nachricht('Lena', 3, 4, { zahlen: { 1: 3, 2: 9, 3: 27, 4: 81 } }),
    schritte: [
      { text: 'Schau, was in der Kette steht.', rechnung: '3 ⋅ 3 ⋅ 3 ⋅ 3' },
      { text: 'Zähle, wie oft es dort steht. Das ist die Hochzahl.', rechnung: '3 ⋅ 3 ⋅ 3 ⋅ 3 = 3⁴' },
      { text: 'Zum Ausrechnen schreibst du die Kette wieder auf.', rechnung: '3⁴ = 3 ⋅ 3 ⋅ 3 ⋅ 3 = 81' },
      { text: 'Mit einem Buchstaben geht es genauso.', rechnung: 'a ⋅ a ⋅ a ⋅ a = a⁴' },
    ],
    fehler: [
      { nein: '3⁴ als 3 ⋅ 4 rechnen.', ja: '3⁴ ist eine Kette: 3 ⋅ 3 ⋅ 3 ⋅ 3 = 81.' },
      { nein: 'a³ und 3a verwechseln.', ja: 'a³ ist a ⋅ a ⋅ a, aber 3a ist a+a+a.' },
    ],
  },
  'tv-7-5-mal': {
    titel: 'Potenzen malnehmen',
    satz: MERKSATZ_MAL,
    chips: [],
    bild: 'potenz',
    potenz: ketten('a', [{ e: 2 }, { e: 3 }], { zusammen: true, kurz: 'a⁵' }),
    schritte: [
      { text: 'Prüfe zuerst: Ist es überall derselbe Buchstabe, und steht ein ⋅ dazwischen?', rechnung: 'a² ⋅ a³' },
      { text: 'Zähle die Hochzahlen zusammen.', rechnung: '2 + 3 = 5' },
      { text: 'Schreibe den Buchstaben mit der neuen Hochzahl.', rechnung: 'a² ⋅ a³ = a⁵' },
      { text: 'Stehen Zahlen davor, rechnest du sie mit ⋅.', rechnung: '2a² ⋅ 5a³ = 10a⁵' },
    ],
    fehler: [
      { nein: 'Die Hochzahlen mit ⋅ rechnen: 2 ⋅ 3.', ja: 'Zähle sie zusammen: a² ⋅ a³ = a⁵.' },
      { nein: 'Bei a⁴ ⋅ a das einzelne a vergessen.', ja: 'Es zählt mit: a⁴ ⋅ a = a⁵.' },
    ],
  },
  'tv-7-5-hoch': {
    titel: 'Potenz einer Potenz',
    satz: MERKSATZ_HOCH,
    chips: [],
    bild: 'potenz',
    potenz: packBild('a', { teil: { e: 2 }, n: 3 }, { kurz: 'a⁶' }),
    schritte: [
      { text: 'Schau zuerst, was in der Klammer steht. Das liegt in einem Päckchen.', rechnung: 'a²' },
      { text: 'Die Hochzahl nach der Klammer sagt, wie viele Päckchen es sind.', rechnung: '(a²)³ = a² ⋅ a² ⋅ a²' },
      { text: 'Rechne die Hochzahlen mit ⋅.', rechnung: '3 ⋅ 2 = 6, also (a²)³ = a⁶' },
      { text: 'Liegt auch eine Zahl im Päckchen, kommt sie in jedem vor.', rechnung: '(2a²)³ = 8a⁶' },
    ],
    fehler: [
      { nein: 'Bei (a²)³ die Hochzahlen zusammenzählen: 2 + 3.', ja: 'Es sind gleiche Päckchen: (a²)³ = a⁶.' },
      { nein: 'Bei a² ⋅ a³ die Hochzahlen mit ⋅ rechnen.', ja: 'Ohne Klammer zählst du zusammen: a² ⋅ a³ = a⁵.' },
    ],
  },
  'tv-7-5-teilen': {
    titel: 'Potenzen teilen',
    satz: merksatzTeilen(),
    chips: [],
    bild: 'potenz',
    potenz: bruch('a', { e: 5 }, { e: 2 }, { weg: 2, kurz: 'a³' }),
    schritte: [
      { text: 'Denk dir die Rechnung als Bruch.', rechnung: 'a⁵ : a²' },
      { text: 'Jedes a im Nenner nimmt ein a im Zähler weg. Zieh die Hochzahlen voneinander ab.', rechnung: '5 − 2 = 3, also a⁵ : a² = a³' },
      { text: 'Stehen Zahlen davor, teilst du sie.', rechnung: '12a⁵ : (3a²) = 4a³' },
      { text: 'Bist du unsicher, setze eine Zahl ein.', rechnung: 'a = 2: 32 : 4 = 8 und 2³ = 8' },
    ],
    fehler: [
      { nein: 'Bei a⁶ : a² die Hochzahlen teilen: 6 : 2.', ja: 'Nimm Paare weg: a⁶ : a² = a⁴.' },
      { nein: 'a⁴ : a⁴ = 0 schreiben, weil nichts mehr da ist.', ja: 'Gleich viel geteilt durch gleich viel ist 1: a⁴ : a⁴ = 1.' },
    ],
  },
  'tv-6-3': {
    titel: 'Faktoren herausziehen',
    satz: MERKSATZ_FAKTOR,
    chips: [],
    bild: 'faktor',
    faktor: faktorFertig({ g: 6, a: 2, b: 3 }, 'n'),
    schritte: [
      { text: 'Suche die grösste Zahl, die in beiden Teilen steckt.', rechnung: '12n+18: die 6' },
      { text: 'Teile beide Teile durch diese Zahl.', rechnung: '2n und 3' },
      { text: 'Schreibe die Zahl vor die Klammer.', rechnung: '6(2n+3)' },
      { text: 'Multipliziere zur Kontrolle aus.', rechnung: '6(2n+3) = 12n+18' },
    ],
    fehler: [
      { nein: '12n+18 = 6(2n+18) schreiben.', ja: 'Auch die 18 wird geteilt: 6(2n+3).' },
      { nein: 'Bei 2(6n+9) aufhören.', ja: 'In 6n und 9 steckt noch die 3: 6(2n+3).' },
    ],
  },
  'tv-6-5-fibonacci': {
    titel: 'Fibonacci-Folge',
    satz: 'Jede Zahl ist die Summe der zwei Zahlen davor.',
    chips: [],
    bild: 'folge',
    folge: { art: 'tuerme', hoehen: [1, 1, 2, 3, 5, 8], platz: 6, max: 8, stapel: 5 },
    schritte: [
      { text: 'Nimm die zwei Zahlen direkt davor und zähle sie zusammen.', rechnung: '3 + 5 = 8' },
      { text: 'Der Anfang darf anders sein. Die Regel bleibt gleich.', rechnung: '2 + 5 = 7' },
      { text: 'Fehlt eine Zahl weiter vorne, rechnest du mit − zurück.', rechnung: '8 − 5 = 3' },
    ],
    fehler: [
      { nein: 'Nach 3 und 5 noch einmal 2 dazuzählen: 7.', ja: 'Der Abstand wird immer grösser. Rechne 3 + 5 = 8.' },
      { nein: 'Die letzte Zahl verdoppeln: 5 + 5 = 10.', ja: 'Nimm die letzten zwei Zahlen: 3 + 5 = 8.' },
    ],
  },
  'tv-6-5-treppen': {
    titel: 'Treppen',
    satz: 'Zwei gleiche Treppen ergeben ein Rechteck. Rechne das Rechteck aus und nimm die Hälfte.',
    chips: [],
    bild: 'folge',
    folge: { art: 'stufen', reihen: 4, platz: 4, zweite: 'daran', seiten: [4, 5] },
    schritte: [
      { text: 'Lege eine zweite, gleiche Treppe daran. Das Rechteck ist um 1 Kästchen breiter als die Treppe.', rechnung: '4 ⋅ 5 = 20' },
      { text: 'Eine Treppe ist die Hälfte.', rechnung: '20 ÷ 2 = 10' },
      { text: 'Kommt eine Reihe dazu, hat sie 1 Kästchen mehr als die letzte.', rechnung: '10 + 5 = 15' },
      { text: 'Ein Quadrat hat so viele Reihen wie Kästchen pro Reihe.', rechnung: '4 ⋅ 4 = 16' },
    ],
    fehler: [
      { nein: 'Eine Treppe mit 4 Reihen hat 20 Kästchen.', ja: 'Das ist das ganze Rechteck. Teile noch durch 2.' },
      { nein: 'Das Rechteck hat 4 ⋅ 4 Kästchen.', ja: 'Es ist um 1 breiter: 4 ⋅ 5.' },
    ],
  },
  'tv-6-5-regeln': {
    titel: 'Welche Regel gilt?',
    satz: 'Schreibe zuerst auf, was von Zahl zu Zahl dazukommt. Prüfe die Regel an allen Zahlen.',
    chips: [],
    bild: 'folge',
    folge: { art: 'bogen', platz: 4, reihen: [
      { name: 'Immer gleich viel dazu', zahlen: [4, 7, 10, 13], dazu: ['+3', '+3', '+3'] },
      { name: 'Zuwachs um 1 grösser', zahlen: [4, 6, 9, 13], dazu: ['+2', '+3', '+4'] },
      { name: 'Summe der zwei Zahlen davor', zahlen: [4, 5, 9, 14], dazu: ['+1', '+4', '+5'] },
      { name: 'Verdoppeln', zahlen: [4, 8, 16, 32], dazu: ['+4', '+8', '+16'] },
    ] },
    schritte: [
      { text: 'Schreibe auf, was von Zahl zu Zahl dazukommt.', rechnung: '+4, +8, +16' },
      { text: 'Ist es immer gleich viel oder immer um 1 mehr? Sonst vergleiche die Zahlen selbst.', rechnung: '4 ⋅ 2 = 8' },
      { text: 'Prüfe deine Regel an allen Zahlen.', rechnung: '8 ⋅ 2 = 16' },
    ],
    fehler: [
      { nein: '2, 4, 7, 11: Hier wird verdoppelt.', ja: 'Das stimmt nur für 2 und 4. Es kommen 2, 3 und 4 dazu.' },
      { nein: '2, 4: Die nächste Zahl ist sicher 6.', ja: 'Zwei Zahlen reichen nicht. Es könnte auch 7 oder 8 sein.' },
    ],
  },
  'tv-7-3': {
    titel: 'Würfel und n³',
    satz: 'n² ist eine Schicht, n³ ist der ganze Würfel.',
    chips: [],
    bild: 'folge',
    folge: { art: 'wuerfel', figuren: [{ k: 3, schichten: 1, name: 'n²', seite: 3 }, { k: 3, auf: true, name: '3 Schichten', seite: 3 }, { k: 3, name: 'n³', seite: 3 }] },
    schritte: [
      { text: 'Eine Schicht ist ein Quadrat aus Kleinwürfeln.', rechnung: '3 ⋅ 3 = 9' },
      { text: 'Es gibt so viele Schichten, wie die Kante lang ist.', rechnung: '3 ⋅ 9 = 27' },
      { text: 'Kurz schreibst du es mit der Hochzahl 3.', rechnung: '3³ = 27' },
      { text: 'Liegen neben dem Würfel noch 2 Kleinwürfel, zählst du sie dazu.', rechnung: 'n³+2' },
    ],
    fehler: [
      { nein: '3³ ist 3 ⋅ 3 = 9.', ja: 'Das ist nur eine Schicht. Rechne 3 ⋅ 3 ⋅ 3 = 27.' },
      { nein: '4³ ist 4 ⋅ 3 = 12.', ja: 'Die Hochzahl 3 sagt, wie oft die 4 dasteht: 4 ⋅ 4 ⋅ 4 = 64.' },
    ],
  },
  'tv-3-4': {
    titel: 'Reihen als Graph',
    satz: 'Jeder Punkt ist eine Figur. Je grösser der Zuwachs, desto steiler steigen die Punkte.',
    chips: [],
    bild: 'kette',
    schritte: [
      { text: 'Lies ab: nach rechts die Figur, nach oben die Anzahl Hölzchen.', rechnung: 'Figur 1: 4' },
      { text: 'Der Zuwachs ist der Unterschied von Punkt zu Punkt.', rechnung: '7 − 4 = 3' },
      { text: 'Geh von Figur 1 einen Schritt zurück. Das ist das Startstück.', rechnung: '4 − 3 = 1' },
      { text: 'Schreibe den Term: Zuwachs vor das n, Startstück nach dem +.', rechnung: '3n+1' },
    ],
    fehler: [
      { nein: 'Als Startstück 4 nehmen, weil der erste Punkt dort liegt.', ja: 'Der erste Punkt ist Figur 1. Geh noch einen Schritt zurück.' },
      { nein: 'Die Punkte mit einer Linie verbinden.', ja: 'Eine Figur 1.5 gibt es nicht. Zeichne nur Punkte.' },
    ],
  },
  'tv-3-2': {
    titel: 'Die Regel als Term',
    satz: 'Der Term gilt für jede Figur: Zuwachs mal Figurnummer, plus das, was immer gleich bleibt.',
    chips: ['3n+1'],
    bild: 'gruppen',
    schritte: [
      { text: 'Wie viele Hölzchen kommen pro Figur dazu? Das ist die Zahl vor n.', rechnung: '3n' },
      { text: 'Was ist in jeder Figur gleich? Das graue Hölzchen kommt dazu.', rechnung: '+1' },
      { text: 'Mache die Probe mit Figur 2.', rechnung: '3 ⋅ 2 + 1 = 7' },
    ],
    fehler: [
      { nein: 'Die 4 von Figur 1 als Zuwachs nehmen (4n).', ja: 'Die Probe zeigt es: Bei Figur 2 gäbe das 8, es sind aber 7.' },
      { nein: '3n+4 schreiben.', ja: 'Dann zählt man den Anfang doppelt: Bei Figur 1 gäbe das 7, es sind aber 4.' },
    ],
  },
  'tv-2-4': {
    titel: 'Zahlen einsetzen',
    satz: 'Im Term steht n für eine Zahl. Du setzt die Zahl ein und rechnest.',
    chips: ['3n+1', 'für', 'n = 6'],
    bild: 'schachtel',
    bildText: '3 Schachteln mit je n Stiften und 1 einzelner Stift',
    schritte: [
      { text: '3n heisst: 3 Schachteln mit je n Stiften. Für n steht 6.', rechnung: '3 ⋅ 6' },
      { text: 'Rechne die Stifte in den Schachteln.', rechnung: '3 ⋅ 6 = 18' },
      { text: 'Dazu kommt der einzelne Stift.', rechnung: '18 + 1 = 19' },
    ],
    fehler: [
      { nein: '3n ist bei n = 6 nicht 36.', ja: '3n heisst 3 ⋅ 6 = 18.', zusatz: 'Das Malzeichen zwischen 3 und n schreibt man nur nicht hin.' },
      { nein: '3 ⋅ 6 = 18 ist noch nicht das Ergebnis von 3n+1.', ja: 'Der einzelne Stift kommt dazu: 18 + 1 = 19.' },
    ],
  },
  'tv-6-1': {
    titel: 'Quadrate weiterbauen',
    satz: 'Bei Quadraten kommt von Figur zu Figur immer mehr dazu: Der neue Rand wird jedes Mal länger.',
    chips: ['Zuwachs 3, 5, 7, 9'],
    bild: 'quadrate',
    schritte: [
      { text: 'Zähle die Plättchen jeder Figur.', rechnung: '1, 4, 9, 16' },
      { text: 'Vergleiche zwei Figuren nebeneinander. Das Neue ist der Zuwachs.', rechnung: '4 − 1 = 3, 9 − 4 = 5' },
      { text: 'Der Zuwachs wird jedes Mal um 2 grösser. Baue weiter.', rechnung: '16 + 9 = 25' },
    ],
    fehler: [
      { nein: 'Immer denselben Zuwachs rechnen (+3).', ja: 'Der Zuwachs wächst: 3, 5, 7, 9.' },
      { nein: 'Als Zuwachs alle Plättchen der neuen Figur nehmen.', ja: 'Der Zuwachs ist nur das Neue: 9 − 4 = 5.' },
    ],
  },
  'tv-6-6': {
    titel: 'Der Term n²',
    satz: 'Figur n hat n Reihen mit je n Plättchen. Das schreibt man n².',
    chips: ['n²', 'für', 'n = 5'],
    bild: 'quadrate',
    bildText: 'Figur n hat n Reihen mit je n Plättchen: Figur 1 bis Figur 4',
    schritte: [
      { text: 'Wie viele Reihen hat die Figur? Wie viele Plättchen sind in einer Reihe? Beides ist n.', rechnung: 'n mal n' },
      { text: 'Schreibe das kurz als n².', rechnung: 'n²' },
      { text: 'Setze für n die Figurnummer ein.', rechnung: '5² = 5 ⋅ 5 = 25' },
    ],
    fehler: [
      { nein: 'n² ist nicht 2n.', ja: 'Bei Figur 5 ist 2n gleich 10, aber n² gleich 25 Plättchen.' },
      { nein: '3² gleich 6 rechnen.', ja: '3² heisst 3 ⋅ 3 = 9.' },
    ],
  },
  'tv-6-8': {
    titel: 'Linear oder quadratisch?',
    satz: 'Bei linearem Wachstum kommt immer gleich viel dazu. Bei quadratischem Wachstum wird der Zuwachs immer grösser.',
    chips: ['3n linear', 'n² quadratisch'],
    bild: 'ketten',
    ketten: [
      { name: 'Linear', zahlen: [3, 6, 9, 12], plus: ['+3', '+3', '+3'] },
      { name: 'Quadratisch', zahlen: [1, 4, 9, 16], plus: ['+3', '+5', '+7'] },
    ],
    schritte: [
      { text: 'Rechne Zahl minus Nachbarzahl.', rechnung: '6 − 3 = 3, 4 − 1 = 3, 9 − 4 = 5' },
      { text: 'Immer gleich: linear. Der Zuwachs wächst: quadratisch.', rechnung: '+3, +3, +3 oder +3, +5, +7' },
      { text: 'Wer liegt vorne? Setze dieselbe Figurnummer in beide Terme ein.', rechnung: '3 ⋅ 5 = 15, 5 ⋅ 5 = 25' },
    ],
    fehler: [
      { nein: 'Die Folge mit den grösseren Zahlen wächst schneller.', ja: 'Entscheidend ist der Zuwachs, nicht die Grösse der Zahlen.' },
      { nein: 'Bei Figur 3 hat n² mehr als 3n.', ja: 'Bei Figur 3 sind beide gleich: 9. Mehr hat n² erst ab Figur 4.' },
    ],
  },
  'tv-6-7': {
    titel: 'Quadrat mit Zusatzreihen',
    satz: 'Die Figur besteht aus einem Quadrat und Zusatzreihen. Jede Zusatzreihe hat n Plättchen.',
    chips: ['n²+2n'],
    bild: 'zusatz',
    bildText: 'Figur 4: ein Quadrat und 2 Zusatzreihen rechts daneben',
    schritte: [
      { text: 'Zähle das Quadrat: n mal n Plättchen.', rechnung: '4 ⋅ 4 = 16' },
      { text: 'Jede Zusatzreihe hat n Plättchen. Bei 2 Reihen ist das 2n.', rechnung: '2 ⋅ 4 = 8' },
      { text: 'Zähle zusammen: n²+2n.', rechnung: '16 + 8 = 24' },
    ],
    fehler: [
      { nein: 'n²+2 schreiben.', ja: 'Jede Zusatzreihe hat n Plättchen, nicht 1. Figur 4 hat 24 Plättchen, nicht 18.' },
      { nein: '3n² schreiben.', ja: 'Die Zusatzreihen sind keine Quadrate. Jede hat n Plättchen.' },
    ],
  },
  'tv-3-6': {
    titel: 'Der Preis pro Stück',
    satz: 'Kostet jedes Stück gleich viel, dann schreibst du: Preis pro Stück mal Anzahl.',
    chips: ['4n'],
    bild: 'alltag',
    alltag: [{ bild: { art: 'zettel', ware: 'heft', stueck: 3, zeilen: [{ l: '1 Heft', r: '4 Fr.' }, { l: '2 Hefte', r: '8 Fr.' }, { l: '3 Hefte', r: '12 Fr.' }, { l: 'n Hefte', r: '4n Fr.', offen: true }] } }],
    schritte: [
      { text: '3 Hefte kosten 12 Franken. Wie viel kostet 1 Heft?', rechnung: '12 ÷ 3 = 4' },
      { text: 'n Hefte kosten n mal so viel.', rechnung: '4n' },
      { text: 'Setze für n die Anzahl ein, zum Beispiel 5 Hefte.', rechnung: '4 ⋅ 5 = 20' },
    ],
    fehler: [
      { nein: '12n schreiben.', ja: '12 Franken kosten 3 Hefte zusammen. Vor n steht der Preis für 1 Heft.' },
      { nein: 'n+4 schreiben.', ja: 'Dann zählt der Preis nur einmal. Man bezahlt ihn aber für jedes Heft: 4n.' },
    ],
  },
  'tv-3-7': {
    titel: 'Einmal oder jedes Mal?',
    satz: 'Was man jedes Mal bezahlt, steht vor n. Was man nur einmal bezahlt, steht allein.',
    chips: ['6n+10'],
    bild: 'alltag',
    alltag: [{ bild: { art: 'turm', fuss: 10, block: 6, anzahl: 3, namen: ['Grundgebühr', 'pro Stunde'] } }],
    bildText: 'Ein Velo 3 Stunden lang mieten',
    schritte: [
      { text: 'Was bezahlt man für jede Stunde?', rechnung: '6n' },
      { text: 'Was bezahlt man nur einmal? Das ist die Grundgebühr.', rechnung: '+10' },
      { text: 'Mache die Probe mit 3 Stunden.', rechnung: '6 ⋅ 3 + 10 = 28' },
    ],
    fehler: [
      { nein: '10n+6 schreiben.', ja: 'Die Zahlen sind vertauscht. Die 6 kommt jede Stunde dazu, die 10 nur einmal.' },
      { nein: '16n schreiben.', ja: 'Dann bezahlt man die Grundgebühr jede Stunde neu.' },
    ],
  },
  'tv-3-8': {
    titel: 'Vorwärts und rückwärts rechnen',
    satz: 'Von der Anzahl zum Preis rechnest du vorwärts. Vom Preis zur Anzahl rechnest du rückwärts.',
    chips: ['6n+10'],
    bild: 'alltag',
    alltag: [
      { name: 'Vorwärts: Was kosten 4 Stunden?', bild: { art: 'maschine', kaesten: ['⋅ 6', '+ 10'], werte: [4, 24, 34], gesucht: 2, namen: ['Stunden', 'Franken'] } },
      { name: 'Rückwärts: Wie viele Stunden für 52 Franken?', bild: { art: 'maschine', kaesten: ['÷ 6', '− 10'], werte: [7, 42, 52], gesucht: 0, namen: ['Stunden', 'Franken'], rueck: true } },
    ],
    schritte: [
      { text: 'Was kosten 4 Stunden? Zuerst mal, dann plus.', rechnung: '6 ⋅ 4 = 24, 24 + 10 = 34' },
      { text: 'Wie viele Stunden bekommt man für 52 Franken? Zuerst minus, dann geteilt.', rechnung: '52 − 10 = 42, 42 ÷ 6 = 7' },
      { text: 'Geht es nicht auf, zählen nur die ganzen Stunden. Bei 50 Franken sind es 6 Stunden.', rechnung: '50 − 10 = 40, 40 ÷ 6 = 6 Rest 4' },
    ],
    fehler: [
      { nein: '52 gleich durch 6 teilen.', ja: 'Zuerst die Grundgebühr abziehen: 52 − 10 = 42.' },
      { nein: '6 + 10 = 16 und dann 16 ⋅ 4 rechnen.', ja: 'Die 10 bezahlt man nur einmal: 6 ⋅ 4 + 10 = 34.' },
    ],
  },
  'tv-3-9': {
    titel: 'Zwei Angebote vergleichen',
    satz: 'Welches Angebot günstiger ist, hängt von der Anzahl ab.',
    chips: ['Einzeln: 4n', 'Abo: 3n+7'],
    bild: 'alltag',
    alltag: [besuche(4), besuche(7), besuche(10)],
    schritte: [
      { text: 'Setze in beide Terme dieselbe Zahl ein, zum Beispiel 4.', rechnung: '4 ⋅ 4 = 16, 3 ⋅ 4 + 7 = 19' },
      { text: 'Suche die Anzahl, bei der beide gleich viel kosten. Hier ist es 7.', rechnung: '4 ⋅ 7 = 28, 3 ⋅ 7 + 7 = 28' },
      { text: 'Bei weniger als 7 Besuchen ist «Einzeln» günstiger, bei mehr als 7 das Abo.', rechnung: 'Bei 10: 40 und 37' },
    ],
    fehler: [
      { nein: 'Das Abo ist immer günstiger, weil 3 kleiner ist als 4.', ja: 'Der Grundpreis 7 kommt dazu. Bei 4 Besuchen kostet das Abo mehr.' },
      { nein: 'Nur eine Anzahl ausprobieren.', ja: 'Bei 4 und bei 10 Besuchen gewinnt nicht dasselbe Angebot.' },
    ],
  },
  'tv-4-3': {
    titel: 'Längen als Term',
    satz: 'Zähle die Längen n und die Zentimeter getrennt.',
    chips: ['2n+5'],
    bild: 'umform',
    umform: [{ bild: { art: 'latte', v: 'n', teile: [t(1), t(0, 3), t(1), t(0, 2)], ganz: '2n+5', n: '2n', z: '5' } }],
    schritte: [
      { text: 'Zähle die Stücke, die n lang sind.', rechnung: 'n + n = 2n' },
      { text: 'Rechne die Zentimeter zusammen.', rechnung: '3 + 2 = 5' },
      { text: 'Schreibe beides mit Plus auf.', rechnung: '2n+5' },
      { text: 'Ist n bekannt, setzt du die Zahl ein, zum Beispiel n = 4.', rechnung: '2 ⋅ 4 + 5 = 13' },
    ],
    fehler: [
      { nein: '2n+5 = 7n', ja: 'Die 5 Zentimeter sind keine Längen n. Es bleibt 2n+5.' },
      { nein: 'Nur die langen Stücke zählen: 2n.', ja: 'Auch die kurzen Stücke gehören zur ganzen Länge: 2n+5.' },
    ],
  },
  'tv-4-1': {
    titel: 'Gleich oder nicht?',
    satz: 'Ein einziges Gegenbeispiel genügt, damit «immer» falsch ist.',
    chips: ['n+4', '2n'],
    bild: 'umform',
    umform: [gleichBei(4), gleichBei(1)],
    schritte: [
      { text: 'Setze in beide Terme dieselbe Zahl ein, zum Beispiel 4.', rechnung: '4 + 4 = 8, 2 ⋅ 4 = 8' },
      { text: 'Probiere eine zweite Zahl aus. Ist es verschieden, hast du ein Gegenbeispiel.', rechnung: '1 + 4 = 5, 2 ⋅ 1 = 2' },
      { text: 'Fasse beide Terme zusammen. Sind sie dann gleich, stimmt es für jede Zahl.', rechnung: 'n+n+3 = 2n+3' },
    ],
    fehler: [
      { nein: 'Nur eine Zahl ausprobieren.', ja: 'Bei n = 4 sind n+4 und 2n gleich, bei n = 1 aber nicht.' },
      { nein: 'Verschieden geschrieben heisst verschieden.', ja: 'n+n+3 und 2n+3 ergeben für jede Zahl dasselbe.' },
    ],
  },
  'tv-4-2': {
    titel: 'Terme zusammenfassen',
    satz: 'n gehört zu n, Zahl gehört zu Zahl.',
    chips: ['3n+4+2n−1', '5n+3'],
    bild: 'umform',
    umform: [{ bild: { art: 'sortieren', v: 'n', teile: [t(3), t(0, 4), t(2), t(0, -1)], n: '5n', z: '3', gesucht: 'z' } }],
    schritte: [
      { text: 'Sortiere: Teile mit n auf eine Seite, Zahlen auf die andere. Das Zeichen davor geht mit.' },
      { text: 'Fasse die Teile mit n zusammen.', rechnung: '3n + 2n = 5n' },
      { text: 'Rechne die Zahlen zusammen.', rechnung: '4 − 1 = 3' },
      { text: 'Schreibe beides nebeneinander.', rechnung: '5n+3' },
    ],
    fehler: [
      { nein: 'Das Minus dem falschen Teil geben: 5n−4+1.', ja: 'Das Zeichen gehört zu dem Teil, der danach kommt: Hier gehört das Minus zur 1.' },
      { nein: '5n+3 = 8n', ja: '5n und 3 sind verschiedene Teile. Sie bleiben nebeneinander stehen.' },
    ],
  },
  'tv-5-1': {
    titel: 'Klammern auflösen',
    satz: 'Was vor der Klammer steht, gilt für jeden Teil darin.',
    chips: ['3(n+4) = 3n+12', '20−(n+5) = 15−n'],
    bild: 'umform',
    umform: [
      { name: '3(n+4): drei gleiche Pakete', bild: { art: 'pakete', v: 'n', k: 3, innen: t(1, 4), gesucht: 'beide' } },
      { name: '20−(n+5): zuerst n weg, dann 5', bild: { art: 'weg', v: 'n', start: t(0, 20), weg: t(1, 5), schritt: 2 } },
    ],
    schritte: [
      { text: 'Steht eine Zahl vor der Klammer, rechnest du sie mal jeden Teil.', rechnung: '3(n+4) = 3n+12' },
      { text: 'Steht ein Minus vor der Klammer, nimmst du jeden Teil weg.', rechnung: '20−(n+5) = 20−n−5' },
      { text: 'Fasse am Schluss zusammen.', rechnung: '20 − 5 = 15, also 15−n' },
      { text: 'Steht in der Klammer selbst ein Minus, wird daraus ein Plus.', rechnung: '20−(n−5) = 25−n' },
    ],
    fehler: [
      { nein: '3(n+4) = 3n+4', ja: 'In jedem der 3 Pakete liegt auch eine 4. Das sind 12: 3n+12.' },
      { nein: '20−(n+5) = 25−n', ja: 'Auch die 5 wird weggenommen: 20 − 5 = 15, also 15−n.' },
    ],
  },
  'tv-5-6': {
    titel: 'Flächen als Term',
    satz: 'Die Fläche ist Breite mal Länge. Eine zusammengesetzte Länge kommt in eine Klammer.',
    chips: ['4(n+3)', '4n+12'],
    bild: 'recht',
    recht: [{ bild: { art: 'feld', breit: 4, teile: [t(1), t(0, 3)], links: '4', oben: ['n', '3'], innen: ['4n', '12'] } }],
    schritte: [
      { text: 'Lies die Breite und die ganze Länge ab.', rechnung: '4, n+3' },
      { text: 'Rechne Breite mal Länge. Jeder Teil der Länge zählt.', rechnung: '4(n+3) = 4n+12' },
      { text: 'Kommt eine Fläche dazu, zählst du sie dazu. Fehlt ein Stück, zum Beispiel ein Teich von 5 m², ziehst du es ab.', rechnung: '4n+12−5 = 4n+7' },
      { text: 'Der Zaun geht rund um das Beet: zweimal die Länge n+3 und zweimal die Breite 4.', rechnung: '2(n+3)+8 = 2n+14' },
    ],
    fehler: [
      { nein: '4(n+3) = 4n+3', ja: 'Auch der graue Teil hat 4 Reihen. Er ist 12 m² gross: 4n+12.' },
      { nein: 'Für den Zaun nur eine Länge und eine Breite nehmen.', ja: 'Ein Rechteck hat vier Seiten: zweimal die Länge und zweimal die Breite.' },
    ],
  },
  'tv-5-2': {
    titel: 'Rechtecke zerlegen',
    satz: 'Zerlegst du ein Rechteck, bleibt die Fläche gleich. Die Breite gilt für jeden Teil.',
    chips: ['3(n+5) = 3n+15'],
    bild: 'recht',
    recht: [
      { name: 'Schnitt nach n', bild: { art: 'feld', breit: 3, teile: [t(1), t(0, 5)], links: '3', oben: ['n', '5'], innen: ['3n', '15'], schnitt: 0 } },
      { name: 'Schnitt 2 m weiter rechts', bild: { art: 'feld', breit: 3, teile: [t(1), t(0, 5)], links: '3', oben: ['n', '5'], innen: ['3n+6', '9'], schnitt: 2 } },
    ],
    schritte: [
      { text: 'Rechne jeden Teil mal die Breite.', rechnung: '3n, 3 ⋅ 5 = 15' },
      { text: 'Zähle die Teile zusammen.', rechnung: '3(n+5) = 3n+15' },
      { text: 'Du darfst überall schneiden. Zusammen ergibt es immer gleich viel.', rechnung: '3n+6+9 = 3n+15' },
      { text: 'Rückwärts: Suche die grösste Zahl, die in beiden Teilen steckt. Sie kommt vor die Klammer.', rechnung: '6n+12 = 6(n+2)' },
    ],
    fehler: [
      { nein: '3(n+5) = 3n+5', ja: 'Die Breite 3 gilt auch für die 5: 3 ⋅ 5 = 15.' },
      { nein: '6n+12 = 6(n+12)', ja: 'Auch die 12 wird durch 6 geteilt: 12 ÷ 6 = 2.' },
    ],
  },
  'tv-7-7': {
    titel: 'Zahlentricks erklären',
    satz: 'Nenne die gedachte Zahl n. Der Term zeigt, was bei jeder Zahl herauskommt.',
    chips: ['n', 'n+2', '3n+6'],
    bild: 'recht',
    recht: [
      { name: 'Mal 3 gilt für alles', bild: { art: 'beutel', vor: t(1, 2), schritt: { art: 'mal', z: 3 }, platz: 3, kugeln: 2 } },
      { name: 'Das Ergebnis ist 21. Welche Zahl war es?', bild: { art: 'streifen', k: 3, rest: 6, ganz: 21, gesucht: 'n' } },
    ],
    schritte: [
      { text: 'Schreibe zu jeder Anweisung den Term, zum Beispiel zu «plus 2» und dann «mal 3».', rechnung: '3(n+2) = 3n+6' },
      { text: 'Soll am Schluss n herauskommen? Nimm zuerst die 6 Kugeln weg. Teile dann durch 3.', rechnung: '3n+6−6 = 3n' },
      { text: 'Gedanken lesen: Ziehe vom Ergebnis zuerst die Kugeln ab.', rechnung: '21 − 6 = 15' },
      { text: 'Teile dann durch die Anzahl Beutel. Das ist die gedachte Zahl.', rechnung: '15 ÷ 3 = 5' },
    ],
    fehler: [
      { nein: '3(n+2) = 3n+2', ja: 'Alles ist dreimal da, auch die 2 Kugeln: 3n+6.' },
      { nein: 'Beim Gedankenlesen zuerst teilen: 21 ÷ 3 = 7.', ja: 'Zuerst die 6 abziehen, dann teilen. Die Probe stimmt: 3 ⋅ 5 + 6 = 21.' },
    ],
  },
  'tv-7-1': {
    titel: 'Stimmt das immer?',
    satz: 'Ein Gegenbeispiel widerlegt eine Behauptung. Ein Term beweist sie für alle Zahlen.',
    chips: ['3n+6 = 3(n+2)'],
    bild: 'recht',
    recht: [
      { name: 'n, n+2 und n+4', anfang: true, bild: { art: 'summe', zahlen: [t(1), t(1, 2), t(1, 4)], gesucht: 'gruppen' } },
      { name: 'Verschoben: 3 gleiche Reihen', bild: { art: 'summe', zahlen: [t(1), t(1, 2), t(1, 4)], gesucht: 'gruppen', verteilt: true } },
    ],
    schritte: [
      { text: 'Teste ein paar Zahlen. Stimmt es bei einer Zahl nicht, ist die Behauptung falsch.' },
      { text: 'Stimmt es immer, beweise es: Zähle die Zahlen als Term zusammen.', rechnung: 'n+n+2+n+4 = 3n+6' },
      { text: 'Schreibe die Summe als Zahl mal Klammer. Die Zahl vorne zeigt, wodurch sie immer teilbar ist.', rechnung: '3n+6 = 3(n+2)' },
      { text: 'Gerade oder ungerade? 2n ist immer gerade, 2n+1 immer ungerade. Bei n+2 kommt es auf n an.' },
    ],
    fehler: [
      { nein: '«Bei 1, 2 und 3 stimmt es, also immer.»', ja: 'Beispiele sind kein Beweis. Erst der Term gilt für alle Zahlen.' },
      { nein: '«n+4 ist immer gerade, denn 2 + 4 = 6.»', ja: 'Bei n = 1 gibt es 5. Das ist ein Gegenbeispiel.' },
    ],
  },
}
/** Eine Rechnung im Satz wird nie getrennt */
const fest = (x: string) => x.replace(/ ([⋅+−÷=]) (?=\d)/g, '\u00a0$1\u00a0')
/** Deutsch: Ohne Lektion zeigt das Plakat dieselbe Theorie an einem festen Beispiel */
const theorieBild = computed(() => props.theorie ?? plakatSaetze(props.lernziel ?? ''))
const inhalt = computed<Inhalt>(() => {
  const t = theorieBild.value
  if (t) return { titel: t.titel ?? '', satz: t.merke, chips: [], bild: 'theorie', schritte: [...t.plakat.schritte, ...(props.schluss ? [] : t.plakat.spaeter ?? [])], fehler: t.plakat.fehler }
  return INHALT[props.lernziel ?? ''] ?? INHALT['tv-2-4']
})
</script>

<template>
  <article class="lp" :class="{ 'lp--druck': druck }" :aria-label="`Lernplakat: ${inhalt.titel}`">
    <header class="lp__kopf">
      <h3 class="lp__titel">{{ inhalt.titel }}</h3>
      <p class="lp__satz"><TermText :text="inhalt.satz" /></p>
      <p v-if="inhalt.chips.length" class="lp__term"><template v-for="(c, i) in inhalt.chips" :key="i"><i v-if="c === 'für'">für</i><span v-else>{{ c }}</span></template></p>
    </header>

    <section class="lp__teil" aria-label="So geht es">
      <h4 class="lp__h">So geht es</h4>
      <div class="lp__bild">
        <div v-if="theorieBild" class="lp__theorie" :class="{ 'lp__theorie--zwei': theorieBild.plakat.bilder.length === 2 && ['latten', 'plan'].includes(theorieBild.plakat.bilder[0].bild.art) }" role="group" :aria-label="theorieBild.bildText">
          <div v-for="(x, i) in theorieBild.plakat.bilder" :key="i"><p v-if="x.name" class="lp__kname">{{ x.name }}</p><TheorieBildAnsicht :bild="x.bild" still /></div>
        </div>
        <HoelzchenReihe v-else-if="inhalt.bild === 'reihe'" :folge="{ form: 'quadrate', bis: 3, plus: 3, anzahl: true }" />
        <HoelzchenReihe v-else-if="inhalt.bild === 'gruppen'" :folge="{ form: 'quadrate', bis: 3, gruppen: true, anzahl: false }" />
        <QuadratReihe v-else-if="inhalt.bild === 'quadrate'" :seiten="[1, 2, 3, 4]" alt="Quadrate aus Plättchen mit 1, 2, 3 und 4 Plättchen pro Seite" />
        <QuadratReihe v-else-if="inhalt.bild === 'zusatz'" :seiten="[4]" :zusatz="2" alt="Ein Quadrat aus 4 mal 4 Plättchen mit 2 Zusatzreihen" />
        <div v-else-if="inhalt.bild === 'alltag'" class="lp__alltag">
          <div v-for="(x, i) in inhalt.alltag" :key="i"><p v-if="x.name" class="lp__kname">{{ x.name }}</p><AlltagErklaerungBild :bild="x.bild" fertig still /></div>
        </div>
        <div v-else-if="inhalt.bild === 'umform'" class="lp__alltag lp__umform" :class="{ 'lp__umform--zwei': inhalt.umform?.[0].bild.art === 'paar' }">
          <div v-for="(x, i) in inhalt.umform" :key="i"><p v-if="x.name" class="lp__kname">{{ x.name }}</p><UmformErklaerungBild :bild="x.bild" fertig still /></div>
        </div>
        <div v-else-if="inhalt.bild === 'recht'" class="lp__alltag lp__recht" :class="{ 'lp__umform--zwei': inhalt.recht?.length === 2 }">
          <div v-for="(x, i) in inhalt.recht" :key="i"><p v-if="x.name" class="lp__kname">{{ x.name }}</p><RechteckErklaerungBild :bild="x.bild" :fertig="!x.anfang" still /></div>
        </div>
        <div v-else-if="inhalt.folge" class="lp__theorie" role="group" aria-label="Bild aus Kästchen"><FolgeBild :bild="inhalt.folge" still /></div>
        <div v-else-if="inhalt.formel" class="lp__theorie" role="group" aria-label="Fast ein Quadrat, eine Ecke fehlt"><FormelFeld :bild="inhalt.formel" still /></div>
        <div v-else-if="inhalt.felder" class="lp__theorie" role="group" aria-label="Rechteck aus vier Feldern"><VierFeld :bild="inhalt.felder" still /></div>
        <div v-else-if="inhalt.faktor" class="lp__theorie" role="group" aria-label="Zwei gleich breite Rechtecke"><FaktorFeld :bild="inhalt.faktor" still /></div>
        <div v-else-if="inhalt.plan" class="lp__theorie lp__plan" :class="{ 'lp__theorie--zwei': inhalt.plan.length === 2 }"><RaumFeld v-for="(b, i) in inhalt.plan" :key="i" :bild="b" still /></div>
        <div v-else-if="inhalt.umstellen" class="lp__theorie"><FormelBalken :bild="inhalt.umstellen" still /></div>
        <div v-else-if="inhalt.band" class="lp__theorie" role="group" :aria-label="inhalt.band.art === 'band' ? 'Ein Band in gleich langen Stücken, einige davon sind gefärbt' : inhalt.band.art === 'paar' ? 'Zwei gleich lange Bänder in gleich grossen Stücken' : 'Franken, gleichmässig auf Kinder verteilt'"><BandBildAnsicht :bild="inhalt.band" still /></div>
        <div v-else-if="inhalt.potenz" class="lp__theorie" role="group" :aria-label="inhalt.potenz.art === 'bruch' ? 'Ein Bruch aus Karten, zwei Paare sind weg' : inhalt.potenz.art === 'ketten' ? (inhalt.potenz.pack ? 'Gleich grosse Päckchen' : 'Ketten, die zusammenhängen') : 'Eine Nachricht verbreitet sich in vier Runden'"><PotenzBild :bild="inhalt.potenz" still /></div>
        <div v-else-if="inhalt.figur" class="lp__theorie" role="group" aria-label="Figur mit angeschriebenen Seiten"><FigurFeld :bild="inhalt.figur" still /></div>
        <div v-else-if="inhalt.koerper" class="lp__theorie" role="group" aria-label="Quader aus Scheiben"><KoerperFeld :bild="inhalt.koerper" still /></div>
        <div v-else-if="inhalt.schraeg" class="lp__theorie" role="group" aria-label="Parallelogramm und Dreieck"><SchraegFeld v-for="(b, i) in inhalt.schraeg" :key="i" :bild="b" still /></div>
        <div v-else-if="inhalt.term" class="lp__theorie" role="group" aria-label="Murmeln und Säcke"><TermBild :bild="inhalt.term" still /></div>
        <div v-else-if="inhalt.bild === 'ketten'" class="lp__ketten">
          <div v-for="k in inhalt.ketten" :key="k.name" class="lp__kblock">
            <p class="lp__kname">{{ k.name }}</p>
            <ul class="lp__kette" :aria-label="`${k.name}: ${k.zahlen.join(', ')}`">
              <li v-for="(z, i) in k.zahlen" :key="i" class="lp__zahl lp__zahl--kette"><i class="lp__zuw">{{ i > 0 ? k.plus[i - 1] : '' }}</i><b>{{ z }}</b><small>Figur {{ i + 1 }}</small></li>
            </ul>
          </div>
        </div>
        <ul v-else-if="inhalt.bild === 'kette'" class="lp__kette" aria-label="4, 7, 10, 13 mit Zuwachs 3">
          <template v-for="(z, i) in [4, 7, 10, 13]" :key="z">
            <li v-if="i > 0" class="lp__plus" aria-hidden="true">+3</li>
            <li class="lp__zahl"><b>{{ z }}</b><small>Figur {{ i + 1 }}</small></li>
          </template>
        </ul>
        <SchachtelBild v-else :anzahl="3" :stifte="6" :lose="1" offen still klein />
      </div>
      <p v-if="inhalt.bildText" class="lp__unter">{{ inhalt.bildText }}</p>
      <ol class="lp__schritte">
        <li v-for="(st, i) in inhalt.schritte" :key="i"><span class="lp__nr">{{ i + 1 }}</span><p><TermText :text="st.text" /></p><b v-if="st.rechnung" class="lp__rechnung"><template v-for="(t, k) in st.rechnung.split(', ')" :key="k">{{ k ? ', ' : '' }}<span><TermText :text="t" /></span></template></b></li>
      </ol>
    </section>

    <section class="lp__achtung" aria-label="Häufige Fehler">
      <h4 class="lp__h lp__h--rot">Häufige Fehler</h4>
      <p v-for="(f, i) in inhalt.fehler" :key="i"><span class="lp__nein"><i aria-hidden="true">✗</i><TermText :text="fest(f.nein)" /></span><span class="lp__ja"><i aria-hidden="true">✓</i><TermText :text="fest(f.ja)" /></span><template v-if="f.zusatz">{{ f.zusatz }}</template></p>
    </section>

    <button v-if="!druck && !schluss" type="button" class="lp__drucken" @click="emit('drucken')">Drucken</button>
  </article>
</template>

<style scoped>
.lp { display: grid; gap: var(--abstand-4); width: 100%; max-width: 680px; margin: 0 auto; padding: var(--abstand-5) var(--abstand-4); box-sizing: border-box; border-radius: var(--radius-gross); background: var(--aufg-karte); border: 1px solid var(--aufg-chip-rand); box-shadow: var(--aufg-buehne-schatten); color: var(--aufg-frage-text); text-align: left; }
.lp__kopf { display: grid; justify-items: center; gap: var(--abstand-2); text-align: center; }
.lp__titel { margin: 0; font-size: 34px; line-height: 1.15; }
.lp__satz { margin: 0; max-width: 30em; font-size: 19px; line-height: 1.45; color: var(--aufg-text-klein); }
.lp__satz b { color: var(--aufg-gold-text); }
.lp__term { margin: var(--abstand-1) 0 0; display: flex; align-items: center; gap: 12px; font-size: 22px; font-weight: 700; }
.lp__term span { padding: 6px 18px; border-radius: var(--radius-rund); background: var(--aufg-chip-flaeche); border: 1px solid var(--aufg-gold-rand); }
.lp__term i { font-style: normal; font-weight: 500; font-size: 17px; color: var(--aufg-text-klein); }
.lp__teil, .lp__achtung { padding-top: var(--abstand-4); border-top: 1px solid var(--aufg-chip-rand); min-width: 0; }
.lp__h { margin: 0 0 var(--abstand-3); font-size: 15px; font-weight: 700; color: var(--aufg-gold-text); }
.lp__h--rot { color: var(--aufg-falsch); margin-bottom: var(--abstand-2); }
.lp__kette { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 10px 8px; }
.lp__zahl { display: grid; justify-items: center; gap: 2px; min-width: 64px; padding: 10px 8px; border-radius: var(--radius); background: var(--aufg-chip-flaeche); border: 1px solid var(--aufg-chip-rand); }
.lp__zahl b { font-size: 26px; }
.lp__zahl small { font-size: 13px; color: var(--aufg-text-klein); }
.lp__plus { font-size: 16px; font-weight: 700; color: var(--aufg-gold-text); }
.lp__ketten { display: grid; width: 100%; gap: var(--abstand-3); justify-items: center; }
.lp__zuw { font-style: normal; font-size: 14px; font-weight: 700; color: var(--aufg-gold-text); min-height: 1.2em; }
.lp__zahl--kette { min-width: 56px; }
.lp__ketten .lp__kette { flex-wrap: nowrap; gap: 6px; }
.lp--druck .lp__zuw { color: #7a4b00; }
.lp__kblock { display: grid; gap: var(--abstand-2); justify-items: center; width: 100%; }
.lp__kname { margin: 0; text-align: center; font-weight: 700; color: var(--aufg-gold-text); }
.lp__bild { display: flex; justify-content: center; margin-bottom: var(--abstand-3); }
.lp__alltag { display: grid; gap: var(--abstand-4); width: 100%; max-width: 480px; }
.lp__alltag .lp__kname { margin-bottom: var(--abstand-2); }
/* Zwei Beispiele zum Vergleichen stehen nebeneinander */
.lp__umform--zwei { grid-template-columns: repeat(2, minmax(0, 1fr)); max-width: none; }
/* Dasselbe Bild wie in der Theorie */
.lp__theorie { display: grid; gap: var(--abstand-4); width: 100%; min-width: 0; padding-bottom: var(--abstand-2); }
.lp__theorie--zwei { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.lp__theorie :deep(.th-latte), .lp__theorie :deep(.st-brett) { height: 44px; min-height: 0; }
.lp__theorie :deep(.hrr__wort) { display: none; }
.lp__theorie .lp__kname { margin-bottom: var(--abstand-2); }
.lp__schritte { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--abstand-3); }
.lp__schritte li { display: grid; grid-template-columns: 32px 1fr auto; gap: 14px; align-items: center; }
.lp__schritte p { margin: 0; font-size: 17px; line-height: 1.4; }
.lp__nr { width: 32px; height: 32px; border-radius: var(--radius-rund); display: grid; place-items: center; font-weight: 700; color: var(--farbe-kopf); background: linear-gradient(160deg, var(--aufg-chip-akzent), var(--farbe-akzent-dunkel)); }
.lp__rechnung { font-size: 20px; white-space: nowrap; }
/* Eine einzelne Rechnung wird nie getrennt */
.lp__rechnung span { white-space: nowrap; }
.lp__unter { margin: 0 0 var(--abstand-3); text-align: center; }
.lp__achtung { display: grid; gap: var(--abstand-3); }
.lp__achtung .lp__h { margin-bottom: 0; }
.lp__achtung p { margin: 0; padding-left: var(--abstand-3); border-left: 4px solid var(--aufg-falsch); font-size: 17px; line-height: 1.5; }
.lp__nein i, .lp__ja i { font-style: normal; margin-right: 8px; }
.lp__nein { display: block; color: var(--aufg-falsch); font-weight: 700; }
.lp__ja { display: block; color: var(--aufg-richtig); font-weight: 700; }
.lp__drucken { justify-self: center; min-height: 44px; padding: 0 22px; border-radius: 12px; border: 1px solid var(--aufg-chip-rand); background: transparent; color: var(--aufg-text-klein); font: inherit; font-size: 15px; font-weight: 700; }
@media (max-width: 520px) {
  .lp:not(.lp--druck) .lp__theorie--zwei { grid-template-columns: 1fr; }
  .lp:not(.lp--druck) .lp__umform--zwei { grid-template-columns: 1fr; }
  .lp { padding: var(--abstand-4) var(--abstand-3); }
  .lp__titel { font-size: 28px; }
  .lp__schritte li { grid-template-columns: 32px 1fr; align-items: start; row-gap: 2px; }
  .lp__rechnung { grid-column: 2; white-space: normal; }
  .lp__term { flex-wrap: wrap; justify-content: center; gap: 8px; font-size: 19px; }
  .lp__term span { padding: 5px 14px; }
  .lp__kette { gap: 8px 4px; }
  .lp__zahl { min-width: 46px; padding: 8px 4px; }
  .lp__zahl b { font-size: 22px; }
  .lp__zahl small { font-size: 11px; }
  .lp__plus { font-size: 14px; }
}
/* Druck: weisser Grund (spart Tinte), Farbe nur für Linien, Nummern und Zeichen. Auch in Schwarzweiss lesbar: Fehler und Richtig unterscheiden sich durch ✗ und ✓ und Fett, nicht nur durch Farbe; alle Farben sind dunkel. */
.lp--druck { max-width: none; padding: 8mm 12mm; gap: 5mm; border: 2px solid #176f60; border-radius: 6mm; background: #fff; color: #111; box-shadow: none; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.lp--druck .lp__kopf { padding-bottom: 4mm; border-bottom: 3px double #176f60; }
.lp--druck .lp__titel { font-size: 36px; letter-spacing: 0.01em; color: #111; }
.lp--druck .lp__satz { max-width: none; font-size: 19px; color: #222; }
.lp--druck .lp__satz b { color: #7a4b00; }
.lp--druck .lp__term span { background: #fff; border: 2px solid #c99a2e; }
/* Beete: Felder mit dunklem Rand, damit man sie auch in Schwarzweiss sieht */
/* Teilsätze: dunkle Rahmen und Namen, Personalform und Einleitewort weiss auf dunkel (auch in Grau gut lesbar) */
.lp--druck :deep(.tb) { --satz-haupt: #0e6b5d; --satz-neben: #6a3fa8; --verb-personalform: #a8420c; --aufg-gold-1: #7a4b00; --aufg-gold-text: #7a4b00; }
.lp--druck :deep(:is(.tb__wort--verb, .tb__wort--konj) .tb__text) { color: #fff; }
.lp--druck :deep(.bf__zahl--n) { fill: #0d5a6b; }
.lp__plan { justify-items: center; gap: 14px; --rf-hoch: 200px; --rf-mass: 1.05px; }
.lp--druck :deep(:is(.fk__stueck--a, .fk__stueck--c):not(.fk__stueck--weg)) { color: #fff; }
.lp--druck :deep(.bf__n) { stroke: #0d5a6b; stroke-width: 1.5; }
.lp--druck :deep(.bf__z) { fill: #ececec; stroke: #444; stroke-width: 1.5; }
.lp--druck :deep(.bf__text) { fill: #111; stroke: #ececec; }
.lp--druck :deep(.bf__text--n) { stroke: none; }
.lp--druck :deep(.bf__spross) { stroke: #176f60; opacity: 1; }
.lp--druck :deep(.bf__feld) { animation: none; }
.lp--druck .lp__teil, .lp--druck .lp__achtung { border-top: 0; padding-top: 0; }
.lp--druck .lp__h { margin-bottom: 3mm; padding-bottom: 1.5mm; border-bottom: 1px solid #176f60; font-size: 14px; letter-spacing: 0.16em; text-transform: uppercase; color: #176f60; }
.lp--druck .lp__h--rot { border-bottom-color: #b3001b; color: #b3001b; }
.lp--druck .lp__nr { background: #176f60; border: 0; color: #fff; }
.lp--druck .lp__schritte { gap: 0; }
.lp--druck .lp__schritte li { padding: 2mm 0; border-bottom: 1px dotted #777; }
.lp--druck .lp__schritte li:last-child { border-bottom: 0; }
.lp--druck .lp__rechnung { font-size: 22px; }
/* Bilder im Druck: nie umbrechen, etwas kleiner, damit alle Figuren in einer Zeile Platz haben */
.lp--druck .lp__bild { zoom: 0.8; }
.lp--druck .lp__bild :deep(.hrr), .lp--druck .lp__bild :deep(.qr) { flex-wrap: nowrap; }
/* Alltagsbilder im Druck: dunkle Schrift, weisser Grund, überall ein Rand (Farbflächen bleiben hell und unterscheiden sich auch in Grau) */
.lp--druck .lp__alltag { --farbe-kopf: #111; --farbe-text: #fff; }
.lp--druck .lp__alltag :deep(.ab-wert), .lp--druck .lp__alltag :deep(.ab-zettel) { border: 1.5px solid #176f60; }
.lp--druck .lp__alltag :deep(.ab-wert small), .lp--druck .lp__alltag :deep(.ab-pfeil) { color: #333; }
.lp--druck .lp__alltag :deep(.ab-balken) { border: 1px solid #111; }
/* Bilder zu «Rechtecke und Zahlentricks»: n türkis, Zahlen weiss mit dunklem Rand */
.lp--druck .lp__recht { --aufg-frage-text: #111; --aufg-text-leise: #444; --aufg-gold-text: #111; --st-einmal: #fff; --aufg-karte: #fff; --aufg-zweit-flaeche: #fff; --aufg-chip-rand: #176f60; --aufg-antwort-a-1: #176f60; --aufg-gold-rand: #444; --aufg-gold-1: #c99a2e; --farbe-kopf: #111; }
.lp--druck .lp__recht :deep(.re-balken) { border: 1.5px solid #111; }
/* Bilder zu «Terme umformen»: heller Grund, dunkle Schrift; n türkis, Zahlen hellgrau mit Rand (auch in Grau verschieden) */
.lp--druck .lp__umform { --aufg-frage-text: #111; --aufg-text-leise: #444; --aufg-gold-text: #111; --st-einmal: #fff; --st-tafel: #fff; --aufg-karte: #fff; --aufg-chip-rand: #176f60; --aufg-richtig-2: #176f60; --aufg-gold-hinter: #fff; --aufg-gold-rand: #c99a2e; --aufg-gold-1: #c99a2e; }
.lp--druck .lp__umform :deep(.ue-brett), .lp--druck .lp__umform :deep(.ue-teil), .lp--druck .lp__umform :deep(.ue-stab), .lp--druck .lp__umform :deep(.ue-seite i) { border: 1.5px solid #111; }
.lp--druck .lp__umform :deep(.ue-brett--weg) { border-style: dashed; }
.lp--druck .lp__theorie { --aufg-antwort-a-1: #176f60; --farbe-kopf: #111; --farbe-text: #fff; --aufg-frage-text: #111; --aufg-text-leise: #444; --st-einmal: #fff; --st-tafel: #fff; --aufg-karte: #fff; }
.lp--druck .lp__theorie :deep(.st-brett), .lp--druck .lp__theorie :deep(.ue-teil) { border: 1.5px solid #111; }
.lp--druck .lp__theorie :deep(.ab-wert), .lp--druck .lp__theorie :deep(.ab-zettel) { border: 1.5px solid #176f60; }
.lp--druck .lp__theorie :deep(.ab-wert small), .lp--druck .lp__theorie :deep(.ab-pfeil) { color: #333; }
.lp--druck .lp__theorie :deep(.hrr__plus), .lp--druck .lp__theorie :deep(.hrr__plus span) { color: #7a4b00; text-shadow: none; }
.lp--druck .lp__theorie :deep(.ab-balken) { border: 1px solid #111; }
.lp--druck .lp__kname { color: #111; }
.lp--druck .lp__zahl { background: #fff; border: 1.5px solid #176f60; }
.lp--druck .lp__plus { color: #7a4b00; }
.lp--druck .lp__achtung p { padding: 2.5mm 4mm; margin-bottom: 2mm; border: 1.5px solid #bbb; border-left: 4px solid #b3001b; border-radius: 3mm; break-inside: avoid; }
.lp--druck .lp__nein { color: #b3001b; font-weight: 700; }
.lp--druck .lp__ja { color: #14702f; font-weight: 700; }
.lp--druck .lp__nein i, .lp--druck .lp__ja i { display: inline-block; font-weight: 800; }
@media print { .lp { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style>
