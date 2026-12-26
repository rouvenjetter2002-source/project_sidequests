/* Die Theorie am Anfang jedes Schritts (Lektion 1 bis 4): Die Lehrperson erklärt an EINEM Bild, ein Satz pro «Weiter», dazwischen denkt das Kind mit.
   Regeln (docs/STATIONS-STANDARD.md): Jeder Schritt läuft Theorie → Erarbeiten → Üben. Die Theorie zeigt dieselbe Reihe, dieselbe Ware oder dieselben Bretter wie die erste Station danach. */
import { theorieBauplan, theorieEinfach, theorieHauptNeben, theoriePersonalform } from './lernenSaetzeTheorie'
import { hoelzchenAnzahl, hoelzchenZuwachs, type HoelzchenForm } from './hoelzchen'
import type { ErkBild } from './erklaerungKarte'
import { summeVon, zahlenReihe } from './lernenL5Beweis'
import { standTerm, trickStaende, trickWert, type BeetMass, type TrickSchritt, type TrickStand } from './lernenL5'
import type { Schritt, Station, StandWare } from './lernenL1'
import { fibo, type TurmBild } from './lernenSek2L2'
import { REGEL_NAME, REGELN, regelFolge, zuwaechse, type BogenBild } from './lernenSek2L2Regeln'
import type { WuerfelBild, WuerfelFigur } from './lernenSek2L2Wuerfel'
import { MERKSATZ_FLAECHE, MERKSATZ_FLAECHE_LEICHT } from './lernenSek2L4Flaeche'
import { felder, MERKSATZ_KLAMMERN, volleFelder, type Zwei } from './lernenSek2L5Klammer'
import { beideStuecke, langesQuadrat, merksatzQuadrat, quadratBild, quadratTerm as quadratAls, vollesQuadrat, wertBild, type Quadrat } from './lernenSek2L5Quadrat'
import { MERKSATZ_FORMELN, paarTerm, paarText, streifen, type FormelBilder } from './lernenSek2L5Formeln'
import { flaechenTerm, langeSumme, malText, seite, type FelderBild } from './felder'
import { faktorBild, MERKSATZ_FAKTOR, produkt, summe, type FaktorBild, type Paar } from './lernenSek2L5'
import { ketten, MERKSATZ_MAL } from './lernenSek3L1Mal'
import { klammer as packTerm, MERKSATZ_HOCH, packBild } from './lernenSek3L1Hoch'
import { bruch, merksatzTeilen, teilText, type BruchBild } from './lernenSek3L1Teilen'
import { kette, MERKSATZ_HOCHZAHL, nachricht, pot, type KettenBild, type KettenPaarBild, type NachrichtBild } from './lernenSek3L1'
import { ergebnis, MERKSATZ_ZUSAMMEN, nennerVon, paarBild, summeText, teilText as bruchTeil, zaehlerVon, type PaarBild, type Summe } from './lernenSek3L2Zusammen'
import { MERKSATZ_NENNER, type FrankenBild } from './lernenSek3L2Nenner'
import type { FormelBilderL3 } from './lernenSek3L3'
import type { RaumBilder } from './lernenSek3L4'
import { paareLegen, randUmQuadrat, ziffernTauschen, zweiUngeradeZahlen } from './lernenTheorieBegruenden'
import { gartenTeich, kreisFuellen, schichten, vergroessern } from './lernenTheorieRaum'
import { hinUndZurueck, korbWaage, taxiPreis, veloTour } from './lernenTheorieUmstellen'
import { bruchText, bruchWert, MERKSATZ_EINSETZEN, rechenweg, type BandBild, type BruchStation, type BruchTerm } from './lernenSek3L2'
import { gekuerzt, groesste, klebeBild, kText, MERKSATZ_KUERZEN } from './lernenSek3L2Kuerzen'
import { MERKSATZ_RAUM, quader, type KoerperBild } from './lernenSek2L4Raum'
import { dreieck as schraegDreieck, MERKSATZ_SCHRAEG, para, trapez, type SchraegBild } from './lernenSek2L4Schraeg'
import { anbau, eckeWeg, MERKSATZ_UMFANG, rechteck, teil, umfangTerm, type FigurBild } from './lernenSek2L4'
import { murmeln, saecke, type MurmelBild } from './lernenSek2L3'
import { aufgeloest, geldSchilder, klammerTerm, MERKSATZ_KLAMMER, packungBild, type PackungBild } from './lernenSek2L3Klammer'
import { geordnet, merksatzFassen, stabBild, stabTerm, type Stab, type StabBild } from './lernenSek2L3Fassen'
import { HEFT_STIFT, korbBild, MERKSATZ_ZWEI, type KorbBild } from './lernenSek2L3Zwei'
import { dreieck, type StufenBild } from './lernenSek2L2Treppe'
import { graphMax, graphPunkte, type GraphBild, type StrahlBild, type WegBild } from './lernenSek2Basis'

/** Ein Brett der Latte: «n» = lang, eine Zahl = kurzes Stück in cm */
export type TheorieBrett = 'n' | number
export type TheorieBild =
  /** Hölzchen-Figuren 1 bis «bis», Platz ist für «platz» Figuren da. neu: Die neuen Hölzchen dieser Figur leuchten. plus: zwischen den Figuren steht der Zuwachs. gruppen: Startstück grau, jede Gruppe in ihrer Farbe */
  | { art: 'hoelzchen'; form: HoelzchenForm; bis: number; platz: number; neu?: number; plus?: boolean; anzahl?: boolean; dran?: number; gruppen?: boolean }
  | { art: 'plaettchen'; s: number; k: number; bis: number; platz: number; dran?: number; leuchte?: 'start' | 'gruppen' | 'neu'; zahlen?: number[] }
  | { art: 'quadrat'; zusatz: number; bis: number; platz: number; dran?: number; leuchte?: 'rand'; zahlen?: number[] }
  /** bogen: So viele Sprünge sind bei dieser Reihe schon angeschrieben. bis: So viele Zahlen sind schon da */
  | { art: 'reihen'; reihen: { name: string; zahlen: number[]; bis: number; bogen: number; blass?: boolean }[] }
  /** Latten aus Brettern im gleichen Massstab. n: So lang ist ein langes Brett gerade (in cm) */
  | { art: 'latten'; latten: { teile: TheorieBrett[]; term: string }[]; n: number; platz: number; mass?: boolean }
  /** Gartenbeet: lang 0 = alle Längen sind bekannt. platz: Breite der Zeichnung in Metern */
  | { art: 'beet'; beet: BeetMass; platz: number; hell?: 'feld' | 'reihe' | 'plus'; /** Hier geteilt; texte: Flächen in den Teilen */ luecke?: number; texte?: string[] }
  /** Zahlentrick als Tabelle: werte = Zwischenergebnisse für eine Zahl, bilder/terme = so viele Zeilen sind gefüllt */
  | { art: 'trick'; schritte: TrickSchritt[]; werte: string[]; bilder: number; terme: number; hell?: number }
  /** Summanden untereinander: eine Reihe pro Zahl. kugeln = so liegen die einzelnen Kugeln, da = so viele Reihen sind gefüllt */
  | { art: 'summanden'; teile: TrickStand[]; kugeln: number[]; da: number; werte?: string[]; hell?: number }
  /** Reihe aus Plättchen (Figur 1 bis 3) über ihrer Tabelle. zahlen: diese Figuren haben schon eine Zahl. boegen: Sprünge von – bis, bogenText darauf. ohneFiguren: Die Figuren sind weg, ihr Platz bleibt */
  | { art: 'tabelle'; s: number; k: number; spalten: number; zahlen: number[]; hell?: number[]; boegen?: [number, number]; bogenText?: string; ohneFiguren?: boolean; /** Plakat: ohne Platz für die Figuren */ knapp?: boolean }
  /** Strahl mit Figurnummern: Ein Punkt springt von Figur zu Figur */
  | ({ art: 'strahl' } & StrahlBild)
  /** Weg von der Figurnummer zur Anzahl Plättchen und zurück */
  | WegBild
  /** Graph aus Punkten */
  | GraphBild
  /** Türme aus Kästchen: Folgen, bei denen nicht immer gleich viel dazukommt */
  | TurmBild
  /** Treppe aus Kästchen, auf Wunsch mit einer zweiten, gleichen Treppe */
  | StufenBild
  /** Folgen aus Zahlenkarten, darüber Bögen mit dem Zuwachs */
  | BogenBild
  /** Würfel aus Kleinwürfeln */
  | WuerfelBild
  /** Einzelne Murmeln und Säcke mit gleich vielen Murmeln */
  | MurmelBild | KorbBild | StabBild | PackungBild
  /** Figur mit rechten Winkeln und angeschriebenen Seiten */
  | FigurBild
  /** Zwei gleich breite Rechtecke */
  | FaktorBild
  /** Eine Nachricht verbreitet sich, eine Kette aus Karten */
  | NachrichtBild | BandBild | PaarBild | FrankenBild | KettenBild | KettenPaarBild | BruchBild
  /** Zwei gleich lange Balken für eine Formel, Kette mit Rückweg, Formeln in Zeilen */
  | FormelBilderL3
  /** Flächen und Körper aus Formen, Terme in Zeilen */
  | RaumBilder
  /** Rechteck aus vier Feldern */
  | FelderBild
  /** Formeln mit Minus: Streifen umlegen, Ecke fehlt */
  | FormelBilder
  /** Quader aus Würfeln */
  | KoerperBild
  /** Parallelogramm, Dreieck oder Trapez */
  | SchraegBild
  /** Bilder aus den Erklärungen: Kassenzettel, Maschine, Balken, Pakete */
  | { art: 'erk'; bild: ErkBild; fertig?: boolean }

export interface TheorieFrage { vor: string; nach: string; art: 'zahl' | 'term' | 'wort'; /** Bei «term»: eine Formel mit mehreren Buchstaben, auch mit : */ formel?: boolean; richtig: string; tipp: string; danach: string }
export interface TheorieSchritt {
  text: string
  bild: TheorieBild
  /** Rechnungen unter dem Bild (wie an der Wandtafel): Was einmal dasteht, bleibt stehen */
  tafel?: string[]
  frage?: TheorieFrage
  /** Nach der richtigen Antwort: So sieht das Bild und die Tafel aus */
  geloest?: { bild?: TheorieBild; tafel?: string[] }
}
/** Das Plakat gehört zur Theorie: dieselbe Reihe, dieselben Zahlen, dasselbe Bild. Es steht am Schluss der Theorie und später bei den Zusammenfassungen */
export interface TheoriePlakat {
  bilder: { name?: string; bild: TheorieBild }[]
  schritte: { text: string; rechnung?: string }[]
  /** Kommt erst in den Übungen dazu: steht nur auf dem Plakat zum Nachschlagen, noch nicht am Schluss der Theorie */
  spaeter?: { text: string; rechnung?: string }[]
  fehler: { nein: string; ja: string }[]
}
export interface Theorie { bildText: string; schritte: TheorieSchritt[]; merke: string; plakat: TheoriePlakat; /** Überschrift des Plakats: der Name des Schritts */ titel?: string }
export type Phase = 'theorie' | 'erarbeiten' | 'ueben'

const zahl = (vor: string, richtig: number, nach: string, tipp: string, danach: string): TheorieFrage => ({ vor, nach, art: 'zahl', richtig: String(richtig), tipp, danach })
const term = (vor: string, richtig: string, nach: string, tipp: string, danach: string): TheorieFrage => ({ vor, nach, art: 'term', richtig, tipp, danach })
const kn = (k: number) => (k === 1 ? 'n' : `${k}n`)

/* ---------- Lektion 1 ---------- */
function reiheAusHoelzchen(form: HoelzchenForm): Theorie {
  const z = hoelzchenZuwachs(form), A = (n: number) => hoelzchenAnzahl(form, n)
  const b = { art: 'hoelzchen' as const, form, platz: 4 }
  return {
    bildText: 'Eine Reihe aus Hölzchen, Figur 1 bis Figur 4',
    schritte: [
      { text: 'Das ist eine Figur aus Hölzchen. Sie ist die erste, darum heisst sie Figur 1.', bild: { ...b, bis: 1 } },
      { text: 'Nach Figur 1 kommen Figur 2 und Figur 3. Zusammen nennt man das eine Reihe.', bild: { ...b, bis: 3 } },
      { text: 'Vergleiche Figur 1 und Figur 2. Die neuen Hölzchen leuchten.', bild: { ...b, bis: 3, neu: 2, dran: 2 } },
      { text: 'Jetzt vergleichst du Figur 2 und Figur 3.', bild: { ...b, bis: 3, neu: 3, dran: 3 }, frage: zahl('Neu dazu kommen ', z, ' Hölzchen.', 'Zähle bei Figur 3 nur die Hölzchen, die leuchten.', `Ja, es kommen ${z} Hölzchen dazu.`) },
      { text: 'Es kommen jedes Mal gleich viele dazu. Diese Zahl heisst Zuwachs.', bild: { ...b, bis: 3, plus: true }, tafel: [`Zuwachs: ${z}`] },
      { text: `Figur 3 hat ${A(3)} Hölzchen. Figur 4 fehlt noch, aber du kannst sie schon berechnen.`, bild: { ...b, bis: 3, plus: true, anzahl: true }, tafel: [`Zuwachs: ${z}`],
        frage: zahl('Figur 4 hat ', A(4), ' Hölzchen.', `Von Figur 3 zu Figur 4 kommt der Zuwachs dazu. Rechne ${A(3)} + ${z}.`, `Genau, ${A(3)} + ${z} = ${A(4)}.`),
        geloest: { bild: { ...b, bis: 4, plus: true, anzahl: true, neu: 4 }, tafel: [`Zuwachs: ${z}`, `Figur 4: ${A(3)} + ${z} = ${A(4)}`] } },
    ],
    merke: 'Eine Reihe wächst immer gleich weiter. Der Zuwachs sagt, wie viel bei jeder neuen Figur dazukommt.',
    plakat: {
      bilder: [{ bild: { ...b, bis: 4, plus: true, anzahl: true } }],
      schritte: [
        { text: 'Zähle die Hölzchen jeder Figur.', rechnung: `${A(1)}, ${A(2)}, ${A(3)}` },
        { text: 'Vergleiche zwei Figuren nebeneinander. Das Neue ist der Zuwachs.', rechnung: `${A(3)} − ${A(2)} = ${z}` },
        { text: 'Für die nächste Figur zählst du den Zuwachs dazu.', rechnung: `${A(3)} + ${z} = ${A(4)}` },
      ],
      fehler: [
        { nein: 'Die Zahl von Figur 1 als Zuwachs nehmen.', ja: `Der Zuwachs ist nur das Neue. Hier sind es ${z} Hölzchen.` },
        { nein: 'Figur 1 mit Figur 3 vergleichen.', ja: `Dann ist der Zuwachs zweimal dabei: ${A(3)} − ${A(1)} = ${2 * z}. Vergleiche Figuren, die nebeneinander stehen.` },
      ],
    },
  }
}

function startUndZuwachs(s: number, k: number): Theorie {
  const A = (n: number) => s + k * n
  const b = { art: 'plaettchen' as const, s, k, platz: 4, bis: 3 }
  return {
    bildText: 'Eine Reihe aus Plättchen, Figur 1 bis Figur 4',
    schritte: [
      { text: 'Diese Reihe besteht aus Plättchen. Du siehst Figur 1, Figur 2 und Figur 3.', bild: b },
      { text: s === 1 ? 'Das graue Plättchen liegt in jeder Figur. Es heisst Startstück.' : `Die ${s} grauen Plättchen liegen in jeder Figur. Sie heissen Startstück.`, bild: { ...b, leuchte: 'start' }, tafel: [`Startstück: ${s}`] },
      { text: 'Die türkisen Plättchen liegen in Spalten. Bei jeder neuen Figur kommt eine Spalte dazu.', bild: { ...b, leuchte: 'neu' }, tafel: [`Startstück: ${s}`] },
      { text: 'Schau die neue Spalte bei Figur 3 an.', bild: { ...b, leuchte: 'neu', dran: 3 }, tafel: [`Startstück: ${s}`],
        frage: zahl('In einer Spalte liegen ', k, ' Plättchen.', 'Zähle nur die leuchtende Spalte, von unten nach oben.', `Ja. Der Zuwachs ist ${k}.`), geloest: { tafel: [`Startstück: ${s}`, `Zuwachs: ${k}`] } },
      { text: `Figur 3 hat ${A(3)} Plättchen. Jetzt überlegst du dir Figur 4.`, bild: { ...b, zahlen: [3] }, tafel: [`Startstück: ${s}`, `Zuwachs: ${k}`],
        frage: zahl('Figur 4 hat ', A(4), ' Plättchen.', `Es kommt eine Spalte dazu. Rechne ${A(3)} + ${k}.`, `Genau, ${A(3)} + ${k} = ${A(4)}.`), geloest: { bild: { ...b, bis: 4, zahlen: [3, 4], leuchte: 'neu', dran: 4 } } },
    ],
    merke: 'Das Startstück bleibt in jeder Figur gleich. Der Zuwachs kommt bei jeder neuen Figur dazu.',
    plakat: {
      bilder: [{ bild: { ...b, bis: 4, zahlen: [1, 2, 3, 4] } }],
      schritte: [
        { text: 'Was bleibt in jeder Figur gleich? Das ist das Startstück.', rechnung: String(s) },
        { text: 'Was kommt bei jeder neuen Figur dazu? Das ist der Zuwachs.', rechnung: `+${k}` },
        { text: 'Für die nächste Figur zählst du den Zuwachs dazu.', rechnung: `${A(3)} + ${k} = ${A(4)}` },
      ],
      fehler: [
        { nein: 'Das Startstück bei jeder Figur nochmals dazuzählen.', ja: `Es ist schon da. Neu kommen nur ${k} Plättchen dazu.` },
        { nein: 'Die ganze Figur 1 als Startstück nehmen.', ja: `Figur 1 hat ${A(1)} Plättchen. Zum Startstück gehört nur, was grau ist: ${s}.` },
      ],
    },
  }
}

/** Bild der ersten Station: Hölzchen (leicht) oder Plättchen */
type Reihe = { E: string; A: (n: number) => number; z: number; s: number; bild: (x: { bis: number; zahlen?: number[]; dran?: number; leuchte?: 'start' | 'gruppen' | 'neu'; plus?: boolean; gruppen?: boolean }) => TheorieBild }
/** platz: So viele Figuren kommen in der Theorie vor */
function reiheVon(st: Station, platz: number): Reihe {
  const b = st.regel!.bild
  if (b.art === 'hoelzchen') {
    const z = hoelzchenZuwachs(b.form), A = (n: number) => hoelzchenAnzahl(b.form, n)
    return { E: 'Hölzchen', A, z, s: A(1) - z, bild: (x) => ({ art: 'hoelzchen', form: b.form, platz, bis: x.bis, dran: x.dran, plus: x.plus, anzahl: !!x.zahlen, neu: x.leuchte === 'neu' ? x.dran : undefined, gruppen: x.gruppen }) }
  }
  if (b.art !== 'plaettchen') throw new Error('Die Theorie braucht ein Bild mit Figuren')
  return { E: 'Plättchen', A: (n) => b.s + b.k * n, z: b.k, s: b.s, bild: (x) => ({ art: 'plaettchen', s: b.s, k: b.k, platz, bis: x.bis, dran: x.dran, leuchte: x.leuchte, zahlen: x.zahlen }) }
}

function regelFinden({ E, A, z, bild }: Reihe): Theorie {
  const v = `Von Figur 1 zu Figur 2: ${A(2)} − ${A(1)} = ${z}`, w = `Von Figur 2 zu Figur 3: ${A(3)} − ${A(2)} = ${z}`, regel = `Regel: Es kommen immer ${z} dazu.`
  const alle = [1, 2, 3]
  return {
    bildText: `Eine Reihe aus ${E}, Figur 1 bis Figur 4`,
    schritte: [
      { text: `Hier siehst du eine Reihe aus ${E}. Du möchtest jemandem erklären, wie sie wächst.`, bild: bild({ bis: 3 }) },
      { text: `Zuerst zählst du, wie viele ${E} jede Figur hat.`, bild: bild({ bis: 3, zahlen: alle }) },
      { text: 'Dann vergleichst du zwei Figuren nebeneinander. Du rechnest die grössere Zahl minus die kleinere.', bild: bild({ bis: 3, zahlen: alle, dran: 2, leuchte: 'neu' }), tafel: [v] },
      { text: 'Mach dasselbe mit Figur 2 und Figur 3.', bild: bild({ bis: 3, zahlen: alle, dran: 3, leuchte: 'neu' }), tafel: [v],
        frage: zahl(`${A(3)} − ${A(2)} = `, z, '', `Wie viele ${E} hat Figur 3 mehr als Figur 2?`, `Richtig, es sind wieder ${z}.`), geloest: { tafel: [v, w] } },
      { text: `Beide Male sind es ${z}. Das ist die Regel dieser Reihe.`, bild: bild({ bis: 3, zahlen: alle, plus: true }), tafel: [v, w, regel] },
      { text: 'Mit der Regel findest du auch Figuren, die du nicht siehst.', bild: bild({ bis: 3, zahlen: alle, plus: true }), tafel: [v, w, regel],
        frage: zahl(`Figur 4 hat `, A(4), ` ${E}.`, `Figur 3 hat ${A(3)} ${E}. Wende die Regel an.`, `Genau, ${A(3)} + ${z} = ${A(4)}.`), geloest: { bild: bild({ bis: 4, zahlen: [1, 2, 3, 4], plus: true }) } },
    ],
    merke: 'Die Regel sagt, wie viel von Figur zu Figur dazukommt. Du findest sie, wenn du zwei Zahlen nebeneinander vergleichst.',
    plakat: {
      bilder: [{ bild: bild({ bis: 4, zahlen: [1, 2, 3, 4], plus: true }) }],
      schritte: [
        { text: `Zähle, wie viele ${E} jede Figur hat.`, rechnung: `${A(1)}, ${A(2)}, ${A(3)}` },
        { text: 'Rechne die grössere Zahl minus die kleinere.', rechnung: `${A(2)} − ${A(1)} = ${z}` },
        { text: 'Prüfe, ob es bei den nächsten Figuren gleich ist.', rechnung: `${A(3)} − ${A(2)} = ${z}` },
        { text: 'Mit der Regel findest du die nächste Figur.', rechnung: `${A(3)} + ${z} = ${A(4)}` },
      ],
      spaeter: [{ text: 'Rückwärts nimmst du den Zuwachs wieder weg.', rechnung: `${A(4)} − ${z} = ${A(3)}` }],
      fehler: [
        { nein: 'Nur einmal rechnen.', ja: 'Prüfe mindestens zwei Schritte. Erst dann weisst du, ob es immer gleich viel ist.' },
        { nein: 'Figur 1 mit Figur 3 vergleichen.', ja: `Dann ist der Zuwachs zweimal dabei: ${A(3)} − ${A(1)} = ${2 * z}. Vergleiche Figuren, die nebeneinander stehen.` },
      ],
    },
  }
}

function vomBildZumTerm({ E, A, z, s, bild }: Reihe, weit: number): Theorie {
  const f = (n: number) => `Figur ${n}: ${s} + ${n} ⋅ ${z}`
  const T = `${kn(z)}+${s}`
  const gruppe = E === 'Hölzchen' ? 'Gruppe' : 'Spalte', gruppen = `${gruppe}n`
  return {
    bildText: `Eine Reihe aus ${E}, darunter entsteht der Term`,
    schritte: [
      { text: `Du möchtest wissen, wie viele ${E} Figur ${weit} hat. Zeichnen dauert zu lange.`, bild: bild({ bis: 3, gruppen: true }) },
      { text: 'Darum suchst du eine Rechnung, die zu jeder Figur passt.', bild: bild({ bis: 3, gruppen: true }) },
      { text: `Figur 1 hat das Startstück ${s} und 1 ${gruppe} mit ${z} ${E}.`, bild: bild({ bis: 3, dran: 1, gruppen: true }), tafel: [f(1)] },
      { text: `Figur 2 hat dasselbe Startstück und 2 ${gruppen}.`, bild: bild({ bis: 3, dran: 2, gruppen: true }), tafel: [f(1), f(2)] },
      { text: 'Jetzt kommt Figur 3.', bild: bild({ bis: 3, dran: 3, gruppen: true }), tafel: [f(1), f(2)],
        frage: zahl(`Figur 3: ${s} + `, 3, ` ⋅ ${z}`, `Wie viele ${gruppen} hat Figur 3?`, 'Ja. Es sind so viele wie die Figurnummer.'), geloest: { tafel: [f(1), f(2), f(3)] } },
      { text: 'Vergleiche die drei Rechnungen. Nur eine Zahl ändert sich: die Figurnummer.', bild: bild({ bis: 3, gruppen: true }), tafel: [f(1), f(2), f(3)] },
      { text: 'Für die Figurnummer schreibst du den Buchstaben n. Dann gilt die Rechnung für jede Figur.', bild: bild({ bis: 3, gruppen: true }), tafel: [f(1), f(2), f(3), `Figur n: ${s} + ${kn(z)}`] },
      { text: `Meistens schreibt man den Teil mit n zuerst: ${T}. Das ist der Term dieser Reihe.`, bild: bild({ bis: 3, gruppen: true }), tafel: [f(1), f(2), f(3), `Term: ${T}`] },
      { text: `Jetzt kannst du Figur ${weit} berechnen. Du setzt ${weit} für n ein.`, bild: bild({ bis: 3, gruppen: true }), tafel: [f(1), f(2), f(3), `Term: ${T}`],
        frage: zahl(`${z} ⋅ ${weit} + ${s} = `, A(weit), '', 'Rechne zuerst ⋅, danach +.', `Figur ${weit} hat ${A(weit)} ${E}, ganz ohne Zeichnen.`) },
    ],
    merke: 'Ein Term ist eine Rechnung für jede Figur. Die Zahl vor dem n ist der Zuwachs, die Zahl ohne n ist das Startstück.',
    plakat: {
      bilder: [{ bild: bild({ bis: 3, gruppen: true }) }],
      schritte: [
        { text: 'Was ist in jeder Figur gleich? Das ist das Startstück.', rechnung: String(s) },
        { text: `Wie viele ${gruppen} hat die Figur? So viele wie die Figurnummer.`, rechnung: f(3) },
        { text: 'Für die Figurnummer schreibst du n. Der Teil mit n steht zuerst.', rechnung: T },
        { text: `Setze für n eine Zahl ein, zum Beispiel ${weit}.`, rechnung: `${z} ⋅ ${weit} + ${s} = ${A(weit)}` },
      ],
      fehler: [
        { nein: `Figur 1 als Startstück nehmen: ${kn(z)}+${A(1)}.`, ja: `Dann hätte Figur 1 schon ${z + A(1)} ${E}. Es sind aber nur ${A(1)}.` },
        s === z
          ? { nein: `Alles zu ${kn(z + s)} zusammenzählen.`, ja: 'Dann käme auch das Startstück bei jeder Figur neu dazu.' }
          : { nein: `Die Zahlen vertauschen: ${kn(s)}+${z}.`, ja: `Vor dem n steht der Zuwachs, allein steht das Startstück: ${T}.` },
      ],
    },
  }
}

function einsetzen({ E, A, z, s, bild }: Reihe): Theorie {
  const T = `Term: ${kn(z)}+${s}`, e = (n: number) => `Figur ${n}: ${z} ⋅ ${n} + ${s}`
  return {
    bildText: `Eine Reihe aus ${E} mit ihrem Term`,
    schritte: [
      { text: `Zu dieser Reihe gehört der Term ${kn(z)}+${s}. Er sagt, wie viele ${E} eine Figur hat.`, bild: bild({ bis: 3 }), tafel: [T] },
      { text: 'Das n hält den Platz frei für eine Zahl. An diese Stelle kommt die Figurnummer.', bild: bild({ bis: 3 }), tafel: [T] },
      { text: `Für Figur 2 schreibst du 2 statt n. Zwischen ${z} und 2 kommt ein Malzeichen.`, bild: bild({ bis: 3, dran: 2 }), tafel: [T, e(2)] },
      { text: 'Rechne zuerst ⋅, danach +.', bild: bild({ bis: 3, dran: 2 }), tafel: [T, e(2)],
        frage: zahl(`${z} ⋅ 2 + ${s} = `, A(2), '', `Rechne zuerst ${z} ⋅ 2. Zähle danach ${s} dazu.`, `Zähle im Bild nach: Figur 2 hat ${A(2)} ${E}.`), geloest: { bild: bild({ bis: 3, dran: 2, zahlen: [2] }), tafel: [T, `${e(2)} = ${A(2)}`] } },
      { text: 'Das Gleiche machst du mit Figur 3.', bild: bild({ bis: 3, dran: 3, zahlen: [2] }), tafel: [T, `${e(2)} = ${A(2)}`],
        frage: zahl(`Aus ${kn(z)}+${s} wird ${z} ⋅ 3 + ${s} = `, A(3), '', `Rechne zuerst ${z} ⋅ 3. Zähle danach ${s} dazu.`, `Stimmt, Figur 3 hat ${A(3)} ${E}.`), geloest: { bild: bild({ bis: 3, zahlen: [2, 3] }), tafel: [T, `${e(2)} = ${A(2)}`, `${e(3)} = ${A(3)}`] } },
    ],
    merke: 'Einsetzen heisst: Du schreibst eine Zahl an die Stelle von n. Dann rechnest du zuerst ⋅ und danach +.',
    plakat: {
      bilder: [{ bild: bild({ bis: 3, zahlen: [1, 2, 3] }) }],
      schritte: [
        { text: `Schreibe die Figurnummer an die Stelle von n, zum Beispiel 3. Aus ${kn(z)}+${s} wird:`, rechnung: `${z} ⋅ 3 + ${s}` },
        { text: 'Rechne zuerst ⋅.', rechnung: `${z} ⋅ 3 = ${3 * z}` },
        { text: 'Zähle danach das Startstück dazu.', rechnung: `${3 * z} + ${s} = ${A(3)}` },
      ],
      spaeter: [{ text: `Welche Figur hat ${A(5)} ${E}? Zieh zuerst das Startstück ab, dann teile.`, rechnung: `${A(5)} − ${s} = ${5 * z}, ${5 * z} ÷ ${z} = 5` }],
      fehler: [
        { nein: `Aus ${kn(z)} bei n = 3 die Zahl ${z}3 machen.`, ja: `${kn(z)} heisst ${z} mal n. Du rechnest ${z} ⋅ 3 = ${3 * z}.` },
        { nein: `Zuerst 3 + ${s} rechnen.`, ja: `Zuerst kommt ⋅, danach +: ${z} ⋅ 3 + ${s} = ${A(3)}.` },
      ],
    },
  }
}

/* ---------- Lektion 2 ---------- */
const Q = { art: 'quadrat' as const, zusatz: 0, platz: 4 }
const quadrateWachsen: Theorie = {
  bildText: 'Quadrate aus Plättchen, Figur 1 bis Figur 4',
  schritte: [
    { text: 'Hier siehst du drei Figuren aus Plättchen. Jede Figur ist ein Quadrat.', bild: { ...Q, bis: 3 } },
    { text: 'Figur 3 hat 3 Reihen. In jeder Reihe liegen 3 Plättchen.', bild: { ...Q, bis: 3, dran: 3 },
      frage: zahl('3 ⋅ 3 = ', 9, ' Plättchen', 'Rechne 3 + 3 + 3.', 'Genau. So musst du nicht einzeln zählen.'), geloest: { bild: { ...Q, bis: 3, dran: 3, zahlen: [3] }, tafel: ['Figur 3: 3 ⋅ 3 = 9'] } },
    { text: 'Jetzt schaust du, was dazukommt. Bei Figur 2 sind 3 Plättchen neu. Sie liegen am Rand.', bild: { ...Q, bis: 3, dran: 2, leuchte: 'rand' }, tafel: ['Figur 3: 3 ⋅ 3 = 9', 'Zuwachs: + 3'] },
    { text: 'Bei Figur 3 leuchtet der neue Rand.', bild: { ...Q, bis: 3, dran: 3, leuchte: 'rand' }, tafel: ['Figur 3: 3 ⋅ 3 = 9', 'Zuwachs: + 3'],
      frage: zahl('Neu dazu kommen ', 5, ' Plättchen.', 'Zähle nur die leuchtenden Plättchen. Die Ecke zählt nur einmal.', 'Ja. Zuerst kamen 3 dazu, jetzt 5.'), geloest: { tafel: ['Figur 3: 3 ⋅ 3 = 9', 'Zuwachs: + 3, + 5'] } },
    { text: 'Der Zuwachs bleibt also nicht gleich. Er wird jedes Mal um 2 grösser.', bild: { ...Q, bis: 3, leuchte: 'rand' }, tafel: ['Figur 3: 3 ⋅ 3 = 9', 'Zuwachs: + 3, + 5'],
      frage: zahl('Bei Figur 4 kommen ', 7, ' Plättchen dazu.', 'Der letzte Zuwachs war 5. Der nächste ist um 2 grösser.', 'Genau. Der neue Rand von Figur 4 hat 7 Plättchen.'), geloest: { bild: { ...Q, bis: 4, leuchte: 'rand', dran: 4 }, tafel: ['Figur 3: 3 ⋅ 3 = 9', 'Zuwachs: + 3, + 5, + 7'] } },
  ],
  merke: 'Ein Quadrat rechnest du so: Reihen ⋅ Plättchen pro Reihe. Der Zuwachs wird bei jeder Figur um 2 grösser.',
  plakat: {
    bilder: [{ bild: { ...Q, bis: 4, zahlen: [1, 2, 3, 4], leuchte: 'rand' } }],
    schritte: [
      { text: 'Rechne Reihen ⋅ Plättchen pro Reihe.', rechnung: '3 ⋅ 3 = 9' },
      { text: 'Vergleiche zwei Figuren nebeneinander. Das Neue ist der Zuwachs.', rechnung: '9 − 4 = 5' },
      { text: 'Der Zuwachs wird jedes Mal um 2 grösser.', rechnung: '+3, +5, +7' },
      { text: 'Zähle ihn zur letzten Figur.', rechnung: '9 + 7 = 16' },
    ],
    fehler: [
      { nein: 'Immer denselben Zuwachs dazuzählen.', ja: 'Der neue Rand wird jedes Mal länger: 3, 5, 7, 9.' },
      { nein: 'Die Ecke beim neuen Rand zweimal zählen.', ja: 'Sie gehört nur einmal dazu. Bei Figur 3 kommen 5 dazu, nicht 6.' },
    ],
  },
}
const quadratTerm: Theorie = {
  bildText: 'Quadrate aus Plättchen, darunter entsteht der Term',
  schritte: [
    { text: 'Das sind die Quadrate aus Schritt 1. Jetzt suchst du einen Term für jede Figur.', bild: { ...Q, bis: 4 } },
    { text: 'Figur 2 hat 2 Reihen mit je 2 Plättchen.', bild: { ...Q, bis: 4, dran: 2 }, tafel: ['Figur 2: 2 ⋅ 2'] },
    { text: 'Figur 3 hat 3 Reihen mit je 3 Plättchen.', bild: { ...Q, bis: 4, dran: 3 }, tafel: ['Figur 2: 2 ⋅ 2', 'Figur 3: 3 ⋅ 3'] },
    { text: 'Jetzt kommt Figur 4.', bild: { ...Q, bis: 4, dran: 4 }, tafel: ['Figur 2: 2 ⋅ 2', 'Figur 3: 3 ⋅ 3'],
      frage: zahl('Figur 4: 4 ⋅ ', 4, '', 'Wie viele Plättchen liegen in einer Reihe von Figur 4?', 'Ja. Beide Zahlen sind die Figurnummer.'), geloest: { tafel: ['Figur 2: 2 ⋅ 2', 'Figur 3: 3 ⋅ 3', 'Figur 4: 4 ⋅ 4'] } },
    { text: 'Figur n hat darum n Reihen mit je n Plättchen. Das ist n mal n.', bild: { ...Q, bis: 4 }, tafel: ['Figur 2: 2 ⋅ 2', 'Figur 3: 3 ⋅ 3', 'Figur 4: 4 ⋅ 4', 'Figur n: n mal n'] },
    { text: 'Kurz schreibt man n². Man sagt «n hoch 2» oder «n im Quadrat».', bild: { ...Q, bis: 4 }, tafel: ['Figur 2: 2 ⋅ 2 = 2²', 'Figur 3: 3 ⋅ 3 = 3²', 'Figur 4: 4 ⋅ 4 = 4²', 'Figur n: n²'] },
    { text: 'Mit dem Term findest du jede Figur, auch Figur 10.', bild: { ...Q, bis: 4 }, tafel: ['Figur 2: 2 ⋅ 2 = 2²', 'Figur 3: 3 ⋅ 3 = 3²', 'Figur 4: 4 ⋅ 4 = 4²', 'Figur n: n²'],
      frage: zahl('10² = ', 100, ' Plättchen', '10² heisst 10 ⋅ 10.', 'Genau, 10 ⋅ 10 = 100.') },
  ],
  merke: 'Figur n hat n² Plättchen. n² heisst n mal n.',
  plakat: {
    bilder: [{ bild: { ...Q, bis: 4, zahlen: [1, 2, 3, 4] } }],
    schritte: [
      { text: 'Wie viele Reihen hat die Figur? Wie viele Plättchen liegen in einer Reihe?', rechnung: 'Figur 4: 4 ⋅ 4' },
      { text: 'Beides ist die Figurnummer. Dafür schreibst du n.', rechnung: 'n mal n' },
      { text: 'Kurz schreibst du es mit einer Hochzahl.', rechnung: 'n²' },
      { text: 'Setze für n die Figurnummer ein.', rechnung: '10² = 10 ⋅ 10 = 100' },
    ],
    fehler: [
      { nein: 'Statt 4² die Rechnung 4 ⋅ 2 nehmen.', ja: '4² heisst 4 ⋅ 4 = 16. Die Hochzahl 2 sagt, wie oft die 4 dasteht.' },
      { nein: 'n² und 2n verwechseln.', ja: 'Bei Figur 10 ist 2n gleich 20, n² aber gleich 100.' },
    ],
  },
}
function linearQuadratisch(d: number): Theorie {
  const [A, B] = [[1, 2, 3, 4, 5].map((x) => d * x), [1, 4, 9, 16, 25]]
  const bild = (aBis: number, aB: number, bB: number, dran?: 'A' | 'B'): TheorieBild => ({ art: 'reihen', reihen: [{ name: 'Reihe A', zahlen: A, bis: aBis, bogen: aB, blass: dran === 'B' }, { name: 'Reihe B', zahlen: B, bis: 5, bogen: bB, blass: dran === 'A' }] })
  const L = 'Reihe A wächst linear.', Qu = 'Reihe B wächst quadratisch.'
  return {
    bildText: 'Zwei Zahlenreihen, über den Zahlen stehen die Sprünge',
    schritte: [
      { text: 'Hier siehst du zwei Zahlenreihen. Jede Zahl sagt, wie viele Plättchen eine Figur hat.', bild: bild(4, 0, 0) },
      { text: `Bei Reihe A kommen von Zahl zu Zahl immer ${d} dazu.`, bild: bild(4, 3, 0, 'A') },
      { text: 'Es kommt jedes Mal gleich viel dazu. Dieses Wachstum heisst linear.', bild: bild(4, 3, 0, 'A'), tafel: [L],
        frage: zahl('Die nächste Zahl von Reihe A ist ', A[4], '.', `Rechne ${A[3]} + ${d}.`, `Ja, ${A[3]} + ${d} = ${A[4]}.`), geloest: { bild: bild(5, 4, 0, 'A') } },
      { text: 'Reihe B kennst du: Das sind die Quadrate. Zuerst kommen 3 dazu, dann 5.', bild: bild(5, 4, 2, 'B'), tafel: [L] },
      { text: 'Schau den nächsten Sprung an: von 9 zu 16.', bild: bild(5, 4, 2, 'B'), tafel: [L],
        frage: zahl('Von 9 zu 16 kommen ', 7, ' dazu.', 'Rechne 16 − 9.', 'Genau: 3, 5, 7. Der Zuwachs wächst.'), geloest: { bild: bild(5, 4, 3, 'B') } },
      { text: 'Bei Reihe B wird der Zuwachs immer grösser. Dieses Wachstum heisst quadratisch.', bild: bild(5, 4, 4), tafel: [L, Qu] },
    ],
    merke: 'Linear: Es kommt jedes Mal gleich viel dazu. Quadratisch: Der Zuwachs wird bei jeder Figur grösser.',
    plakat: {
      bilder: [{ bild: bild(5, 4, 4) }],
      schritte: [
        { text: 'Rechne bei jeder Reihe Zahl minus Nachbarzahl.', rechnung: `${A[1]} − ${A[0]} = ${d}, 4 − 1 = 3` },
        { text: 'Der Zuwachs bleibt gleich: linear.', rechnung: `+${d}, +${d}, +${d}` },
        { text: 'Der Zuwachs wird immer grösser: quadratisch.', rechnung: '+3, +5, +7' },
      ],
      fehler: [
        { nein: 'Die Reihe mit den grösseren Zahlen quadratisch nennen.', ja: 'Entscheidend ist der Zuwachs, nicht die Grösse der Zahlen.' },
        { nein: 'Nur den ersten Sprung anschauen.', ja: 'Vergleiche mehrere Sprünge. Erst dann siehst du, ob der Zuwachs gleich bleibt.' },
      ],
    },
  }
}
function mitZusatz(z: number): Theorie {
  const b = { art: 'quadrat' as const, zusatz: z, bis: 3, platz: 3 }
  const eine = z === 1
  const zr = eine ? 'die Zusatzreihe' : 'die Zusatzreihen'
  const t1 = 'Quadrat: 3 ⋅ 3 = 9', t2 = `${eine ? 'Zusatzreihe' : 'Zusatzreihen'}: ${z} ⋅ 3 = ${3 * z}`, t3 = `Figur 3: 9 + ${3 * z} = ${9 + 3 * z}`, t4 = `Figur n: n²+${kn(z)}`
  return {
    bildText: `Quadrate, darunter ${eine ? 'eine farbige Zusatzreihe' : `${z} farbige Zusatzreihen`}`,
    schritte: [
      { text: eine ? 'Das sind wieder Quadrate. Neu liegt unter jedem Quadrat eine farbige Zusatzreihe.' : `Das sind wieder Quadrate. Neu liegen unter jedem Quadrat ${z} farbige Zusatzreihen.`, bild: b },
      { text: `Zähle das Quadrat und ${zr} getrennt. Das Quadrat von Figur 3 hat 3 ⋅ 3 = 9 Plättchen.`, bild: { ...b, dran: 3}, tafel: [t1] },
      { text: eine ? 'Die Zusatzreihe ist gleich breit wie das Quadrat.' : 'Jede Zusatzreihe ist gleich breit wie das Quadrat.', bild: { ...b, dran: 3}, tafel: [t1],
        frage: zahl(eine ? 'In der Zusatzreihe von Figur 3 liegen ' : `In den ${z} Zusatzreihen von Figur 3 liegen `, 3 * z, ' Plättchen.', `Jede Reihe hat 3 Plättchen. Rechne ${z} ⋅ 3.`, `Ja, ${z} ⋅ 3 = ${3 * z}.`), geloest: { tafel: [t1, t2] } },
      { text: 'Zuletzt zählst du beide Teile zusammen.', bild: { ...b, dran: 3, zahlen: [3] }, tafel: [t1, t2, t3] },
      { text: `Bei Figur n hat das Quadrat n² Plättchen. ${eine ? 'Die Zusatzreihe hat n' : `Die ${z} Zusatzreihen haben ${kn(z)}`} Plättchen.`, bild: b, tafel: [t1, t2, t3] },
      { text: `Der Term hat darum zwei Teile: n²+${kn(z)}.`, bild: b, tafel: [t1, t2, t3, t4] },
      { text: 'Prüfe den Term mit Figur 10.', bild: b, tafel: [t1, t2, t3, t4],
        frage: zahl(`10 ⋅ 10 + ${z} ⋅ 10 = `, 100 + 10 * z, '', 'Rechne zuerst beide Malrechnungen, danach +.', `Genau, 100 + ${10 * z} = ${100 + 10 * z}.`) },
    ],
    merke: 'Das Quadrat und die Zusatzreihen zählst du getrennt. Darum hat der Term zwei Teile.',
    plakat: {
      bilder: [{ bild: { ...b, zahlen: [1, 2, 3] } }],
      schritte: [
        { text: 'Rechne zuerst das Quadrat. Bei Figur n sind es n² Plättchen.', rechnung: '3 ⋅ 3 = 9' },
        { text: eine ? 'Rechne dann die Zusatzreihe. Sie hat n Plättchen.' : `Rechne dann die ${z} Zusatzreihen. Zusammen haben sie ${kn(z)} Plättchen.`, rechnung: `${z} ⋅ 3 = ${3 * z}` },
        { text: 'Zähle beide Teile zusammen.', rechnung: `9 + ${3 * z} = ${9 + 3 * z}` },
        { text: 'So heisst der Term für jede Figur.', rechnung: `n²+${kn(z)}` },
      ],
      fehler: [
        { nein: `n²+${z} schreiben.`, ja: `${eine ? 'Die' : 'Jede'} Zusatzreihe hat n Plättchen, nicht nur 1.` },
        { nein: `${z + 1}n² schreiben.`, ja: `${eine ? 'Die Zusatzreihe ist kein Quadrat. Sie hat' : 'Die Zusatzreihen sind keine Quadrate. Jede hat'} n Plättchen.` },
      ],
    },
  }
}

/* ---------- Lektion 3 ---------- */
const weiblich = (w: StandWare) => ['pizza', 'kerze', 'muetze'].includes(w.bild)
type Zeile = Extract<ErkBild, { art: 'zettel' }>['zeilen'][number]
const zettel = (w: StandWare, stueck: number, zeilen: Zeile[], fertig = false): TheorieBild => ({ art: 'erk', fertig, bild: { art: 'zettel', ware: w.bild, stueck, zeilen } })
function preisProStueck(w: StandWare): Theorie {
  const p = w.preis
  const z = (n: number, offen = false): Zeile => ({ l: `${n} ${n === 1 ? w.eins : w.viele}`, r: `${n} ⋅ ${p}`, summe: String(n * p), offen })
  const zn: Zeile = { l: `n ${w.viele}`, r: `${p}n` }
  return {
    bildText: 'Die Ware am Stand und ein Zettel mit den Preisen in Franken',
    schritte: [
      { text: `Du führst einen Stand auf dem Markt. ${weiblich(w) ? 'Eine' : 'Ein'} ${w.eins} kostet ${p} Franken.`, bild: zettel(w, 1, [z(1)]) },
      { text: `Jemand kauft 2 ${w.viele}. Du rechnest die Anzahl mal den Preis: 2 ⋅ ${p}.`, bild: zettel(w, 2, [z(1), z(2)]) },
      { text: `Jetzt möchte jemand 3 ${w.viele}.`, bild: zettel(w, 3, [z(1), z(2), z(3, true)]), frage: zahl(`3 ⋅ ${p} = `, 3 * p, ' Franken', `Jedes Stück kostet ${p} Franken. Rechne ${p} + ${p} + ${p}.`, `Richtig. Du rechnest immer Anzahl ⋅ Preis pro Stück.`), geloest: { bild: zettel(w, 3, [z(1), z(2), z(3, true)], true) } },
      { text: 'Die Anzahl ist jedes Mal anders. Darum schreibst du für die Anzahl den Buchstaben n.', bild: zettel(w, 3, [z(1), z(2), z(3)], true) },
      { text: `n ${w.viele} kosten ${p}n Franken. ${p}n ist der Term für den Preis.`, bild: zettel(w, 3, [z(1), z(2), z(3), zn], true) },
      { text: `Mit dem Term kannst du jeden Preis ausrechnen, zum Beispiel für 10 ${w.viele}.`, bild: zettel(w, 3, [z(1), z(2), z(3), zn], true), frage: zahl(`${p} ⋅ 10 = `, 10 * p, ' Franken', 'Setze 10 für n ein und rechne.', `Genau, 10 ${w.viele} kosten ${10 * p} Franken.`) },
    ],
    merke: 'Kostet jedes Stück gleich viel, rechnest du Anzahl ⋅ Preis pro Stück. Für die Anzahl steht n.',
    plakat: {
      bilder: [{ bild: zettel(w, 3, [z(1), z(2), z(3), zn], true) }],
      schritte: [
        { text: 'Suche den Preis für 1 Stück.', rechnung: `${p} Franken` },
        { text: 'Rechne Anzahl ⋅ Preis pro Stück.', rechnung: `3 ⋅ ${p} = ${3 * p}` },
        { text: 'Für die Anzahl schreibst du n.', rechnung: `${p}n` },
        { text: 'Setze für n die Anzahl ein, zum Beispiel 10.', rechnung: `${p} ⋅ 10 = ${10 * p}` },
      ],
      fehler: [
        { nein: `n+${p} schreiben.`, ja: `Dann zählt der Preis nur einmal. Man bezahlt ihn aber für jedes Stück: ${p}n.` },
        { nein: `${3 * p}n schreiben.`, ja: `${3 * p} Franken kosten 3 Stück zusammen. Vor dem n steht der Preis für 1 Stück.` },
      ],
    },
  }
}
function grundpreis(w: StandWare, g: number): Theorie {
  const p = w.preis, L: Zeile = { l: 'Lieferung', r: String(g) }
  const z = (n: number): Zeile => ({ l: `${n} ${n === 1 ? w.eins : w.viele}`, r: `${n} ⋅ ${p}`, summe: String(n * p) })
  const tot = (n: number, offen = false): Zeile => ({ l: 'Total', r: `${n * p} + ${g}`, summe: String(n * p + g), offen })
  return {
    bildText: 'Die Bestellung und ein Zettel mit den Preisen in Franken',
    schritte: [
      { text: `Dein Stand liefert jetzt auch nach Hause. Eine Lieferung kostet ${g} Franken.`, bild: zettel(w, 0, [L]) },
      { text: `Dazu kommt die Ware. ${weiblich(w) ? 'Eine' : 'Ein'} ${w.eins} kostet ${p} Franken.`, bild: zettel(w, 1, [L, z(1), tot(1)]) },
      { text: `Jemand bestellt 2 ${w.viele}. Die Lieferung bezahlt man trotzdem nur einmal.`, bild: zettel(w, 2, [L, z(2), tot(2)]) },
      { text: `Jetzt bestellt jemand 3 ${w.viele}.`, bild: zettel(w, 3, [L, z(3), tot(3, true)]), frage: zahl(`3 ⋅ ${p} + ${g} = `, 3 * p + g, ' Franken', `Rechne zuerst 3 ⋅ ${p}. Zähle die Lieferung einmal dazu.`, `Richtig, ${3 * p} + ${g} = ${3 * p + g}.`), geloest: { bild: zettel(w, 3, [L, z(3), tot(3, true)], true) } },
      { text: 'Was man nur einmal bezahlt, heisst Grundpreis. Hier ist es die Lieferung.', bild: zettel(w, 3, [L, z(3), tot(3)], true), tafel: [`Grundpreis: ${g}`] },
      { text: `Für n ${w.viele} heisst der Term ${p}n+${g}.`, bild: zettel(w, 3, [L, z(3), tot(3)], true), tafel: [`Grundpreis: ${g}`, `Term: ${p}n+${g}`] },
      { text: 'Jede Zahl im Term bedeutet etwas.', bild: zettel(w, 3, [L, z(3), tot(3)], true), tafel: [`Grundpreis: ${g}`, `Term: ${p}n+${g}`], frage: zahl('Der Preis pro Stück ist im Term die Zahl ', p, '.', 'Welche Zahl gehört zu jedem einzelnen Stück? Sie steht direkt vor dem n.', `Ja. ${p} bezahlt man für jedes Stück, ${g} nur einmal.`) },
    ],
    merke: 'Die Zahl vor dem n ist der Preis pro Stück. Die Zahl ohne n ist der Grundpreis, den man einmal bezahlt.',
    plakat: {
      bilder: [{ bild: zettel(w, 3, [L, z(3), tot(3)], true) }],
      schritte: [
        { text: 'Was bezahlt man für jedes Stück? Diese Zahl steht vor dem n.', rechnung: `${p}n` },
        { text: 'Was bezahlt man nur einmal? Das ist der Grundpreis.', rechnung: `+${g}` },
        { text: 'Schreibe beides als Term.', rechnung: `${p}n+${g}` },
        { text: 'Mache die Probe mit 3 Stück.', rechnung: `3 ⋅ ${p} + ${g} = ${3 * p + g}` },
      ],
      fehler: [
        { nein: `${p + g}n schreiben.`, ja: 'Dann bezahlt man den Grundpreis für jedes Stück neu.' },
        g === p
          ? { nein: `Nur ${p}n schreiben.`, ja: `Dann fehlt der Grundpreis. Er kommt einmal dazu: ${p}n+${g}.` }
          : { nein: `Die Zahlen vertauschen: ${g}n+${p}.`, ja: `Die ${p} bezahlt man für jedes Stück, die ${g} nur einmal.` },
      ],
    },
  }
}
function vorUndZurueck(w: StandWare, g: number): Theorie {
  const p = w.preis, [a, b] = [2, 5]
  const m = (n: number, gesucht: 0 | 1 | 2, rueck: boolean, fertig: boolean): TheorieBild => ({ art: 'erk', fertig, bild: { art: 'maschine', kaesten: rueck ? [`÷ ${p}`, `− ${g}`] : [`⋅ ${p}`, `+ ${g}`], werte: [n, n * p, n * p + g], gesucht, namen: ['Anzahl', 'Franken'], rueck } })
  const T = `Term: ${p}n+${g}`, v = `Vorwärts: ${p} ⋅ ${a} + ${g} = ${a * p + g}`, tb = b * p + g
  return {
    bildText: 'Eine Maschine rechnet von der Anzahl zum Preis und wieder zurück',
    schritte: [
      { text: `Auf dem Schild an deinem Stand steht der Term ${p}n+${g}. Er gilt für n ${w.viele} mit Lieferung.`, bild: m(a, 1, false, false), tafel: [T] },
      { text: `Jemand bestellt ${a} ${w.viele}. Die Maschine rechnet zuerst ⋅ ${p}.`, bild: m(a, 1, false, true), tafel: [T] },
      { text: `Danach zählt sie ${g} dazu.`, bild: m(a, 2, false, false), tafel: [T], frage: zahl(`${a * p} + ${g} = `, a * p + g, ' Franken', 'Zähle die Lieferung einmal dazu.', `Ja, ${a} ${w.viele} mit Lieferung kosten ${a * p + g} Franken.`), geloest: { bild: m(a, 2, false, true), tafel: [T, v] } },
      { text: `Jetzt umgekehrt: Jemand hat ${tb} Franken bezahlt. Du suchst die Anzahl.`, bild: m(b, 1, true, false), tafel: [T, v] },
      { text: 'Du gehst den Weg zurück. Zuerst nimmst du die Lieferung weg, denn sie kam zuletzt dazu.', bild: m(b, 1, true, false), tafel: [T, v], frage: zahl(`${tb} − ${g} = `, b * p, '', `Zieh den Grundpreis ${g} ab.`, `Genau. ${b * p} Franken bleiben für die Ware.`), geloest: { bild: m(b, 1, true, true) } },
      { text: `Ein Stück kostet ${p} Franken. Darum teilst du durch ${p}.`, bild: m(b, 0, true, false), tafel: [T, v], frage: zahl(`${b * p} ÷ ${p} = `, b, ` ${w.viele}`, `Wie oft passt ${p} in ${b * p}?`, `Stimmt, es waren ${b} ${w.viele}.`), geloest: { bild: m(b, 0, true, true), tafel: [T, v, `Rückwärts: (${tb} − ${g}) ÷ ${p} = ${b}`] } },
    ],
    merke: 'Vorwärts rechnest du zuerst ⋅, dann +. Rückwärts rechnest du zuerst −, dann ÷.',
    plakat: {
      bilder: [
        { name: 'Vorwärts: von der Anzahl zum Preis', bild: m(a, 2, false, true) },
        { name: 'Rückwärts: vom Preis zur Anzahl', bild: m(b, 0, true, true) },
      ],
      schritte: [
        { text: 'Vorwärts: Rechne zuerst Anzahl ⋅ Preis pro Stück.', rechnung: `${p} ⋅ ${a} = ${a * p}` },
        { text: 'Zähle danach den Grundpreis dazu.', rechnung: `${a * p} + ${g} = ${a * p + g}` },
        { text: 'Rückwärts: Zieh zuerst den Grundpreis ab.', rechnung: `${tb} − ${g} = ${b * p}` },
        { text: 'Teile danach durch den Preis pro Stück.', rechnung: `${b * p} ÷ ${p} = ${b}` },
      ],
      fehler: [
        { nein: `${tb} gleich durch ${p} teilen.`, ja: `Im Preis steckt noch die Lieferung. Zieh zuerst die ${g} ab.` },
        { nein: 'Den Grundpreis für jedes Stück dazuzählen.', ja: `Man bezahlt ihn nur einmal: ${p} ⋅ ${a} + ${g} = ${a * p + g}.` },
      ],
    },
  }
}
function zweiAngebote(viele: string, eins: string, staende: { name: string; preis: number; grund: number }[], gleich: number): Theorie {
  const [A, B] = staende
  const k = (t: typeof A, n: number) => t.preis * n + t.grund
  const r = (t: typeof A, n: number) => `${t.preis} ⋅ ${n}${t.grund ? ` + ${t.grund}` : ''}`
  const [bi, oh] = A.preis < B.preis ? [A, B] : [B, A]
  const viel = gleich + 3
  const b = (n: number, gesucht: 'a' | 'b' | undefined, fertig: boolean): TheorieBild => ({ art: 'erk', fertig, bild: { art: 'balken', a: A, b: B, n, gesucht, viele, eins } })
  const zeile = (n: number) => `${n} ${viele}: A ${k(A, n)} Fr., B ${k(B, n)} Fr.`
  return {
    bildText: 'Zwei Balken zeigen den Preis an Stand A und an Stand B',
    schritte: [
      { text: `Zwei Stände verkaufen ${viele}, aber sie rechnen verschieden. Je länger der Balken, desto teurer.`, bild: b(1, undefined, false) },
      { text: `${oh.name} hat ${oh.grund ? 'den kleineren' : 'keinen'} Grundpreis, dafür kostet jedes Stück mehr.`, bild: b(1, undefined, false) },
      { text: `Jemand möchte 2 ${viele}. Setze 2 in beide Terme ein.`, bild: b(2, 'a', false), frage: zahl(`Stand A: ${r(A, 2)} = `, k(A, 2), ' Franken', 'Rechne zuerst ⋅, danach +.', `Und Stand B: ${r(B, 2)} = ${k(B, 2)} Franken.`), geloest: { bild: b(2, undefined, true), tafel: [zeile(2)] } },
      { text: `Bei 2 ${viele} ist ${oh.name} günstiger.`, bild: b(2, undefined, true), tafel: [zeile(2)] },
      { text: `Jemand anderes möchte ${viel} ${viele}. Setze wieder in beide Terme ein.`, bild: b(viel, 'a', false), tafel: [zeile(2)], frage: zahl(`Stand A: ${r(A, viel)} = `, k(A, viel), ' Franken', 'Rechne zuerst ⋅, danach +.', `Und Stand B: ${r(B, viel)} = ${k(B, viel)} Franken.`), geloest: { bild: b(viel, undefined, true), tafel: [zeile(2), zeile(viel)] } },
      { text: `Jetzt ist ${bi.name} günstiger. Der hohe Grundpreis lohnt sich erst bei vielen Stück.`, bild: b(viel, undefined, true), tafel: [zeile(2), zeile(viel)] },
    ],
    merke: 'Setze die Anzahl in beide Terme ein und vergleiche. Welcher Stand günstiger ist, hängt von der Anzahl ab.',
    plakat: {
      bilder: [{ bild: b(2, undefined, true) }, { bild: b(viel, undefined, true) }],
      schritte: [
        { text: 'Setze die Anzahl in den ersten Term ein.', rechnung: `A: ${r(A, 2)} = ${k(A, 2)}` },
        { text: 'Setze dieselbe Anzahl in den zweiten Term ein.', rechnung: `B: ${r(B, 2)} = ${k(B, 2)}` },
        { text: `Vergleiche die Preise. Bei 2 Stück ist ${oh.name} günstiger.`, rechnung: `${Math.min(k(A, 2), k(B, 2))} < ${Math.max(k(A, 2), k(B, 2))}` },
        { text: `Bei einer anderen Anzahl prüfst du neu. Bei ${viel} Stück ist ${bi.name} günstiger.`, rechnung: `${Math.min(k(A, viel), k(B, viel))} < ${Math.max(k(A, viel), k(B, viel))}` },
      ],
      fehler: [
        { nein: 'Nur den Preis pro Stück vergleichen.', ja: 'Der Grundpreis zählt auch. Bei wenigen Stück macht er viel aus.' },
        { nein: 'Nur eine Anzahl ausprobieren.', ja: `Bei 2 und bei ${viel} Stück ist nicht derselbe Stand günstiger.` },
      ],
    },
  }
}

/* ---------- Lektion 4 ---------- */
const latte = (teile: TheorieBrett[], t: string) => ({ teile, term: t })
function laengeAlsTerm(c: number): Theorie {
  const b = (teile: TheorieBrett[], t: string, n = 7.4, mass = false): TheorieBild => ({ art: 'latten', latten: [latte(teile, t)], n, platz: 34, mass })
  return {
    bildText: 'Eine Latte aus langen Brettern und kurzen Stücken',
    schritte: [
      { text: 'In der Werkstatt liegt ein langes Brett. Du weisst nicht, wie viele Zentimeter es misst.', bild: b(['n'], '') },
      { text: 'Darum gibst du der Länge einen Namen. Sie heisst n.', bild: b(['n'], 'n') },
      { text: 'Du legst ein zweites, gleich langes Brett an. Zusammen sind sie n+n lang, kurz 2n.', bild: b(['n', 'n'], '2n') },
      { text: `Jetzt kommt ein kurzes Stück dazu. Es misst ${c} cm. Die Latte ist 2n+${c} cm lang.`, bild: b(['n', 'n', c], `2n+${c}`) },
      { text: `2n und ${c} bleiben getrennt. Du kannst sie nicht zusammenzählen, weil du n nicht kennst.`, bild: b(['n', 'n', c], `2n+${c}`) },
      { text: 'Du legst noch ein langes Brett an.', bild: b(['n', 'n', 'n', c], '?'), frage: term('Die Latte ist jetzt ', `3n+${c}`, ' cm lang.', `Zähle die langen Bretter. Die ${c} cm bleiben.`, 'Genau. Drei lange Bretter und ein kurzes Stück.'), geloest: { bild: b(['n', 'n', 'n', c], `3n+${c}`) } },
      { text: 'Nun misst jemand nach: Ein langes Brett ist 8 cm lang. Also ist n = 8.', bild: b(['n', 'n', 'n', c], `3n+${c}`, 8, true), frage: zahl(`3 ⋅ 8 + ${c} = `, 24 + c, ' cm', `Rechne zuerst 3 ⋅ 8. Zähle danach ${c} dazu.`, `Ja, die ganze Latte misst ${24 + c} cm.`), geloest: { bild: b(['n', 'n', 'n', c], `3n+${c} = ${24 + c}`, 8, true) } },
    ],
    merke: 'Eine unbekannte Länge bekommt einen Buchstaben. Gleiche Bretter zählst du, die Zentimeter kommen dazu.',
    plakat: {
      bilder: [{ bild: b(['n', 'n', 'n', c], `3n+${c}`) }],
      schritte: [
        { text: 'Zähle die langen Bretter. Jedes ist n lang.', rechnung: 'n+n+n = 3n' },
        { text: 'Zähle die Zentimeter der kurzen Stücke dazu.', rechnung: `3n+${c}` },
        { text: 'Ist n bekannt, setzt du die Zahl ein, zum Beispiel n = 8.', rechnung: `3 ⋅ 8 + ${c} = ${24 + c}` },
      ],
      fehler: [
        { nein: `Aus 3n+${c} den Term ${3 + c}n machen.`, ja: `Die ${c} sind Zentimeter, keine langen Bretter. Es bleibt 3n+${c}.` },
        { nein: 'Nur die langen Bretter zählen.', ja: `Das kurze Stück gehört auch zur Latte: 3n+${c}.` },
      ],
    },
  }
}
function gleicheTerme(c: number): Theorie {
  const oben: TheorieBrett[] = ['n', c, 'n'], unten: TheorieBrett[] = ['n', 'n', c]
  const T1 = `n+${c}+n`, T2 = `2n+${c}`
  const [x, y] = [3, 7]
  const b = (l: { teile: TheorieBrett[]; term: string }[], n: number): TheorieBild => ({ art: 'latten', latten: l, n, platz: 22, mass: true })
  const gleich = [latte(oben, T1), latte(unten, T2)], anders = [latte(unten, T2), latte(['n', 'n', 'n'], '3n')]
  return {
    bildText: 'Zwei Latten liegen übereinander',
    schritte: [
      { text: `Zwei Latten liegen übereinander. Oben liest du ${T1}, unten ${T2}. Die Terme sehen verschieden aus.`, bild: b(gleich, x) },
      { text: `Ist ein langes Brett ${x} cm lang, messen beide ${2 * x + c} cm.`, bild: b(gleich, x), tafel: [`n = ${x}: beide ${2 * x + c} cm`] },
      { text: `Jetzt sind alle langen Bretter ${y} cm lang.`, bild: b(gleich, y), tafel: [`n = ${x}: beide ${2 * x + c} cm`], frage: zahl(`Unten: 2 ⋅ ${y} + ${c} = `, 2 * y + c, ' cm', 'Rechne zuerst ⋅, danach +.', 'Oben ist es wieder gleich viel.'), geloest: { tafel: [`n = ${x}: beide ${2 * x + c} cm`, `n = ${y}: beide ${2 * y + c} cm`] } },
      { text: 'Es sind dieselben Bretter, nur anders gelegt. Darum sind die Terme für jede Zahl gleich.', bild: b(gleich, y), tafel: [`n = ${x}: beide ${2 * x + c} cm`, `n = ${y}: beide ${2 * y + c} cm`] },
      { text: `Nun liegt unten eine andere Latte: 3n. Für n = ${c} sind beide gleich lang.`, bild: b(anders, c), tafel: [`n = ${c}: beide ${3 * c} cm`] },
      { text: `Reicht das? Probiere n = ${y}. Oben sind es ${2 * y + c} cm.`, bild: b(anders, y), tafel: [`n = ${c}: beide ${3 * c} cm`], frage: zahl(`Unten: 3 ⋅ ${y} = `, 3 * y, ' cm', `Drei Bretter mit je ${y} cm.`, 'Hier sind die Latten nicht gleich lang.'), geloest: { tafel: [`n = ${c}: beide ${3 * c} cm`, `n = ${y}: ${2 * y + c} cm und ${3 * y} cm`] } },
      { text: `Die Terme sind also nicht gleich. Die Zahl ${y} zeigt es. Sie heisst Gegenbeispiel.`, bild: b(anders, y), tafel: [`n = ${c}: beide ${3 * c} cm`, `n = ${y}: ${2 * y + c} cm und ${3 * y} cm`] },
    ],
    merke: 'Zwei Terme sind gleich, wenn für jede Zahl dasselbe herauskommt. Ein einziges Gegenbeispiel zeigt, dass sie nicht gleich sind.',
    plakat: {
      bilder: [{ name: 'Für jede Zahl gleich', bild: b(gleich, y) }, { name: 'Nicht gleich', bild: b(anders, y) }],
      schritte: [
        { text: 'Setze in beide Terme dieselbe Zahl ein.', rechnung: `2 ⋅ ${c} + ${c} = ${3 * c}, 3 ⋅ ${c} = ${3 * c}` },
        { text: 'Probiere eine zweite Zahl aus. Ist es verschieden, hast du ein Gegenbeispiel.', rechnung: `2 ⋅ ${y} + ${c} = ${2 * y + c}, 3 ⋅ ${y} = ${3 * y}` },
        { text: 'Sind es dieselben Bretter, nur anders gelegt? Dann sind die Terme für jede Zahl gleich.', rechnung: `${T1} = ${T2}` },
      ],
      fehler: [
        { nein: 'Nur eine Zahl ausprobieren.', ja: `Bei n = ${c} sind 2n+${c} und 3n gleich, bei n = ${y} aber nicht.` },
        { nein: 'Terme verschieden nennen, weil sie verschieden aussehen.', ja: `${T1} und ${T2} ergeben für jede Zahl dasselbe.` },
      ],
    },
  }
}
function zusammenfassen(c: number, d: number): Theorie {
  const b = (teile: TheorieBrett[], t: string): TheorieBild => ({ art: 'latten', latten: [latte(teile, t)], n: 7.4, platz: 34 })
  const lang = `2n+${c}+n+${d}`
  const zu = `3n+${c + d}`
  return {
    bildText: 'Eine Latte, deren Bretter geordnet werden',
    schritte: [
      { text: `In der Werkstatt liegt eine Latte. Du liest die Bretter der Reihe nach: ${lang}.`, bild: b(['n', 'n', c, 'n', d], lang) },
      { text: 'Du ordnest die Bretter: zuerst die langen, dann die kurzen. Die Latte bleibt gleich lang.', bild: b(['n', 'n', 'n', c, d], `2n+n+${c}+${d}`) },
      { text: 'Zähle zuerst die langen Bretter.', bild: b(['n', 'n', 'n', c, d], `2n+n+${c}+${d}`), frage: zahl('2n+n = ', 3, 'n', 'Ein n allein ist ein langes Brett.', 'Ja, es sind 3 lange Bretter.'), geloest: { tafel: ['2n+n = 3n'] } },
      { text: 'Zähle danach die kurzen Stücke zusammen.', bild: b(['n', 'n', 'n', c, d], `2n+n+${c}+${d}`), tafel: ['2n+n = 3n'], frage: zahl(`${c} + ${d} = `, c + d, ' cm', 'Zähle nur die Zahlen zusammen.', `Zusammen ist die Latte ${zu} lang.`), geloest: { bild: b(['n', 'n', 'n', c, d], zu), tafel: ['2n+n = 3n', `${c} + ${d} = ${c + d}`] } },
      { text: `${zu} lässt sich nicht weiter verkürzen. n gehört nur zu n, eine Zahl nur zu einer Zahl.`, bild: b(['n', 'n', 'n', c, d], zu), tafel: ['2n+n = 3n', `${c} + ${d} = ${c + d}`, `${lang} = ${zu}`] },
      { text: 'Zuletzt sägst du ein langes Brett ab. Dafür schreibst du ein Minus: −n.', bild: b(['n', 'n', c, d], `${zu}−n`), tafel: ['2n+n = 3n', `${c} + ${d} = ${c + d}`, `${lang} = ${zu}`], frage: term('Übrig bleibt ', `2n+${c + d}`, '.', 'Wie viele lange Bretter sind noch da? Die kurzen Stücke bleiben.', `Genau, ${zu}−n = 2n+${c + d}.`), geloest: { bild: b(['n', 'n', c, d], `2n+${c + d}`) } },
    ],
    merke: 'n zählst du nur mit n zusammen, Zahlen nur mit Zahlen. Das Minus gehört zum Teil direkt dahinter.',
    plakat: {
      bilder: [{ name: 'Der Reihe nach', bild: b(['n', 'n', c, 'n', d], lang) }, { name: 'Geordnet', bild: b(['n', 'n', 'n', c, d], zu) }],
      schritte: [
        { text: 'Zähle alles mit n zusammen.', rechnung: '2n+n = 3n' },
        { text: 'Zähle die Zahlen zusammen.', rechnung: `${c} + ${d} = ${c + d}` },
        { text: 'Schreibe beides nebeneinander.', rechnung: zu },
        { text: 'Bei einem Minus nimmst du das weg, was direkt danach steht.', rechnung: `${zu}−n = 2n+${c + d}` },
      ],
      fehler: [
        { nein: `Aus ${zu} den Term ${3 + c + d}n machen.`, ja: `3n und ${c + d} gehören nicht zusammen. Sie bleiben nebeneinander stehen.` },
        { nein: 'Ein n allein vergessen.', ja: 'n heisst 1 langes Brett. Darum ist 2n+n = 3n.' },
      ],
    },
  }
}
function klammer(k: number, c: number, niveau: string): Theorie {
  const b = (gesucht: 'n' | 'z' | 'beide', fertig: boolean, rest = false): TheorieBild => ({ art: 'erk', fertig, bild: { art: 'umform', u: { art: 'pakete', v: 'n', k, innen: { a: 1, b: c }, gesucht, rest } } })
  const T = `${k}(n+${c})`
  return {
    bildText: 'Gleiche Pakete, darunter steht, was alles zusammen ist',
    schritte: [
      { text: `Hier stehen ${k} gleiche Pakete. In jedem liegt ein n und eine ${c}.`, bild: b('n', false, true) },
      { text: `Kurz schreibst du ${T}. In der Klammer steht der Inhalt, davor die Zahl der Pakete.`, bild: b('n', false, true), tafel: [T] },
      { text: `Du packst alles aus. Zuerst nimmst du aus jedem Paket das n. Das sind ${k}n.`, bild: b('n', true, true), tafel: [T, `Die n: ${k}n`] },
      { text: `Danach nimmst du aus jedem Paket die ${c}.`, bild: b('z', false), tafel: [T, `Die n: ${k}n`], frage: zahl(`${k} ⋅ ${c} = `, k * c, '', `Es sind ${k} Pakete, und in jedem liegt eine ${c}.`, `Ja, zusammen ${k * c}.`), geloest: { bild: b('z', true), tafel: [T, `Die n: ${k}n`, `Die Zahlen: ${k} ⋅ ${c} = ${k * c}`] } },
      { text: 'Jetzt steht alles ohne Klammer da.', bild: b('z', true), tafel: [`${T} = ${k}n+${k * c}`, `Die n: ${k}n`, `Die Zahlen: ${k} ⋅ ${c} = ${k * c}`] },
      { text: `${k}n+${c} wäre falsch. Dann hätte nur ein einziges Paket eine ${c} gehabt.`, bild: b('z', true), tafel: [`${T} = ${k}n+${k * c}`, `Die n: ${k}n`, `Die Zahlen: ${k} ⋅ ${c} = ${k * c}`] },
      { text: `Stell dir nun 10 solche Pakete vor: 10(n+${c}).`, bild: b('z', true), tafel: [`${T} = ${k}n+${k * c}`, `Die n: ${k}n`, `Die Zahlen: ${k} ⋅ ${c} = ${k * c}`], frage: term('Ohne Klammer: ', `10n+${10 * c}`, '', `Du nimmst 10-mal das n und 10-mal die ${c}.`, `Genau, 10(n+${c}) = 10n+${10 * c}.`) },
    ],
    merke: 'Die Zahl vor der Klammer gilt für jeden Teil in der Klammer.',
    plakat: {
      bilder: [{ bild: b('beide', true) }],
      schritte: [
        { text: 'Nimm die n aus allen Paketen.', rechnung: `${k} mal n = ${k}n` },
        { text: 'Nimm die Zahlen aus allen Paketen.', rechnung: `${k} ⋅ ${c} = ${k * c}` },
        { text: 'Schreibe beides ohne Klammer auf.', rechnung: `${T} = ${k}n+${k * c}` },
      ],
      spaeter: niveau === 'schwer' ? [{ text: 'Steht ein Minus vor der Klammer, nimmst du jeden Teil weg.', rechnung: '20−(n+5) = 15−n' }] : undefined,
      fehler: [
        { nein: `Aus ${T} den Term ${k}n+${c} machen.`, ja: `Die ${c} liegt in jedem Paket: ${k} ⋅ ${c} = ${k * c}.` },
        { nein: 'Zahl und Inhalt zusammenzählen.', ja: `${T} heisst: ${k}-mal der ganze Inhalt der Klammer.` },
      ],
    },
  }
}

/* ---------- Lektion 5 ---------- */
function flaecheAlsTerm(k: number, c: number): Theorie {
  /* n+c ist nie L: Sonst stünde die Antwort der letzten Frage schon an der Tafel */
  const L = k === 5 ? 6 : 5, n = [4, 6, 7, 8, 9].find((x) => x !== k && x !== c && x !== L && x + c !== L)!
  const b = (lang: number, kurz: number, hell?: 'feld' | 'reihe' | 'plus'): TheorieBild => ({ art: 'beet', beet: { breit: k, lang, kurz }, platz: Math.max(L, 3.6 + c), hell })
  const T = `${k}(n+${c})`, t1 = `Fläche: ${k} ⋅ ${L} = ${k * L}`, t2 = `Mit n: ${k}n`, t3 = `Länger: ${T}`
  return {
    bildText: 'Ein rechteckiges Gartenbeet. Links steht die Breite, oben die Länge in Metern.',
    schritte: [
      { text: `Das ist ein Gartenbeet. Es ist ${k} Meter breit und ${L} Meter lang.`, bild: b(0, L) },
      { text: 'Ein Feld ist 1 Meter breit und 1 Meter lang. Seine Fläche heisst 1 Quadratmeter.', bild: b(0, L, 'feld') },
      { text: `Das Beet hat ${k} Reihen. In jeder Reihe liegen ${L} Felder.`, bild: b(0, L, 'reihe'), frage: zahl(`${k} ⋅ ${L} = `, k * L, ' Quadratmeter', `Es sind ${k} Reihen mit je ${L} Feldern. Zähle Reihe für Reihe zusammen.`, 'Genau. Die Fläche ist Breite mal Länge.'), geloest: { bild: b(0, L), tafel: [t1] } },
      { text: 'Jetzt kennst du die Länge nicht. Du nennst sie n.', bild: b(1, 0), tafel: [t1] },
      { text: `Du rechnest gleich wie vorher: ${k} mal n. Kurz schreibst du ${k}n.`, bild: b(1, 0), tafel: [t1, t2] },
      { text: `Nun wird das Beet um ${c} Meter länger. Die ganze Länge ist jetzt n+${c}.`, bild: b(1, c, 'plus'), tafel: [t1, t2] },
      { text: `Alle ${k} Reihen werden länger. Darum rechnest du ${k} mal die ganze Länge.`, bild: b(1, c, 'reihe'), tafel: [t1, t2] },
      { text: `Die ganze Länge gehört zusammen. Das zeigst du mit einer Klammer: ${T}.`, bild: b(1, c), tafel: [t1, t2, t3] },
      { text: `Jemand misst nach: n ist ${n} Meter. Dann ist das Beet ${n} + ${c} = ${n + c} Meter lang.`, bild: b(1, c), tafel: [t1, t2, t3], frage: zahl(`${k} ⋅ ${n + c} = `, k * (n + c), ' Quadratmeter', `Rechne Breite mal Länge: ${k} Reihen mit je ${n + c} Feldern.`, 'Ja. Mit dem Term geht das für jede Länge.') },
    ],
    merke: 'Die Fläche eines Rechtecks ist Breite mal Länge. Besteht die Länge aus zwei Teilen, kommt sie in eine Klammer.',
    plakat: {
      bilder: [{ bild: b(1, c) }],
      schritte: [
        { text: 'Lies die Breite ab. So viele Reihen hat das Beet.', rechnung: String(k) },
        { text: 'Lies die ganze Länge ab.', rechnung: `n+${c}` },
        { text: 'Schreibe Breite mal Länge. Die ganze Länge kommt in die Klammer.', rechnung: T },
        { text: `Setze für n eine Zahl ein, zum Beispiel ${n}.`, rechnung: `${k} ⋅ ${n + c} = ${k * (n + c)}` },
      ],
      spaeter: [{ text: 'Für den Umfang (den Rand) zählst du alle vier Seiten zusammen.', rechnung: `2n+${2 * (k + c)}` }],
      fehler: [
        { nein: `Die Klammer vergessen: ${k}n+${c}.`, ja: `Die ${c} m gibt es in jeder Reihe, nicht nur einmal. Richtig ist ${T}.` },
        { nein: 'Breite und Länge zusammenzählen.', ja: `So bekommst du keine Fläche. Es sind ${k} Reihen, darum rechnest du mal ${k}.` },
      ],
    },
  }
}

function rechteckTeilen(k: number, c: number): Theorie {
  const n = [5, 6, 7, 8].find((x) => x !== k && x !== c && x !== c + k)!
  const b = (geteilt: boolean, texte?: string[]): TheorieBild => ({ art: 'beet', beet: { breit: k, lang: 1, kurz: c }, platz: 3.6 + c, luecke: geteilt ? 0 : undefined, texte })
  const P = `${k}(n+${c})`, S = `${k}n+${k * c}`, t1 = `Ganzes Beet: ${P}`, t2 = `Zwei Teile: ${S}`
  const beide = [`${k}n`, String(k * c)]
  return {
    bildText: 'Ein Beet mit einem türkisen Teil der Länge n und einem grauen Teil. Es wird in zwei Beete geteilt.',
    schritte: [
      { text: `Dieses Beet ist ${k} Meter breit und n+${c} Meter lang.`, bild: b(false) },
      { text: `Du kennst schon seine Fläche: Breite mal Länge, also ${P}.`, bild: b(false), tafel: [t1] },
      { text: 'Jetzt teilst du das Beet zwischen den beiden Farben. Es fehlt nichts und es kommt nichts dazu.', bild: b(true), tafel: [t1] },
      { text: `Der türkise Teil hat ${k} Reihen. Jede ist n Meter lang. Das sind ${k}n Quadratmeter.`, bild: b(true, [`${k}n`, '']), tafel: [t1] },
      { text: `Der graue Teil hat auch ${k} Reihen. Jede ist ${c} Meter lang.`, bild: b(true, [`${k}n`, '']), tafel: [t1], frage: zahl(`${k} ⋅ ${c} = `, k * c, ' Quadratmeter', `Es sind ${k} Reihen mit je ${c} Feldern.`, 'Genau. Die Breite gilt für beide Teile.'), geloest: { bild: b(true, beide), tafel: [t1] } },
      { text: `Zähle die beiden Teile zusammen: ${S}. Hier braucht es keine Klammer mehr.`, bild: b(true, beide), tafel: [t1, t2] },
      { text: `Es ist immer noch dasselbe Beet. Darum sind beide Terme gleich: ${P} = ${S}.`, bild: b(false), tafel: [t1, t2] },
      { text: `Prüfe es mit n = ${n}. Das ganze Beet hat ${k} ⋅ ${n + c} = ${k * (n + c)} Quadratmeter. Und die zwei Teile?`, bild: b(true, beide), tafel: [t1, t2], frage: zahl(`${k} ⋅ ${n} + ${k * c} = `, k * (n + c), ' Quadratmeter', 'Rechne zuerst mal, danach plus.', 'Ja, beide Wege geben gleich viel.') },
    ],
    merke: 'Teilst du ein Rechteck, bleibt die Fläche gleich. Die Breite gilt für beide Teile.',
    plakat: {
      bilder: [{ bild: b(true, beide) }],
      schritte: [
        { text: 'Teile das Rechteck: links der Teil mit n, rechts der andere.' },
        { text: 'Rechne beide Teile mal die Breite.', rechnung: `${k}n, ${k * c}` },
        { text: 'Zähle die Teile zusammen.', rechnung: `${P} = ${S}` },
      ],
      spaeter: [{ text: 'Umgekehrt: Die gemeinsame Breite kommt vor die Klammer.', rechnung: `${S} = ${P}` }],
      fehler: [
        { nein: `Nur den ersten Teil malnehmen: ${P} = ${k}n+${c}.`, ja: `Auch der graue Teil hat ${k} Reihen. Er ist ${k * c} Quadratmeter gross.` },
        { nein: `Alles zu einem Teil zusammenzählen: ${k + k * c}n.`, ja: `Du weisst nicht, wie lang n ist. Die beiden Teile bleiben getrennt: ${S}.` },
      ],
    },
  }
}

function zahlentrick(c: number): Theorie {
  const n = c === 5 ? 4 : 5
  const schritte: TrickSchritt[] = [{ art: 'plus', z: c }, { art: 'mal', z: 2 }, { art: 'minus', z: 2 * c }]
  const st = trickStaende(schritte), w = st.map((x) => String(trickWert(x, n)))
  const b = (zahlen: number, bis: number, hell?: number): TheorieBild => ({ art: 'trick', schritte, werte: w.slice(0, zahlen), bilder: bis, terme: bis, hell })
  return {
    bildText: 'Eine Tabelle mit den Anweisungen eines Zahlentricks. Daneben stehen Zahlen, Beutel mit Kugeln und Terme.',
    schritte: [
      { text: 'Das ist ein Zahlentrick. Links stehen die Anweisungen.', bild: b(0, 0) },
      { text: `Probiere ihn mit der Zahl ${n} aus. Zuerst rechnest du ${n} + ${c} = ${w[1]}, dann ${w[1]} ⋅ 2 = ${w[2]}.`, bild: b(3, 0) },
      { text: 'Rechne die letzte Zeile selbst.', bild: b(3, 0, 3), frage: zahl(`${w[2]} − ${2 * c} = `, Number(w[3]), '', `Zähle ${2 * c} von ${w[2]} weg.`, `Das ist das Doppelte von ${n}.`), geloest: { bild: b(4, 0, 3) } },
      { text: 'Klappt das mit jeder Zahl? Alle Zahlen ausprobieren kannst du nicht.', bild: b(4, 0) },
      { text: 'Darum legst du die Zahl in einen Beutel. Im Beutel sind n Kugeln. Das kann jede Zahl sein.', bild: b(4, 1, 0) },
      { text: `Plus ${c} heisst: Es kommen ${c} einzelne Kugeln dazu.`, bild: b(4, 2, 1) },
      { text: 'Mal 2 heisst: Alles ist zweimal da, der Beutel und die Kugeln.', bild: b(4, 2, 2), frage: zahl('Einzelne Kugeln: ', 2 * c, '', `Vorher waren es ${c} Kugeln. Jetzt ist alles zweimal da.`, `Genau. Es sind 2 Beutel und ${2 * c} Kugeln.`), geloest: { bild: b(4, 3, 2) } },
      { text: `Minus ${2 * c} heisst: Alle einzelnen Kugeln gehen weg. Es bleiben 2 Beutel, also 2n.`, bild: b(4, 4, 3) },
      { text: '2n ist das Doppelte von n. Darum klappt der Trick mit jeder Zahl.', bild: b(4, 4) },
    ],
    merke: 'Ein Beispiel zeigt einen Trick nur für eine Zahl. Der Term mit n zeigt ihn für alle Zahlen.',
    plakat: {
      bilder: [{ bild: b(4, 4) }],
      schritte: [
        { text: 'Nenne die gedachte Zahl n.', rechnung: 'n' },
        { text: 'Schreibe zu jeder Anweisung den Term.', rechnung: standTerm(st[1]) },
        { text: 'Mal 2 gilt für alles, auch für die einzelnen Kugeln.', rechnung: `2(n+${c}) = ${standTerm(st[2])}` },
        { text: 'Lies am letzten Term ab, was immer herauskommt.', rechnung: standTerm(st[3]) },
      ],
      spaeter: [{ text: 'Ist am Schluss kein n mehr da, kommt immer dieselbe Zahl heraus.' }],
      fehler: [
        { nein: `Nur n verdoppeln: 2n+${c}.`, ja: `Alles wird verdoppelt, auch die ${c}: ${standTerm(st[2])}.` },
        { nein: 'Drei Beispiele ausrechnen und sagen: «Es klappt immer.»', ja: 'Beispiele reichen nicht. Erst der Term mit n gilt für jede Zahl.' },
      ],
    },
  }
}

function immerWahr(m: number): Theorie {
  const teile = zahlenReihe(3, 1), w = [m, m + 1, m + 2].map(String), s = 3 * m + 3
  const b = (da: number, kugeln = [0, 1, 2], hell?: number): TheorieBild => ({ art: 'summanden', teile, werte: kugeln.map((k) => String(m + k)), kugeln, da, hell })
  const leer: TheorieBild = { art: 'summanden', teile, werte: [], kugeln: [0, 1, 2], da: 0 }
  const t0 = 'Summe durch 3 teilbar?', t1 = `${w.join(' + ')} = ${s}`, t2 = `Summe: ${standTerm(summeVon(teile))}`, t3 = '3n+3 = 3(n+1)'
  return {
    bildText: 'Drei Reihen für drei aufeinanderfolgende Zahlen. In jeder Reihe liegen ein Beutel und einzelne Kugeln.',
    schritte: [
      { text: 'Behauptung: Die Summe von drei aufeinanderfolgenden Zahlen ist immer durch 3 teilbar.', bild: leer, tafel: [t0] },
      { text: `Teste es zuerst mit einem Beispiel: ${w[0]}, ${w[1]} und ${w[2]}.`, bild: b(0), tafel: [t0], frage: zahl(`${w.join(' + ')} = `, s, '', 'Zähle zuerst zwei Zahlen zusammen, dann die dritte dazu.', `${s} ÷ 3 = ${m + 1}. Hier stimmt es.`), geloest: { tafel: [t0, t1] } },
      { text: 'Ein Beispiel ist noch kein Beweis. Darum nennst du die erste Zahl n.', bild: b(1, [0, 1, 2], 0), tafel: [t0, t1] },
      { text: 'Die nächste Zahl ist um 1 grösser. Sie heisst n+1.', bild: b(2, [0, 1, 2], 1), tafel: [t0, t1] },
      { text: 'Die dritte Zahl ist nochmals um 1 grösser.', bild: b(2, [0, 1, 2], 2), tafel: [t0, t1], frage: term('Dritte Zahl: ', 'n+2', '', 'Sie ist um 1 grösser als n+1.', 'Genau. Ein Beutel und 2 Kugeln.'), geloest: { bild: b(3, [0, 1, 2], 2) } },
      { text: 'Zusammen sind es 3 Beutel und 3 Kugeln. Die Summe ist 3n+3.', bild: b(3), tafel: [t0, t1, t2] },
      { text: 'Schiebe eine Kugel von der untersten in die oberste Reihe. Jetzt sind alle Reihen gleich: n+1.', bild: b(3, [1, 1, 1]), tafel: [t0, t1, t2] },
      { text: 'Drei gleiche Reihen sind 3(n+1). Das ist 3 mal eine ganze Zahl, also immer durch 3 teilbar.', bild: b(3, [1, 1, 1]), tafel: [t0, t1, t2, t3] },
    ],
    merke: 'Beispiele zeigen nur einzelne Fälle. Ein Term beweist eine Behauptung für alle Zahlen.',
    plakat: {
      bilder: [{ bild: b(3) }],
      schritte: [
        { text: 'Behauptung: Die Summe von drei aufeinanderfolgenden Zahlen ist immer durch 3 teilbar.' },
        { text: 'Nenne die erste Zahl n und schreibe die anderen damit.', rechnung: 'n, n+1, n+2' },
        { text: 'Zähle zusammen und schreibe es kurz.', rechnung: '3n+3' },
        { text: 'Setze eine Klammer.', rechnung: t3 },
        { text: 'Zieh den Schluss: 3 mal eine ganze Zahl ist durch 3 teilbar.' },
      ],
      spaeter: [{ text: 'Gerade Zahlen haben die Form 2n, ungerade 2n+1.' }],
      fehler: [
        { nein: `«${t1}, das ist durch 3 teilbar, also stimmt es immer.»`, ja: 'Ein Beispiel ist kein Beweis. Erst der Term mit n gilt für alle Zahlen.' },
        { nein: 'Viele Gegenbeispiele suchen, um eine Behauptung zu widerlegen.', ja: 'Ein einziges Gegenbeispiel genügt.' },
      ],
    },
  }
}

/* ---------- 2. Sek, Lektion 1 «Folgen darstellen» ---------- */
function wasZeigtTabelle(s: number, k: number, niveau: string): Theorie {
  const A = (n: number) => s + k * n
  /* Die Anzahl Sprünge ist nie gleich gross wie der Zuwachs */
  const d = niveau === 'leicht' ? (k === 2 ? 3 : 2) : k === 3 ? 4 : 3
  const spalten = niveau === 'leicht' ? 6 : 7, von = spalten - d, bis = spalten, u = A(bis) - A(von)
  const b = { art: 'tabelle' as const, s, k, spalten }, zwei = { ...b, ohneFiguren: true, zahlen: [von, bis] }, boegen: [number, number] = [von, bis]
  const t1 = `Sprünge: ${d}`, t2 = `Unterschied: ${A(bis)} − ${A(von)} = ${u}`, t3 = `Zuwachs: ${u} ÷ ${d} = ${k}`
  return {
    bildText: 'Figuren aus Plättchen und darunter ihre Tabelle',
    schritte: [
      { text: 'Hier siehst du eine Reihe aus Plättchen. Darunter steht eine leere Tabelle.', bild: { ...b, zahlen: [] } },
      { text: 'Oben in der Tabelle steht die Figurnummer. Darunter schreibst du, wie viele Plättchen die Figur hat.', bild: { ...b, zahlen: [1, 2, 3] } },
      { text: 'Figur 4 ist nicht gezeichnet. Du findest ihre Zahl trotzdem.', bild: { ...b, zahlen: [1, 2, 3], hell: [4] },
        frage: zahl('Figur 4 hat ', A(4), ' Plättchen.', `Figur 3 hat ${A(3)} Plättchen. Wie viel kam von Figur 2 zu Figur 3 dazu?`, `Genau, ${A(3)} + ${k} = ${A(4)}.`), geloest: { bild: { ...b, zahlen: [1, 2, 3, 4], hell: [4] } } },
      { text: 'Stell dir vor, die Figuren sind weg und fast alle Zahlen auch. Du kennst nur noch zwei.', bild: zwei },
      { text: `Du gehst von Figur ${von} bis Figur ${bis}. Jeder Bogen ist ein Sprung.`, bild: { ...zwei, boegen },
        frage: zahl('Das sind ', d, ' Sprünge.', 'Zähle die Bögen, nicht die Felder.', 'Ja. Ein Sprung geht immer von einer Figur zur nächsten.'), geloest: { tafel: [t1] } },
      { text: 'Vergleiche die beiden Zahlen. Der Unterschied kommt bei allen Sprüngen zusammen dazu.', bild: { ...zwei, boegen, hell: [von, bis] }, tafel: [t1, t2] },
      { text: 'Bei jedem Sprung kommt gleich viel dazu. Darum verteilst du den Unterschied auf die Sprünge.', bild: { ...zwei, boegen }, tafel: [t1, t2],
        frage: zahl(`${u} ÷ ${d} = `, k, '', `Verteile ${u} auf ${d} Sprünge. Wie viel bekommt jeder?`, `Bei jedem Sprung kommen ${k} Plättchen dazu.`), geloest: { bild: { ...zwei, boegen, bogenText: `+${k}` }, tafel: [t1, t2, t3] } },
      { text: 'Jetzt füllst du jede Lücke. Nach rechts zählst du den Zuwachs dazu, nach links nimmst du ihn weg.', bild: { ...zwei, zahlen: Array.from({ length: spalten }, (_, i) => i + 1), boegen: [1, spalten], bogenText: `+${k}` }, tafel: [t1, t2, t3] },
    ],
    merke: 'Zwei Zahlen reichen, um eine Tabelle zu füllen. Teile den Unterschied durch die Anzahl Sprünge, dann kennst du den Zuwachs.',
    plakat: {
      bilder: [{ bild: { ...zwei, boegen, bogenText: `+${k}`, knapp: true } }],
      schritte: [
        { text: `Zähle die Sprünge von Figur ${von} bis Figur ${bis}.`, rechnung: `${bis} − ${von} = ${d}` },
        { text: 'Berechne den Unterschied der zwei Zahlen.', rechnung: `${A(bis)} − ${A(von)} = ${u}` },
        { text: 'Teile den Unterschied durch die Anzahl Sprünge. Das ist der Zuwachs.', rechnung: `${u} ÷ ${d} = ${k}` },
        { text: 'Fülle die Lücken: nach rechts mit +, nach links mit −.', rechnung: `${A(von)} + ${k} = ${A(von + 1)}, ${A(von)} − ${k} = ${A(von - 1)}` },
      ],
      spaeter: [{ text: 'Prüfen: Von jeder Zahl zur nächsten muss gleich viel dazukommen. Sonst ist eine Zahl falsch.' }],
      fehler: [
        { nein: `Den ganzen Unterschied ${u} als Zuwachs nehmen.`, ja: `${u} gehört zu allen ${d} Sprüngen zusammen. Für einen Sprung sind es ${k}.` },
        { nein: `Von Figur ${von} bis Figur ${bis} die Felder zählen: ${d + 1}.`, ja: `Zähle die Sprünge dazwischen. Es sind ${d}.` },
      ],
    },
  }
}

function weiteFigur(s: number, k: number, niveau: string): Theorie {
  const A = (n: number) => s + k * n
  const Z = niveau === 'leicht' ? 11 : niveau === 'mittel' ? 16 : 31, X = Z - 1, a = A(1), w = A(Z)
  const b = { art: 'strahl' as const, orte: [1, 2, 3, 4, 5, Z], punkt: 1 }, nah = Object.fromEntries([1, 2, 3, 4, 5].map((n) => [n, A(n)])), plus = `+${k}`
  const bis5 = { ...b, werte: nah, boegen: [1, 2, 3, 4], plus, punkt: 5 }, gross = (text: string) => ({ ...bis5, punkt: 1, werte: { ...nah, [Z]: '?' }, gross: { von: 1, bis: Z, text } })
  const t1 = `Zuwachs: ${k}`, t2 = 'Bis Figur 5: 5 − 1 = 4 Sprünge', t3 = `Bis Figur ${Z}: ${Z} − 1 = ${X} Sprünge`, t4 = `Alle Sprünge zusammen: ${X} ⋅ ${k} = ${X * k}`
  return {
    bildText: 'Ein Strahl mit Figurnummern. Ein Punkt springt von Figur zu Figur.',
    schritte: [
      { text: `Das ist eine Reihe aus Plättchen. Figur 1 hat ${a} Plättchen, Figur 2 hat ${A(2)} Plättchen.`, bild: { ...b, werte: { 1: a, 2: A(2) }, hell: [1, 2] } },
      { text: `Der Punkt springt von Figur 1 zu Figur 2. Bei diesem Sprung kommen ${k} Plättchen dazu.`, bild: { ...b, werte: { 1: a, 2: A(2) }, boegen: [1], plus, punkt: 2 }, tafel: [t1] },
      { text: 'Bei jedem Sprung kommt gleich viel dazu. Der Punkt springt jetzt bis Figur 5.', bild: bis5, tafel: [t1],
        frage: zahl('Von Figur 1 bis Figur 5 sind es ', 4, ' Sprünge.', 'Zähle die Bögen, nicht die Figuren.', 'Ja. Figur 1 ist schon da, darum ist es ein Sprung weniger.'), geloest: { tafel: [t1, t2] } },
      { text: `Du willst wissen, wie viele Plättchen Figur ${Z} hat. Einzeln springen dauert zu lange.`, bild: gross('? Sprünge'), tafel: [t1, t2],
        frage: zahl(`Von Figur 1 bis Figur ${Z} sind es `, X, ' Sprünge.', 'Bis Figur 5 waren es 4 Sprünge. Es ist immer einer weniger als die Figurnummer.', `Genau, ${Z} − 1 = ${X}.`), geloest: { bild: gross(`${X} Sprünge`), tafel: [t1, t2, t3] } },
      { text: `Jeder Sprung bringt ${k} Plättchen. Darum rechnest du alle Sprünge auf einmal.`, bild: gross(`${X} ⋅ ${k}`), tafel: [t1, t2, t3],
        frage: zahl(`${X} ⋅ ${k} = `, X * k, '', `Rechne ${X} ⋅ ${k} noch einmal.`, `So viele Plättchen kommen bis Figur ${Z} dazu.`), geloest: { tafel: [t1, t2, t3, t4] } },
      { text: `Die ${a} Plättchen von Figur 1 waren schon am Anfang da. Sie gehören auch zu Figur ${Z}.`, bild: { ...gross(`${X} ⋅ ${k}`), hell: [1] }, tafel: [t1, t2, t3, t4],
        frage: zahl(`${a} + ${X} ⋅ ${k} = `, w, '', `Zähle ${a} und ${X * k} zusammen.`, `Figur ${Z} hat ${w} Plättchen.`), geloest: { bild: { ...gross(`${X} ⋅ ${k}`), werte: { ...nah, [Z]: w }, punkt: Z } } },
    ],
    merke: `Zähle die Sprünge, nicht die Figuren. Von Figur 1 bis Figur ${Z} sind es ${X}.`,
    plakat: {
      bilder: [{ bild: { ...gross(`${X} Sprünge`), werte: { ...nah, [Z]: w } } }],
      schritte: [
        { text: 'Berechne den Zuwachs aus zwei Figuren nebeneinander.', rechnung: `${A(2)} − ${a} = ${k}` },
        { text: `Zähle die Sprünge von Figur 1 bis Figur ${Z}.`, rechnung: `${Z} − 1 = ${X}` },
        { text: 'Rechne Figur 1 + Anzahl Sprünge ⋅ Zuwachs.', rechnung: `${a} + ${X} ⋅ ${k} = ${w}` },
      ],
      spaeter: [{ text: `Du kannst bei jeder bekannten Figur starten. Von Figur 5 bis Figur ${Z} sind es ${Z - 5} Sprünge.`, rechnung: `${A(5)} + ${Z - 5} ⋅ ${k} = ${w}` }],
      fehler: [
        { nein: `${a} + ${Z} ⋅ ${k} rechnen.`, ja: `Das ist ein Sprung zu viel. Figur 1 ist schon da, es sind nur ${X} Sprünge.` },
        { nein: `Nur ${X} ⋅ ${k} rechnen.`, ja: `Die ${a} Plättchen von Figur 1 gehören auch dazu.` },
      ],
    },
  }
}

function hinUndHer(s: number, k: number, niveau: string): Theorie {
  const A = (n: number) => s + k * n, t = `${k}n+${s}`, F = niveau === 'schwer' ? 9 : 5, Z = niveau === 'schwer' ? 32 : 17, w = A(Z), m = w - s
  const G = Z + 2, rest = k > 2 ? 2 : 1, V = A(G) + rest, vm = V - s
  const b = (werte: WegBild['werte'], zurueck: WegBild['rueck'] = undefined): WegBild => ({ art: 'weg', term: t, werte, hin: [`⋅ ${k}`, `+ ${s}`], rueck: zurueck })
  const beide: WegBild['rueck'] = [`÷ ${k}`, `− ${s}`]
  const t1 = `Vorwärts: ⋅ ${k}, dann + ${s}`, t2 = `Rückwärts: ${w} − ${s} = ${m}`, t3 = `${m} ÷ ${k} = ${Z}, also Figur ${Z}`, t4 = `${V} − ${s} = ${vm}, nicht durch ${k} teilbar`
  return {
    bildText: 'Der Weg von der Figur zu den Plättchen und zurück',
    schritte: [
      { text: `Der Term ${t} gehört zu einer Reihe aus Plättchen. Er macht aus der Figurnummer die Anzahl Plättchen.`, bild: b([undefined, undefined, undefined]) },
      { text: `Das ist der Weg vorwärts: Du rechnest zuerst ⋅ ${k} und dann + ${s}.`, bild: b([F, F * k, '?']), tafel: [t1],
        frage: zahl(`Figur ${F} hat `, A(F), ' Plättchen.', `Zähle zu ${F * k} noch das Startstück dazu.`, `Ja, ${F} ⋅ ${k} + ${s} = ${A(F)}.`), geloest: { bild: b([F, F * k, A(F)]) } },
      { text: `Jetzt ist es umgekehrt. Eine Figur hat ${w} Plättchen, und du suchst ihre Nummer.`, bild: b(['?', undefined, w]), tafel: [t1] },
      { text: `Rückwärts machst du jeden Schritt rückgängig. + ${s} kam zuletzt dazu, darum nimmst du ${s} zuerst weg.`, bild: b(['?', undefined, w], [undefined, `− ${s}`]), tafel: [t1],
        frage: zahl(`${w} − ${s} = `, m, '', `Nimm das Startstück ${s} von ${w} weg.`, 'Das Startstück ist weg. Übrig sind nur noch die Plättchen vom Zuwachs.'), geloest: { bild: b(['?', m, w], [undefined, `− ${s}`]), tafel: [t1, t2] } },
      { text: `Davor kam ⋅ ${k}. Das machst du mit ÷ ${k} rückgängig.`, bild: b(['?', m, w], beide), tafel: [t1, t2],
        frage: zahl(`${m} ÷ ${k} = `, Z, '', `Wie oft hat ${k} in ${m} Platz?`, `Figur ${Z} hat ${w} Plättchen.`), geloest: { bild: b([Z, m, w], beide), tafel: [t1, t2, t3] } },
      { text: `Gibt es auch eine Figur mit ${V} Plättchen? Nach dem ersten Schritt bleiben ${vm}.`, bild: b(['?', vm, V], beide), tafel: [t1, t2, t3] },
      { text: `${vm} ist nicht durch ${k} teilbar. Darum gibt es keine Figur mit ${V} Plättchen.`, bild: b([undefined, vm, V], beide), tafel: [t1, t2, t3, t4] },
      { text: `Legen kannst du mit ${V} Plättchen höchstens Figur ${G}. Sie braucht ${A(G)} Plättchen.`, bild: b([G, G * k, A(G)]), tafel: [t1, t2, t3, t4],
        frage: zahl('Übrig bleiben ', rest, ` Plättchen.`, `Du hast ${V} und brauchst ${A(G)}.`, `Genau, ${V} − ${A(G)} = ${rest}.`) },
    ],
    merke: 'Rückwärts zuerst das Startstück wegnehmen, dann teilen. Geht es nicht auf, gibt es keine solche Figur.',
    plakat: {
      bilder: [{ bild: b([Z, m, w], beide) }],
      schritte: [
        { text: 'Vorwärts: Rechne Figurnummer ⋅ Zuwachs + Startstück.', rechnung: `${Z} ⋅ ${k} + ${s} = ${w}` },
        { text: 'Rückwärts: Nimm zuerst das Startstück weg.', rechnung: `${w} − ${s} = ${m}` },
        { text: 'Teile dann durch den Zuwachs. Das ist die Figurnummer.', rechnung: `${m} ÷ ${k} = ${Z}` },
        { text: `Geht es nicht auf, gibt es keine Figur mit so vielen Plättchen.`, rechnung: `${V} − ${s} = ${vm}` },
      ],
      spaeter: [{ text: 'Zwei Reihen vergleichen: Teile den Unterschied der Startstücke durch den Unterschied der Zuwächse. Bei dieser Figur sind beide gleich.' }],
      fehler: [
        { nein: `${w} zuerst durch ${k} teilen.`, ja: `Das Startstück ${s} ist noch dabei. Nimm es zuerst weg.` },
        { nein: `Rückwärts + ${s} rechnen.`, ja: `Rückwärts wird aus + ein −, und aus ⋅ wird ÷.` },
      ],
    },
  }
}

function graphLesen(s: number, k: number, niveau: string): Theorie {
  const R = { s, k }, A = (n: number) => s + k * n, leicht = niveau === 'leicht', t = `${k}n+${s}`, alle = [1, 2, 3, 4], a = A(1)
  const b = (punkte: number[], mehr: Partial<GraphBild> = {}): GraphBild => ({ art: 'graph', figuren: 4, max: graphMax([R], 4), punkte: graphPunkte(R, punkte), ...mehr })
  const t1 = 'Nach rechts: Figur, nach oben: Plättchen', t2 = `Figur 4: ${A(4)} Plättchen`, t3 = `Zuwachs: ${A(2)} − ${a} = ${k}`, t4 = `Startstück: ${a} − ${k} = ${s}`
  return {
    bildText: 'Ein Graph: nach rechts die Figuren, nach oben die Plättchen',
    schritte: [
      { text: 'Das sind Figur 1, 2 und 3 einer Reihe. Die Plättchen jeder Figur stehen als Turm da.', bild: b([], { tuerme: graphPunkte(R, [1, 2, 3]) }) },
      { text: 'Vom Turm bleibt nur der Punkt ganz oben. Das nennt man einen Graphen.', bild: b([1, 2, 3]) },
      { text: 'Nach rechts liest du die Figur ab, nach oben die Anzahl Plättchen.', bild: b([1, 2, 3], { hell: 2 }), tafel: [t1] },
      { text: 'Jetzt kommt Figur 4 dazu.', bild: b(alle), tafel: [t1],
        frage: zahl('Figur 4 hat ', A(4), ' Plättchen.', 'Geh vom Punkt bei Figur 4 gerade nach links und lies die Zahl ab.', 'Ja, so hoch liegt der Punkt.'), geloest: { bild: b(alle, { hell: 4 }), tafel: [t1, t2] } },
      { text: 'Vergleiche zwei Punkte nebeneinander.', bild: b(alle), tafel: [t1, t2],
        frage: zahl('Es steigt immer um ', k, '.', 'Lies die Höhe von Figur 1 und Figur 2 ab. Wie gross ist der Unterschied?', 'Das ist der Zuwachs. Je grösser er ist, desto steiler steigen die Punkte.'), geloest: { bild: b(alle, { stufen: [1, 2, 3] }), tafel: [t1, t2, t3] } },
      ...(leicht ? [] : [{ text: 'Geh von Figur 1 noch einen Schritt zurück. Dort liegt nur noch das Startstück.', bild: b([0, ...alle], { stufen: [0, 1, 2, 3] }), tafel: [t1, t2, t3, t4],
        frage: term('Der Term heisst ', t, '.', 'Vor dem n steht der Zuwachs, nach dem + das Startstück.', 'So kommst du vom Graphen zum Term.'), geloest: { bild: b([0, ...alle], { stufen: [0, 1, 2, 3], term: t }) } }]),
      { text: 'Zwischen den Punkten ist keine Linie. Eine Figur 1.5 gibt es nicht.', bild: b(alle), tafel: leicht ? [t1, t2, t3] : [t1, t2, t3, t4] },
    ],
    merke: 'Jeder Punkt ist eine Figur. Je grösser der Zuwachs, desto steiler steigen die Punkte.',
    plakat: {
      bilder: [{ bild: leicht ? b(alle, { stufen: [1, 2, 3] }) : b([0, ...alle], { stufen: [0, 1, 2, 3], term: t }) }],
      schritte: [
        { text: 'Lies ab: nach rechts die Figur, nach oben die Anzahl Plättchen.', rechnung: `Figur 1: ${a}` },
        { text: 'Der Zuwachs ist der Unterschied von Punkt zu Punkt.', rechnung: `${A(2)} − ${a} = ${k}` },
        ...(leicht ? [] : [{ text: 'Geh von Figur 1 einen Schritt zurück. Das ist das Startstück.', rechnung: `${a} − ${k} = ${s}` }, { text: 'Schreibe den Term: Zuwachs vor das n, Startstück nach dem +.', rechnung: t }]),
        { text: 'Zeichne nur Punkte, keine Linie dazwischen.' },
      ],
      fehler: [
        leicht ? { nein: `Den ersten Punkt bei ${k} setzen, weil immer ${k} dazukommen.`, ja: `Figur 1 hat ${a} Plättchen. Der erste Punkt liegt bei ${a}.` } : { nein: `Als Startstück ${a} nehmen, weil der erste Punkt dort liegt.`, ja: 'Der erste Punkt ist Figur 1. Geh noch einen Schritt zurück.' },
        { nein: 'Einen höheren Anfang mit einem grösseren Zuwachs verwechseln.', ja: 'Der Zuwachs zeigt sich darin, wie steil die Punkte steigen.' },
      ],
    },
  }
}

function fibonacci(a: number, b: number, niveau: string): Theorie {
  const F = [1, 1, 2, 3, 5, 8], G = fibo(a, b, 4), max = Math.max(8, G[3])
  const T = (hoehen: number[], stapel?: number): TurmBild => ({ art: 'tuerme', hoehen, platz: 6, max, stapel })
  const t1 = '2 + 3 = 5', t2 = '3 + 5 = 8', t3 = `${a} + ${b} = ${G[2]}`, t4 = `${b} + ${G[2]} = ${G[3]}`
  return {
    bildText: 'Türme aus Kästchen, darunter steht ihre Höhe',
    schritte: [
      { text: 'Das sind vier Türme. Sie sind 1, 1, 2 und 3 Kästchen hoch.', bild: T(F.slice(0, 4)) },
      { text: 'Der nächste Turm entsteht aus den letzten zwei Türmen. Sie werden aufeinandergestellt.', bild: T(F.slice(0, 5), 4), tafel: [t1] },
      { text: 'Jetzt kommt der sechste Turm. Auch er entsteht aus den zwei Türmen davor.', bild: T(F.slice(0, 5)), tafel: [t1],
        frage: zahl('Er ist ', 8, ' Kästchen hoch.', 'Welche zwei Türme stehen direkt davor? Zähle ihre Höhen zusammen.', 'Ja, er besteht aus 3 und 5 Kästchen.'), geloest: { bild: T(F, 5), tafel: [t1, t2] } },
      { text: 'Diese Folge heisst Fibonacci-Folge. Sie ist nach einem Mathematiker benannt, der vor etwa 800 Jahren gelebt hat.', bild: T(F), tafel: [t1, t2] },
      { text: `Eine Folge darf auch anders beginnen, zum Beispiel mit ${a} und ${b}. Die Regel bleibt gleich.`, bild: T([a, b]), tafel: [t1, t2],
        frage: zahl('Der dritte Turm ist ', G[2], ' Kästchen hoch.', 'Stelle dir die zwei Türme aufeinander vor.', 'Genau, das ist die Summe der zwei Zahlen davor.'), geloest: { bild: T(G.slice(0, 3), 2), tafel: [t1, t2, t3] } },
      { text: 'Und wie geht es weiter? Schau nur auf die zwei Türme direkt davor.', bild: T(G.slice(0, 3)), tafel: [t1, t2, t3],
        frage: zahl('Der vierte Turm ist ', G[3], ' Kästchen hoch.', 'Der erste Turm zählt nicht mehr mit. Nimm den zweiten und den dritten.', 'Richtig, der erste Turm spielt keine Rolle mehr.'), geloest: { bild: T(G, 3), tafel: [t1, t2, t3, t4] } },
    ],
    merke: 'Jede Zahl ist die Summe der zwei Zahlen davor.',
    plakat: {
      bilder: [{ bild: T(F, 5) }],
      schritte: [
        { text: 'Nimm die zwei Zahlen direkt davor.', rechnung: '3 und 5' },
        { text: 'Zähle sie zusammen. Das ist die nächste Zahl.', rechnung: t2 },
        { text: `Der Anfang darf anders sein, zum Beispiel ${a} und ${b}. Die Regel bleibt gleich.`, rechnung: t3 },
      ],
      spaeter: niveau === 'leicht' ? undefined : [{ text: 'Fehlt eine Zahl weiter vorne, rechnest du mit − zurück.', rechnung: '8 − 5 = 3' }],
      fehler: [
        { nein: 'Nach 3 und 5 noch einmal 2 dazuzählen: 5 + 2 = 7.', ja: 'Der Abstand wird immer grösser. Zähle die zwei Zahlen davor zusammen: 3 + 5 = 8.' },
        { nein: 'Die letzte Zahl verdoppeln: 5 + 5 = 10.', ja: 'Nimm die letzten zwei Zahlen: 3 + 5 = 8.' },
      ],
    },
  }
}

function reihenfolge(a: number, b: number, c: number, niveau: string): Theorie {
  const n = 3, k = n + c, term = `${a}+${b}(n+${c})`, B = (wert?: number, offen = false) => murmeln(a, b, c, wert, offen), ein = (z: number, wort: string) => (z === 1 ? `1 einzelne ${wort}` : `${z} einzelne ${wort}n`)
  const start = `${a} + ${b} ⋅ (${n} + ${c})`, z1 = `= ${a} + ${b} ⋅ ${k}`, z2 = `= ${a} + ${b * k}`, z3 = `= ${a + b * k}`
  return {
    bildText: 'Einzelne Murmeln und Säcke. Darüber steht der Term.',
    schritte: [
      { text: `Das sind ${ein(a, 'Murmel')} und ${b} Säcke. In jedem Sack sind n+${c} Murmeln.`, bild: B() },
      { text: `Zusammen sind es ${term} Murmeln. Die ${b} vor der Klammer sagt, wie viele Säcke es sind.`, bild: B() },
      { text: `Jetzt ist n = ${n}. Setze die ${n} für n ein.`, bild: B(n), tafel: [start],
        frage: zahl('In einem Sack sind ', k, ' Murmeln.', 'Lies die Klammer. So viele Murmeln sind in einem Sack.', 'Ja, das ist das Ergebnis der Klammer.'), geloest: { bild: B(n, true), tafel: [start, z1] } },
      { text: `Du weisst jetzt, wie viele Murmeln in einem Sack sind. Es gibt ${b} solche Säcke.`, bild: B(n, true), tafel: [start, z1],
        frage: zahl(`In ${saecke(b)} sind `, b * k, ' Murmeln.', 'In jedem Sack sind gleich viele. Die einzelnen Murmeln zählen noch nicht mit.', 'Genau, zuerst kommt ⋅ und noch nicht +.'), geloest: { tafel: [start, z1, z2] } },
      { text: 'Zuletzt kommen die einzelnen Murmeln dazu.', bild: B(n, true), tafel: [start, z1, z2],
        frage: zahl('Zusammen sind es ', a + b * k, ' Murmeln.', 'Zähle die einzelnen Murmeln und die Murmeln in den Säcken zusammen.', 'Richtig, das + kommt zuletzt.'), geloest: { tafel: [start, z1, z2, z3] } },
    ],
    merke: 'Zuerst die Klammer, dann ⋅ und ÷, zuletzt + und −.',
    plakat: {
      bilder: [{ bild: B(n, true) }],
      schritte: [
        { text: 'Setze die Zahl ein. Rechne zuerst die Klammer aus.', rechnung: `${n} + ${c} = ${k}` },
        { text: 'Dann kommt ⋅ (und ÷).', rechnung: `${b} ⋅ ${k} = ${b * k}` },
        { text: 'Zuletzt kommen + und −.', rechnung: `${a} + ${b * k} = ${a + b * k}` },
      ],
      spaeter: niveau === 'leicht' ? undefined : [{ text: 'Stehen am Schluss + und − da, rechnest du der Reihe nach.', rechnung: '20 − 8 + 5 = 17' }],
      fehler: [
        { nein: `Zuerst ${a} + ${b} rechnen, weil es vorne steht.`, ja: `Die ${b} gehört zur Klammer. Zuerst Klammer, dann ⋅, dann +.` },
        { nein: 'Bei 3n für n = 4 die Zahl 34 schreiben.', ja: '3n heisst: 3 und n mit ⋅ verbinden. 3 ⋅ 4 = 12.' },
      ],
    },
  }
}

function zweiBuchstaben(p: number, q: number, niveau: string): Theorie {
  const a = [6, 5, 4].find((x) => x !== p && x !== q)!, b = [2, 3, 4, 5].find((x) => x !== p && x !== q && x !== a)!, T = `${p}a+${q}b`
  const B = (x: number, y: number, mehr: Partial<KorbBild> = {}) => korbBild(HEFT_STIFT, x, y, mehr), hefte = `Hefte: ${p}a`, stifte = `Stifte: ${q}b`
  return {
    bildText: 'Preisschilder für ein Heft und einen Stift und ein Einkaufskorb',
    schritte: [
      { text: 'Ein Heft kostet a Franken, ein Stift kostet b Franken. Die Preise kennen wir noch nicht.', bild: B(0, 0) },
      { text: `Im Korb liegen ${p} Hefte. Sie kosten ${p}a Franken.`, bild: B(p, 0, { term: `${p}a` }), tafel: [hefte] },
      { text: `Dazu kommen ${q} Stifte.`, bild: B(p, q, { term: `${p}a+?` }), tafel: [hefte],
        frage: term('Die Stifte kosten ', `${q}b`, ' Franken.', 'Ein Stift kostet b Franken. Wie viele Stifte sind es?', 'Ja, jeder Stift kostet b Franken.'), geloest: { bild: B(p, q, { term: T }), tafel: [hefte, stifte] } },
      { text: `Zusammen sind es ${T} Franken. a und b sind verschiedene Preise, darum bleiben beide Teile stehen.`, bild: B(p, q, { term: T }), tafel: [hefte, stifte, `Zusammen: ${T}`] },
      { text: `Jetzt sehen wir die Preise: a = ${a} und b = ${b}. Setze für jeden Buchstaben seine Zahl ein.`, bild: B(p, q, { term: T, preise: [a, b] }), tafel: [`${p} ⋅ ${a} + ${q} ⋅ ${b}`],
        frage: zahl('Alles zusammen kostet ', p * a + q * b, ' Franken.', 'Rechne zuerst die Hefte und die Stifte einzeln. Zähle dann zusammen.', 'Genau, zuerst ⋅ und dann +.'), geloest: { tafel: [`${p} ⋅ ${a} + ${q} ⋅ ${b}`, `= ${p * a} + ${q * b}`, `= ${p * a + q * b}`] } },
    ],
    merke: MERKSATZ_ZWEI,
    plakat: {
      bilder: [{ bild: B(p, q, { term: T, preise: [a, b] }) }],
      schritte: [
        { text: `Schreibe jede Sorte einzeln auf. ${p} Hefte kosten ${p}a, ${q} Stifte kosten ${q}b.`, rechnung: T },
        { text: `Setze für jeden Buchstaben seine Zahl ein: a = ${a} und b = ${b}.`, rechnung: `${p} ⋅ ${a} + ${q} ⋅ ${b}` },
        { text: 'Rechne zuerst ⋅, dann +.', rechnung: `${p * a} + ${q * b} = ${p * a + q * b}` },
      ],
      spaeter: niveau === 'leicht' ? undefined : [{ text: 'Beim Rückgeld beginnst du mit dem Geld, das du gibst. Alles andere geht weg.', rechnung: `50−${p}a−${q}b` }],
      fehler: [
        { nein: `${T} zu ${p + q}ab zusammenzählen.`, ja: `a und b sind verschiedene Preise. ${T} bleibt so stehen.` },
        { nein: 'Denken, a bedeutet «Heft».', ja: 'a ist eine Zahl: der Preis für ein Heft.' },
      ],
    },
  }
}

function gleicheFassen(wild: Stab[], niveau: string): Theorie {
  const gut = geordnet(wild), p = gut.filter((x) => x === 'a').length, q = gut.length - p, lang = stabTerm(wild), kurz = `${p}a+${q}b`, neu: Stab[] = ['a', 'a', 'a', 'a', 'b', 'b']
  const as = `${stabTerm(gut.slice(0, p))} = ${p}a`, bs = `${stabTerm(gut.slice(p))} = ${q}b`
  return {
    bildText: 'Türkise und orange Stäbe liegen hintereinander',
    schritte: [
      { text: `Hier liegen ${wild.length} Stäbe hintereinander. Die türkisen sind a lang, die orangen sind b lang.`, bild: stabBild(wild) },
      { text: 'Die Stäbe ordnen sich nach Farbe. Die ganze Länge bleibt gleich.', bild: stabBild(gut) },
      { text: 'Jetzt kannst du gleiche Stäbe zählen.', bild: stabBild(gut),
        frage: zahl('Von der Länge a sind es ', p, ' Stäbe.', 'Zähle nur die türkisen Stäbe.', 'Genau, nur gleiche Stäbe zählst du zusammen.'), geloest: { tafel: [as] } },
      ...(niveau !== 'leicht' ? [] : [{ text: 'Genauso zählst du die orangen Stäbe.', bild: stabBild(gut), tafel: [as],
        frage: zahl('Von der Länge b sind es ', q, ' Stäbe.', 'Zähle nur die orangen Stäbe.', 'Genau, a und b zählst du einzeln.'), geloest: { tafel: [as, bs] } }]),
      { text: `Zusammen sind es ${kurz}. Kürzer geht es nicht, denn a und b sind verschieden lang.`, bild: stabBild(gut, { term: kurz }), tafel: [as, bs] },
      ...(niveau === 'leicht' ? [] : [
        { text: 'Das ist ein neuer Term. Vor dem zweiten a steht ein −.', bild: stabBild(neu, { term: '4a+b−a+b' }) },
        { text: 'Das Zeichen vor einem Teil gehört zu ihm. Bei −a geht ein Stab a weg.', bild: stabBild(neu, { term: '4a+b−a+b' }),
          frage: zahl('Von der Länge a bleiben ', 3, ' Stäbe.', 'Am Anfang sind es 4a. Nimm einen türkisen Stab weg.', 'Ja, das − gehört zum a.'), geloest: { bild: stabBild(neu, { term: '4a+b−a+b', weg: [3] }), tafel: ['4a−a = 3a'] } },
        { text: 'Zusammen sind es 3a+2b.', bild: stabBild(['a', 'a', 'a', 'b', 'b'], { term: '3a+2b' }), tafel: ['4a−a = 3a', 'b+b = 2b'] },
      ]),
    ],
    merke: merksatzFassen(niveau),
    plakat: {
      bilder: [{ bild: stabBild(gut, { term: kurz }) }],
      schritte: [
        { text: 'Suche alle Teile mit gleichem Buchstaben.', rechnung: lang },
        { text: 'Zähle die a zusammen.', rechnung: as },
        { text: 'Zähle die b zusammen. a und b bleiben getrennt.', rechnung: bs },
      ],
      spaeter: niveau === 'leicht' ? undefined : [{ text: 'Das Zeichen vor einem Teil gehört dazu. Es wandert mit.', rechnung: '4a+b−a+b = 3a+2b' }],
      fehler: [
        { nein: `${kurz} zu ${p + q}ab zusammenfassen.`, ja: `a und b sind verschieden. ${kurz} bleibt so stehen.` },
        niveau === 'leicht' ? { nein: '3a+a = 3a schreiben.', ja: 'Ein a ohne Zahl davor zählt auch: 3a+a = 4a.' } : { nein: 'Bei 4a+b−a die a zu 5a zusammenzählen.', ja: 'Vor dem zweiten a steht ein −. 4a−a = 3a.' },
      ],
    },
  }
}

/** a⁵ : a² als Bruch: Paare aus Zähler und Nenner fallen weg */
function paareWegnehmen(b: string, p: number, q: number): Theorie {
  const T = { z: { e: p }, n: { e: q } }, R = teilText(b, T), r = p - q, wort = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben']
  const bild = (mehr: Partial<BruchBild> = {}) => bruch(b, T.z, T.n, mehr), rest = (kurz: string) => bild({ weg: q, kurz })
  const regel = `${R} = ${pot(b, r)}, denn ${p} − ${q} = ${r}`
  return {
    bildText: 'Ein Bruch aus Karten, auf jeder Karte steht derselbe Buchstabe.',
    schritte: [
      { text: `${R} steht hier als Bruch. Im Zähler liegen ${wort[p]} ${b}, im Nenner ${wort[q]}.`, bild: bild() },
      { text: `${b} : ${b} ist immer 1. Darum darfst du ein ${b} im Zähler und ein ${b} im Nenner zusammen wegnehmen.`, bild: bild({ hell: 1 }) },
      { text: 'Immer zwei Karten, die untereinander liegen, sind ein Paar.', bild: bild(), frage: zahl('Du kannst ', q, ' Paare wegnehmen.', `Im Nenner liegen weniger ${b} als im Zähler. Wie viele finden einen Partner?`, 'Genau, danach ist der Nenner leer.'), geloest: { bild: rest('') } },
      { text: 'Die Paare sind weg. Schau, was im Zähler noch liegt.', bild: rest('?'), frage: zahl('Im Zähler bleiben ', r, ` ${b}.`, `Am Anfang waren es ${p} ${b}. Zähle nur die Karten ohne Strich.`, `Ja, ${p} − ${q} = ${r}.`), geloest: { bild: rest(pot(b, r)), tafel: [regel] } },
      { text: `Also ist ${R} = ${pot(b, r)}. Für ${b} setzen wir nie 0 ein, denn durch 0 kann man nicht teilen.`, bild: rest(pot(b, r)), tafel: [regel] },
      { text: `Zur Probe setzen wir ${b} = 2 ein. ${pot(b, p)} ist dann ${2 ** p}, und ${pot(b, q)} ist ${2 ** q}. Beide Wege geben gleich viel.`, bild: rest(pot(b, r)), tafel: [regel, `${2 ** p} : ${2 ** q} = ${2 ** r}`, `${pot(2, r)} = ${2 ** r}`] },
    ],
    merke: merksatzTeilen(b),
    plakat: {
      bilder: [{ bild: rest(pot(b, r)) }],
      schritte: [
        { text: 'Prüfe zuerst: Ist es derselbe Buchstabe, und wird geteilt?', rechnung: R },
        { text: `Jedes ${b} im Nenner nimmt ein ${b} im Zähler weg. Zieh die Hochzahlen voneinander ab.`, rechnung: `${p} − ${q} = ${r}` },
        { text: 'Schreibe den Buchstaben mit der neuen Hochzahl.', rechnung: `${R} = ${pot(b, r)}` },
        { text: 'Bist du unsicher, setze eine Zahl ein.', rechnung: `${b} = 2: ${2 ** p} : ${2 ** q} = ${2 ** r}` },
      ],
      spaeter: [{ text: 'Stehen Zahlen davor, teilst du sie.', rechnung: `12${pot(b, 5)} : (3${pot(b, 2)}) = 4${pot(b, 3)}` }],
      fehler: [
        { nein: `Bei ${pot(b, 6)} : ${pot(b, 2)} die Hochzahlen teilen: 6 : 2.`, ja: `Nimm Paare weg: ${pot(b, 6)} : ${pot(b, 2)} = ${pot(b, 4)}.` },
        { nein: `${pot(b, 4)} : ${pot(b, 4)} = 0 schreiben, weil nichts mehr da ist.`, ja: `Gleich viel geteilt durch gleich viel ist 1: ${pot(b, 4)} : ${pot(b, 4)} = 1.` },
      ],
    },
  }
}
/** Potenzen malnehmen: Zwei Ketten hängen zusammen. einzel: Hochzahl für das Beispiel mit einem einzelnen Buchstaben */
/** (a²)³ sind drei gleiche Päckchen. Zum Vergleich: a² ⋅ a³ sind zwei verschiedene Ketten */
function gleichePaeckchen(b: string, p: number, n: number): Theorie {
  const P = { teil: { e: p }, n }, K = packTerm(b, P), A = `${pot(b, p)} ⋅ ${pot(b, n)}`, regel = `${K} = ${pot(b, p * n)}, denn ${n} ⋅ ${p} = ${p * n}`, summe = `${A} = ${pot(b, p + n)}, denn ${p} + ${n} = ${p + n}`
  const paeckchen = (kurz?: string) => packBild(b, P, { kurz }), neben = (kurz?: string) => ketten(b, [{ e: p }, { e: n }], { zusammen: true, kurz })
  return {
    bildText: 'Päckchen mit Karten, auf jeder Karte steht derselbe Buchstabe.',
    schritte: [
      { text: `In diesem Päckchen liegt ${pot(b, p)}. Das sind ${p} Karten mit ${b}.`, bild: packBild(b, { teil: { e: p }, n: 1 }, { raum: n }) },
      { text: `Bei ${K} steht nach der Klammer die Hochzahl ${n}. Sie sagt: Es sind ${n} solche Päckchen. Dazwischen steht immer ein\u00a0⋅.`, bild: paeckchen() },
      { text: 'Alle Päckchen sind gleich gross. Zähle die Buchstaben.', bild: paeckchen('?'), frage: zahl('Zusammen sind es ', p * n, ' Buchstaben.', `Es sind ${n} Päckchen, und in jedem liegen ${p} ${b}.`, `Ja, ${n} ⋅ ${p} = ${p * n}.`), geloest: { bild: paeckchen(pot(b, p * n)), tafel: [regel] } },
      { text: 'Weil alle Päckchen gleich gross sind, musst du nicht einzeln zählen. Du rechnest die Hochzahlen mit\u00a0⋅.', bild: paeckchen(pot(b, p * n)), tafel: [regel] },
      { text: `Vergleiche mit ${A}. Hier ist keine Klammer. Es sind zwei verschiedene Ketten, die zusammenhängen.`, bild: neben('?'), tafel: [regel], frage: zahl('Zusammen sind es ', p + n, ' Buchstaben.', `In der ersten Kette steht ${b} ${p}-mal, in der zweiten ${n}-mal.`, `Genau, ${p} + ${n} = ${p + n}.`), geloest: { bild: neben(pot(b, p + n)), tafel: [regel, summe] } },
      { text: 'Schau also immer zuerst, ob eine Klammer da ist. Mit Klammer rechnest du die Hochzahlen mit ⋅, ohne Klammer zählst du sie zusammen.', bild: paeckchen(pot(b, p * n)), tafel: [regel, summe] },
    ],
    merke: MERKSATZ_HOCH,
    plakat: {
      bilder: [{ bild: paeckchen(pot(b, p * n)) }],
      schritte: [
        { text: 'Schau zuerst, was in der Klammer steht. Das liegt in einem Päckchen.', rechnung: pot(b, p) },
        { text: 'Die Hochzahl nach der Klammer sagt, wie viele Päckchen es sind.', rechnung: `${K} = ${Array.from({ length: n }, () => pot(b, p)).join(' ⋅ ')}` },
        { text: 'Rechne die Hochzahlen mit ⋅.', rechnung: `${n} ⋅ ${p} = ${p * n}` },
        { text: 'Schreibe den Buchstaben mit der neuen Hochzahl.', rechnung: `${K} = ${pot(b, p * n)}` },
      ],
      spaeter: [{ text: 'Liegt auch eine Zahl im Päckchen, kommt sie in jedem vor.', rechnung: `(2${pot(b, 2)})³ = 8${pot(b, 6)}` }],
      fehler: [
        { nein: `Bei ${K} die Hochzahlen zusammenzählen: ${p} + ${n}.`, ja: `Es sind gleiche Päckchen: ${K} = ${pot(b, p * n)}.` },
        { nein: `Bei ${A} die Hochzahlen mit ⋅ rechnen.`, ja: `Ohne Klammer zählst du zusammen: ${A} = ${pot(b, p + n)}.` },
      ],
    },
  }
}
function kettenZusammen(b: string, p: number, q: number, einzel: number): Theorie {
  const T = [{ e: p }, { e: q }], s = p + q, E = [{ e: einzel }, { e: 1 }], P = `${pot(b, p)} ⋅ ${pot(b, q)}`, w = (e: number) => 2 ** e
  const offen = ketten(b, T), ganz = (kurz?: string) => ketten(b, T, { zusammen: true, kurz }), regel = `${P} = ${pot(b, s)}, denn ${p} + ${q} = ${s}`
  return {
    bildText: 'Ketten aus Karten, auf jeder Karte steht derselbe Buchstabe.',
    schritte: [
      { text: `Hier liegen zwei Ketten: ${pot(b, p)} und ${pot(b, q)}. Die Hochzahl sagt, wie oft ${b} in der Kette steht.`, bild: offen },
      { text: `Wir rechnen ${P}. Jetzt steht auch zwischen den Ketten ein ⋅. Darum hängen sie zusammen.`, bild: ganz() },
      { text: 'Aus zwei Ketten ist eine einzige geworden. Zähle die Buchstaben.', bild: ganz('?'), frage: zahl('Zusammen sind es ', s, ' Buchstaben.', `In der ersten Kette steht ${b} ${p}-mal, in der zweiten ${q}-mal.`, `Ja, ${p} + ${q} = ${s}.`), geloest: { bild: ganz(pot(b, s)), tafel: [regel] } },
      { text: 'Du musst die Ketten also nicht jedes Mal aufschreiben. Es reicht, wenn du die Hochzahlen zusammenzählst.', bild: ganz(pot(b, s)), tafel: [regel] },
      { text: `Hier hat das zweite ${b} keine Hochzahl. Es steht einfach einmal da.`, bild: ketten(b, E, { zusammen: true, kurz: '?' }), tafel: [regel], frage: zahl(`Die Hochzahl vom Ergebnis ist `, einzel + 1, '.', `Das einzelne ${b} gehört auch zur Kette. Zähle es mit.`, `Genau, ${einzel} + 1 = ${einzel + 1}.`), geloest: { bild: ketten(b, E, { zusammen: true, kurz: pot(b, einzel + 1) }), tafel: [regel, `${pot(b, einzel)} ⋅ ${b} = ${pot(b, einzel + 1)}, denn ${einzel} + 1 = ${einzel + 1}`] } },
      { text: `Zur Probe setzen wir ${b} = 2 ein. ${pot(b, p)} ist dann ${w(p)}, und ${pot(b, q)} ist ${w(q)}. Beide Wege geben gleich viel.`, bild: ganz(pot(b, s)), tafel: [regel, `${w(p)} ⋅ ${w(q)} = ${w(s)}`, `${pot(2, s)} = ${w(s)}`] },
    ],
    merke: MERKSATZ_MAL,
    plakat: {
      bilder: [{ bild: ganz(pot(b, s)) }],
      schritte: [
        { text: 'Prüfe zuerst: Ist es überall derselbe Buchstabe, und steht ein ⋅ dazwischen?', rechnung: P },
        { text: 'Zähle die Hochzahlen zusammen.', rechnung: `${p} + ${q} = ${s}` },
        { text: 'Schreibe den Buchstaben mit der neuen Hochzahl.', rechnung: `${P} = ${pot(b, s)}` },
        { text: 'Ein Buchstabe ohne Hochzahl zählt als einer.', rechnung: `${pot(b, einzel)} ⋅ ${b} = ${pot(b, einzel + 1)}` },
      ],
      spaeter: [{ text: 'Stehen Zahlen davor, rechnest du sie mit ⋅.', rechnung: `2${pot(b, 2)} ⋅ 5${pot(b, 3)} = 10${pot(b, 5)}` }],
      fehler: [
        { nein: `Die Hochzahlen mit ⋅ rechnen: ${p} ⋅ ${q}.`, ja: `Zähle sie zusammen: ${P} = ${pot(b, s)}.` },
        { nein: `Bei ${pot(b, einzel)} ⋅ ${b} das einzelne ${b} vergessen.`, ja: `Es zählt mit: ${pot(b, einzel)} ⋅ ${b} = ${pot(b, einzel + 1)}.` },
      ],
    },
  }
}
/** Zahlen einsetzen: Ein Band von n Zentimetern wird in d gleich lange Stücke geschnitten, a davon sind gefärbt */
function bandStuecke({ a, d, n, summe }: NonNullable<BruchStation['band']>): Theorie {
  const t: BruchTerm = { a, z: 0, d }, eins = n / d, w = bruchWert(t, n), alle = Array.from({ length: a }, (_, i) => i), stueck = `n/${d}`, name = bruchText(t)
  const bild = (mehr: Partial<BandBild>): BandBild => ({ art: 'band', d, farbig: [], laenge: 'n cm', ...mehr }), zahlen = `n = ${n}`
  const zuerstTeilen = [`${n} : ${d} = ${eins}`, `${a} ⋅ ${eins} = ${w}`], zuerstZaehler = rechenweg(t, n)
  const s: BruchTerm | null = summe ? { a: 1, z: summe.z, d: summe.d } : null
  const mitSumme = summe && s ? [{ text: `An ein Band von n Zentimetern klebst du noch ${summe.z} cm. Dann schneidest du alles zusammen in ${s.d} gleich lange Stücke. Ein Stück ist ${bruchText(s)} cm lang.`, bild: bild({ d: s.d, farbig: [0], stueck: bruchText(s), laenge: 'n cm', zusatz: { text: `${summe.z} cm`, anteil: summe.z / (summe.n + summe.z) } }) },
    { text: `Der Bruchstrich geht unter der ganzen Summe durch. Darum rechnest du sie zuerst aus. So geht es für n = ${summe.n}.`, bild: bild({ d: s.d, farbig: [0], laenge: `n = ${summe.n}`, zusatz: { text: `${summe.z} cm`, anteil: summe.z / (summe.n + summe.z) }, zusammen: `${bruchWert(s, summe.n)} cm` }), tafel: rechenweg(s, summe.n) }] : []
  return {
    bildText: 'Ein Band, das in gleich lange Stücke geschnitten ist. Einige Stücke sind gefärbt.',
    schritte: [
      { text: `Dieses Band ist n Zentimeter lang. Du schneidest es in ${d} gleich lange Stücke. Ein Stück ist ${stueck} cm lang.`, bild: bild({ farbig: [0], stueck }) },
      { text: `Hier sind ${a} Stücke gefärbt. Zusammen sind sie ${name} cm lang.`, bild: bild({ farbig: alle, stueck, zusammen: name }) },
      { text: `Jetzt ist das Band ${n} cm lang. Für n setzt du also ${n} ein. Rechne zuerst ein einziges Stück aus.`, bild: bild({ farbig: [0], laenge: zahlen, stueck: '?' }), frage: zahl('Ein Stück ist ', eins, ' cm lang.', `Das Band ist ${n} cm lang und hat ${d} gleich lange Stücke. Teile.`, `Ja, ${zuerstTeilen[0]}.`), geloest: { bild: bild({ farbig: [0], laenge: zahlen, stueck: String(eins) }), tafel: [zuerstTeilen[0]] } },
      { text: `Ein Stück kennst du nun. Gefärbt sind aber ${a} Stücke.`, bild: bild({ farbig: alle, laenge: zahlen, stueck: String(eins), zusammen: '?' }), tafel: [zuerstTeilen[0]], frage: zahl('Zusammen sind sie ', w, ' cm lang.', `Ein Stück ist ${eins} cm lang. Wie lang sind ${a} davon?`, `Genau, ${zuerstTeilen[1]}.`), geloest: { bild: bild({ farbig: alle, laenge: zahlen, stueck: String(eins), zusammen: `${w} cm` }), tafel: zuerstTeilen } },
      { text: `Es geht auch andersherum: Rechne zuerst den Zähler ${a}n aus und teile dann durch ${d}. Es kommt gleich viel heraus.`, bild: bild({ farbig: alle, laenge: zahlen, stueck: String(eins), zusammen: `${w} cm` }), tafel: zuerstZaehler },
      ...mitSumme,
    ],
    merke: MERKSATZ_EINSETZEN,
    plakat: {
      bilder: [{ bild: bild({ farbig: alle, stueck, zusammen: name }) }],
      schritte: [
        { text: 'Setze die Zahl für n ein.', rechnung: `${name} für n = ${n}` },
        { text: 'Rechne zuerst den ganzen Zähler aus.', rechnung: zuerstZaehler[0] },
        { text: 'Teile dann durch den Nenner.', rechnung: zuerstZaehler[1] },
        ...(summe && s ? [{ text: `Auch eine Summe im Zähler rechnest du zuerst ganz aus, zum Beispiel ${bruchText(s)} für n = ${summe.n}.`, rechnung: rechenweg(s, summe.n).join(', ') }] : []),
      ],
      fehler: [
        { nein: `${name} als ${a}n − ${d} lesen.`, ja: `Der Bruchstrich bedeutet geteilt: ${name} ist ${a}n : ${d}.` },
        summe && s ? { nein: `Bei ${bruchText(s)} nur die ${summe.z} teilen.`, ja: `Der Bruchstrich geht unter dem ganzen Zähler durch. Rechne zuerst n+${summe.z}.` } : { nein: `Bei ${name} nur ein Stück ausrechnen.`, ja: `${stueck} ist ein Stück, ${name} sind ${a} Stücke.` },
      ],
    },
  }
}
/** Immer k Stücke zusammenkleben: Aus 4n/6 wird 2n/3. Bei einer Summe wird das ganze Band halb so lang und halb so oft geschnitten */
function bandKleben({ a, d, summe: q }: NonNullable<BruchStation['kuerzen']>): Theorie {
  const t = { a, z: 0, d, b: 'n' }, k = groesste(t), g = gekuerzt(t), vorher = kText(t), nachher = kText(g), n = 2 * d, w = (a * n) / d
  const bild = (geklebt: boolean, mehr: Partial<BandBild> = {}): BandBild => klebeBild(t, geklebt ? k : 1, { titel: undefined, ...mehr }), stueck = `n/${g.d}`
  const teilen = [`${kn(a)} : ${k} = ${kn(g.a)}`, `${d} : ${k} = ${g.d}`], probe = (x: { a: number; d: number }) => [...(x.a > 1 ? [`${x.a} ⋅ ${n} = ${x.a * n}`] : []), `${x.a * n} : ${x.d} = ${w}`].join(', ')
  const lang = q ? { a: 2, z: 2 * q, d: 4, b: 'n' } : null, kurz = lang ? gekuerzt(lang) : null
  const halb = (x: { a: number; z: number; d: number; b: string }, halb: boolean): BandBild => ({ art: 'band', d: x.d, farbig: [0], laenge: `${kn(x.a)} cm`, zusatz: { text: `${x.z} cm`, anteil: 0.4 }, stueck: kText(x), halb })
  return {
    bildText: 'Ein Band, das in gleich lange Stücke geschnitten ist. Immer gleich viele Stücke werden zusammengeklebt.',
    schritte: [
      { text: `Dieses Band ist n Zentimeter lang und in ${d} Stücke geschnitten. ${a} davon sind gefärbt. Zusammen sind sie ${vorher} cm lang.`, bild: bild(false, { zusammen: vorher }) },
      { text: `Jetzt kleben immer ${k} Stücke zusammen. Am Band wird dabei nichts kürzer und nichts länger.`, bild: bild(true), frage: zahl('Das Band hat jetzt ', g.d, ' grosse Stücke.', `Es waren ${d} kleine Stücke. Immer ${k} davon sind jetzt ein grosses.`, `Ja, ${teilen[1]}.`), geloest: { bild: bild(true), tafel: [teilen[1]] } },
      { text: 'Schau nun auf die Farbe.', bild: bild(true, { zusammen: '?' }), tafel: [teilen[1]], frage: zahl('Gefärbte grosse Stücke: ', g.a, '', `Gefärbt waren ${a} kleine Stücke. Immer ${k} davon sind jetzt ein grosses.`, `Genau, ${a} : ${k} = ${g.a}.`), geloest: { bild: bild(true, { stueck, zusammen: nachher }), tafel: [teilen[1], `${a} : ${k} = ${g.a}`] } },
      { text: `Es ist immer noch gleich viel gefärbt. Darum ist ${vorher} gleich viel wie ${nachher}. Zähler und Nenner sind beide durch ${k} geteilt.`, bild: bild(true, { stueck, zusammen: nachher }), tafel: [...teilen, `${vorher} = ${nachher}`] },
      { text: `Prüfe es mit einer Zahl nach, zum Beispiel für n = ${n}. Beide Brüche geben ${w}.`, bild: bild(true, { laenge: `n = ${n}`, zusammen: `${w} cm` }), tafel: [probe(t), probe(g)] },
      ...(lang && kurz ? [
        { text: `Auch mit einer Summe geht es. Dieses Band ist 2n+${lang.z} cm lang und in 4 Stücke geschnitten. Ein Stück ist ${kText(lang)} cm lang.`, bild: halb(lang, false) },
        { text: `Nimm nur die Hälfte vom Band: Es ist noch n+${kurz.z} cm lang und hat 2 Stücke. Ein Stück ist gleich lang wie vorher. Im Zähler ist jeder Teil durch 2 geteilt.`, bild: halb(kurz, true), tafel: [`2n : 2 = n, ${lang.z} : 2 = ${kurz.z}, 4 : 2 = 2`, `${kText(lang)} = ${kText(kurz)}`] },
      ] : []),
    ],
    merke: MERKSATZ_KUERZEN,
    plakat: {
      bilder: [{ bild: bild(true, { stueck, zusammen: `${vorher} = ${nachher}` }) }],
      schritte: [
        { text: 'Suche eine Zahl, die Zähler und Nenner teilt.', rechnung: `${k} teilt ${kn(a)} und ${d}` },
        { text: 'Teile Zähler und Nenner durch diese Zahl.', rechnung: teilen.join(' und ') },
        { text: 'Schreibe den neuen Bruch. Geht es noch weiter?', rechnung: `${vorher} = ${nachher}` },
        ...(lang && kurz ? [{ text: 'Bei einer Summe im Zähler teilst du jeden Teil.', rechnung: `${kText(lang)} = ${kText(kurz)}` }] : []),
      ],
      fehler: [
        { nein: `Bei ${vorher} nur den Zähler teilen: ${kn(g.a)}/${d}.`, ja: `Teile Zähler und Nenner durch dieselbe Zahl: ${nachher}.` },
        lang ? { nein: '(n+4)/4 wird zu n+1.', ja: 'Hier geht Kürzen nicht. Auch n gehört zum Zähler und wurde nicht geteilt.' } : { nein: `Bei ${vorher} vom Zähler und vom Nenner ${k} abziehen.`, ja: `Kürzen heisst teilen: ${teilen.join(' und ')}.` },
      ],
    },
  }
}
/** Zwei gleich lange Bänder, verschieden geschnitten: Aus n/2 + n/4 wird 2n/4 + n/4 = 3n/4 */
function baenderZusammen({ d, e, fremd }: NonNullable<BruchStation['zusammen']>): Theorie {
  const s: Summe = { b: 'n', teile: [{ c: 1, d }, { c: 1, d: e }] }, m = e / d, z = m + 1, n = 2 * e, bild = (mehr: Partial<PaarBild> = {}): PaarBild => paarBild(s, mehr)
  const summe = summeText(s), gleich = `${kn(m)}/${e} + n/${e}`, ganz = ergebnis(s), fertig = bild({ k: e, zusammen: ganz }), neu = `n/${d} = ${kn(m)}/${e}`
  const f: Summe | null = fremd ? { b: 'n', teile: fremd.map((x) => ({ c: 1, d: x })) } : null, N = f ? nennerVon(f) : 0, fz = f ? zaehlerVon(f) : 0
  const fText = f ? summeText(f) : '', fGleich = f && fremd ? fremd.map((x) => `${kn(N / x)}/${N}`).join(' + ') : ''
  return {
    bildText: 'Zwei gleich lange Bänder, die verschieden geschnitten sind. Von jedem ist ein Stück gefärbt.',
    schritte: [
      { text: `Diese zwei Bänder sind beide n Zentimeter lang. Vom ersten ist n/${d} gefärbt, vom zweiten n/${e}.`, bild: bild() },
      { text: 'Die gefärbten Stücke sind verschieden gross. So kann man sie nicht zusammenzählen.', bild: bild(), tafel: [`${summe} = ?`] },
      { text: `Schneide auch das erste Band in ${e} Stücke. Dann sind alle Stücke gleich gross.`, bild: bild(), tafel: [`${summe} = ?`], frage: zahl('Vom ersten Band sind dann ', m, ' Stücke gefärbt.', `Aus ${d} Stücken werden ${e}. Wie viele kleine Stücke gibt also ein grosses?`, `Ja, ${neu}.`), geloest: { bild: bild({ k: e }), tafel: [neu] } },
      { text: 'Jetzt kannst du zusammenzählen.', bild: bild({ k: e }), tafel: [neu], frage: zahl('Zusammen sind es ', z, ' Stücke.', 'Zähle die gefärbten Stücke von beiden Bändern.', `Genau, ${m} + 1 = ${z}.`), geloest: { bild: fertig, tafel: [neu, `${gleich} = ${ganz}`] } },
      { text: `Der Nenner sagt, wie gross die Stücke sind. Darum bleibt er ${e}. Nur die Zähler zählst du zusammen.`, bild: fertig, tafel: [`${summe} = ${gleich}`, `${gleich} = ${ganz}`] },
      { text: `Prüfe es mit einer Zahl nach, zum Beispiel für n = ${n}. Beide Wege geben ${(z * n) / e}.`, bild: fertig, tafel: [`${n} : ${d} + ${n} : ${e} = ${n / d} + ${n / e} = ${(z * n) / e}`, `${z} ⋅ ${n} : ${e} = ${(z * n) / e}`] },
      ...(f && fremd ? [
        { text: `Bei ${fText} passt kein Nenner in den anderen. Suche eine Zahl, die in beiden Reihen steht.`, bild: paarBild(f), tafel: fremd.map((x) => `${x}er-Reihe: ${[1, 2, 3, 4, 5].map((i) => i * x).join(', ')}`), frage: zahl('Die erste gemeinsame Zahl ist ', N, '.', 'Lies beide Reihen von vorne. Welche Zahl kommt zuerst in beiden vor?', `Ja, ${N} steht in beiden Reihen.`), geloest: { bild: paarBild(f, { k: N }) } },
        { text: `Schneide beide Bänder in ${N} Stücke. Jetzt sind alle Stücke gleich gross, und du zählst wieder nur die Zähler zusammen.`, bild: paarBild(f, { k: N, zusammen: ergebnis(f) }), tafel: [`${fText} = ${fGleich}`, `${fGleich} = ${bruchTeil('n', fz, N)}`] },
      ] : []),
    ],
    merke: MERKSATZ_ZUSAMMEN,
    plakat: {
      bilder: [{ bild: fertig }],
      schritte: [
        { text: 'Suche einen Nenner, der für beide Brüche passt.', rechnung: `${e} passt für ${d} und ${e}` },
        { text: 'Schreibe die Brüche mit diesem Nenner.', rechnung: neu },
        { text: 'Zähle die Zähler zusammen. Der Nenner bleibt.', rechnung: `${gleich} = ${ganz}` },
        ...(f && fremd ? [{ text: 'Passt kein Nenner in den anderen, nimmst du die erste gemeinsame Zahl der Reihen.', rechnung: `${fText} = ${fGleich}` }] : []),
      ],
      fehler: [
        { nein: `${summe} = 2n/${d + e} schreiben.`, ja: `Die Nenner werden nie zusammengezählt. Schneide zuerst gleich gross: ${ganz}.` },
        { nein: `Bei n/${d} nur den Nenner ändern: n/${e}.`, ja: `Auch der Zähler ändert sich: ${neu}.` },
      ],
    },
  }
}
/** Franken auf Kinder verteilen: 12/n. Kein Kind da: Durch 0 kann man nicht teilen */
function frankenTeilen({ geld: g, wenig, viel, weg, k }: NonNullable<BruchStation['franken']>): Theorie {
  const bild = (kinder: number, text?: string): FrankenBild => ({ art: 'franken', geld: g, kinder, ...(text ? { text } : {}) }), T = `${g}/n`, minus = `${g}/(n−${weg})`, gruppen = `${g}/(${k}n)`, r = g / k, kurz = `${r}/n`
  const eins = `${g} : ${wenig} = ${g / wenig}`, zwei = `${g} : ${viel} = ${g / viel}`
  return {
    bildText: 'Franken, die gleichmässig auf Kinder verteilt werden',
    schritte: [
      { text: `n Kinder teilen sich ${g} Franken. Jedes bekommt gleich viel, nämlich ${T} Franken. Hier steht der Buchstabe im Nenner.`, bild: bild(0, T) },
      { text: `Jetzt sind es ${wenig} Kinder. Für n setzt du also ${wenig} ein.`, bild: bild(0, T), frage: zahl('Jedes Kind bekommt ', g / wenig, ' Franken.', `Verteile ${g} Franken auf ${wenig} Kinder. Teile.`, `Ja, ${eins}.`), geloest: { bild: bild(wenig, T), tafel: [eins] } },
      { text: `Nun kommen noch mehr Kinder dazu. Es sind ${viel}.`, bild: bild(wenig, T), tafel: [eins], frage: zahl('Jedes Kind bekommt ', g / viel, ' Franken.', `Verteile ${g} Franken auf ${viel} Kinder. Teile.`, `Ja, ${zwei}. Je grösser der Nenner, desto weniger bekommt jedes.`), geloest: { bild: bild(viel, T), tafel: [eins, zwei] } },
      { text: 'Ist kein Kind da, kann man nichts verteilen. Durch 0 kann man nicht teilen. Darum darf n hier nicht 0 sein.', bild: { ...bild(0, T), niemand: true }, tafel: [`${g} : 0 geht nicht`] },
      { text: `Wollen ${weg} Kinder kein Geld, teilen nur noch n−${weg} Kinder. Jedes bekommt ${minus} Franken. Für n = ${weg} ist der Nenner 0. Diese Zahl ist hier verboten.`, bild: { ...bild(0, minus), niemand: true }, tafel: [`${weg} − ${weg} = 0`, `n = ${weg} ist verboten`] },
      { text: `Jetzt sind es ${k} Gruppen mit je n Kindern, zusammen ${k}n Kinder. Jedes Kind bekommt ${gruppen} Franken.`, bild: bild(0, gruppen), frage: zahl('Zuerst bekommt jede Gruppe ', r, ' Franken.', `Verteile ${g} Franken auf ${k} Gruppen.`, `Ja, ${g} : ${k} = ${r}.`), geloest: { bild: bild(k, gruppen), tafel: [`${g} : ${k} = ${r}`] } },
      { text: `In jeder Gruppe teilen sich n Kinder diese ${r} Franken, jedes bekommt also ${kurz}. Beim Kürzen teilst du ${g} und ${k} durch ${k}.`, bild: bild(k, `${gruppen} = ${kurz}`), tafel: [`${g} : ${k} = ${r}`, `${k} : ${k} = 1`] },
    ],
    merke: MERKSATZ_NENNER,
    plakat: {
      bilder: [{ bild: bild(wenig, T) }],
      schritte: [
        { text: 'Setze die Zahl in den Nenner ein und teile.', rechnung: `${T} für n = ${wenig}: ${g / wenig}` },
        { text: 'Der Nenner darf nie 0 werden. Suche diese verbotene Zahl.', rechnung: `${minus}: n = ${weg} ist verboten` },
        { text: 'Beim Kürzen teilst du Zähler und Nenner durch dieselbe Zahl.', rechnung: `${gruppen} = ${kurz}` },
        { text: 'Steht der Buchstabe in Zähler und Nenner, streichst du immer ein Paar.', rechnung: '8a/(12a²) = 2/(3a)' },
      ],
      fehler: [
        { nein: `${gruppen} = ${kn(r)} schreiben.`, ja: `Der Buchstabe steht im Nenner und bleibt dort: ${kurz}.` },
        { nein: `Bei ${minus} ist die 0 verboten.`, ja: `Der Nenner muss 0 werden. Das passiert für n = ${weg}.` },
      ],
    },
  }
}
/** Hochzahlen verstehen: In jeder Runde schickt jedes Kind die Nachricht an b neue Kinder */
function nachrichtWeiter(wer: string, b: number): Theorie {
  const w = (e: number) => b ** e, zeile = (e: number) => `Runde ${e}: ${kette(b, e)} = ${w(e)}`, bild = (runden: number, zahlen: Record<number, number | '?'>, hell?: number) => nachricht(wer, b, runden, { platz: 4, zahlen, hell })
  const eins = { 1: b }, zwei = { ...eins, 2: w(2) }, drei = { ...zwei, 3: w(3) }, vier = { ...drei, 4: w(4) }
  const lang = [zeile(3), zeile(4), `Kurz: ${pot(b, 4)} = ${w(4)}`]
  return {
    bildText: 'Eine Zeile mit Punkten für jede Runde. Jeder Punkt ist ein Kind, das die Nachricht bekommt.',
    schritte: [
      { text: `${wer} schickt eine Nachricht an ${b} Kinder. Das ist die 1. Runde.`, bild: bild(1, eins, 1) },
      { text: `Jedes dieser Kinder schickt die Nachricht an ${b} neue Kinder weiter. Das ist die 2. Runde.`, bild: bild(1, { ...eins, 2: '?' }),
        frage: zahl('In der 2. Runde bekommen sie ', w(2), ' Kinder.', `Es sind ${b} Kinder, und jedes schickt die Nachricht an ${b} neue.`, `Ja, ${kette(b, 2)} = ${w(2)}.`), geloest: { bild: bild(2, zwei, 2), tafel: [zeile(2)] } },
      { text: `In der 3. Runde schickt wieder jedes Kind die Nachricht an ${b} neue Kinder. Darum rechnest du noch einmal ⋅ ${b}.`, bild: bild(2, { ...zwei, 3: '?' }), tafel: [zeile(2)],
        frage: zahl('In der 3. Runde bekommen sie ', w(3), ' Kinder.', `In der 2. Runde sind es ${w(2)} Kinder. Rechne ⋅ ${b}.`, `Genau, ${kette(b, 3)} = ${w(3)}.`), geloest: { bild: bild(3, drei, 3), tafel: [zeile(2), zeile(3)] } },
      { text: `In der 4. Runde ist die Kette schon lang: Die ${b} steht viermal da. Das schreibt man kurz als ${pot(b, 4)} und sagt «${b} hoch 4».`, bild: bild(4, vier, 4), tafel: lang },
      { text: `Die kleine 4 ist die Hochzahl. Sie sagt, wie oft die ${b} in der Kette steht.`, bild: bild(4, vier), tafel: lang },
      { text: 'Das geht auch mit einem Buchstaben. Schickt jedes Kind die Nachricht an a Kinder, sind es in der 4. Runde a⁴ Kinder.', bild: bild(4, vier), tafel: [...lang, `${kette('a', 4)} = a⁴`] },
    ],
    merke: MERKSATZ_HOCHZAHL,
    plakat: {
      bilder: [{ bild: bild(4, vier) }],
      schritte: [
        { text: 'Schau, was in der Kette steht.', rechnung: kette(b, 4) },
        { text: 'Zähle, wie oft es dort steht. Das ist die Hochzahl.', rechnung: `${kette(b, 4)} = ${pot(b, 4)}` },
        { text: 'Zum Ausrechnen schreibst du die Kette wieder auf.', rechnung: `${pot(b, 4)} = ${kette(b, 4)} = ${w(4)}` },
        { text: 'Mit einem Buchstaben geht es genauso.', rechnung: `${kette('a', 4)} = a⁴` },
      ],
      spaeter: [{ text: 'Steht eine Zahl davor, gehört die Hochzahl nur zum Buchstaben.', rechnung: '2a³ = 2 ⋅ a ⋅ a ⋅ a' }],
      fehler: [
        { nein: `${pot(b, 4)} als ${b} ⋅ 4 rechnen.`, ja: `${pot(b, 4)} ist eine Kette: ${kette(b, 4)} = ${w(4)}.` },
        { nein: 'a³ und 3a verwechseln.', ja: 'a³ ist a ⋅ a ⋅ a, aber 3a ist a+a+a.' },
      ],
    },
  }
}
/** Faktoren herausziehen: zwei gleich breite Rechtecke, zuerst die Breite, dann die Längen */
function gemeinsameBreite(p: Paar): Theorie {
  const A = `${p.g * p.a}n`, B = String(p.g * p.b), a = teil(p.a, 0, 'n'), b = String(p.b), g = p.g, t = summe(p, 'n'), k = produkt(p, 'n'), ganz = teil(p.a, p.b, 'n')
  const f = (mehr: Parameters<typeof faktorBild>[2] = {}) => faktorBild(p, 'n', { hoehe: g, ...mehr })
  return {
    bildText: 'Zwei gleich breite Rechtecke nebeneinander',
    schritte: [
      { text: `Diese zwei Rechtecke sind gleich breit. Das erste hat die Fläche ${A}, das zweite hat die Fläche ${B}.`, bild: f() },
      { text: `Die Breite muss zu beiden Flächen passen. Darum suchst du eine Zahl, die in ${A} und in ${B} steckt.`, bild: f({ breite: '?' }), tafel: [`Fläche: ${t}`],
        frage: zahl('Die grösste passende Breite ist ', g, '.', `Durch welche Zahlen kannst du ${p.g * p.a} und ${B} teilen? Nimm die grösste.`, `Ja, die ${g} steckt in beiden Flächen.`), geloest: { bild: f({ breite: g }), tafel: [`Fläche: ${t}`, `Breite: ${g}`] } },
      { text: `Das erste Rechteck ist ${a} lang, denn ${A} ÷ ${g} = ${a}.`, bild: f({ breite: g, lang: [a, undefined] }), tafel: [`Fläche: ${t}`, `Breite: ${g}`],
        frage: zahl('Das zweite Rechteck ist ', p.b, ' lang.', `Seine Fläche ist ${B}, seine Breite ist ${g}.`, `Genau, ${B} ÷ ${g} = ${b}.`), geloest: { bild: f({ breite: g, lang: [a, b] }) } },
      { text: `Zusammen sind sie ${ganz} lang und ${g} breit. Die Fläche ist gleich geblieben, nur anders geschrieben.`, bild: f({ breite: g, lang: [a, b], ganz }), tafel: [`Fläche: ${t}`, `Breite: ${g}`, `${t} = ${k}`] },
      { text: `Die ${g} steht jetzt vor der Klammer. Zur Kontrolle multiplizierst du aus: Es kommt wieder ${t} heraus.`, bild: f({ breite: g, lang: [a, b], ganz }), tafel: [`Fläche: ${t}`, `Breite: ${g}`, `${t} = ${k}`, `Kontrolle: ${k} = ${t}`] },
    ],
    merke: MERKSATZ_FAKTOR,
    plakat: {
      bilder: [{ bild: f({ breite: g, lang: [a, b], ganz, term: `${t} = ${k}` }) }],
      schritte: [
        { text: 'Suche die grösste Zahl, die in beiden Teilen steckt.', rechnung: `${t}: die ${g}` },
        { text: 'Teile beide Teile durch diese Zahl.', rechnung: `${a} und ${b}` },
        { text: 'Schreibe die Zahl vor die Klammer.', rechnung: k },
        { text: 'Multipliziere zur Kontrolle aus.', rechnung: `${k} = ${t}` },
      ],
      spaeter: [{ text: 'Fertig bist du, wenn in der Klammer keine Zahl mehr in beiden Teilen steckt.' }],
      fehler: [
        { nein: `${t} = ${g}(${teil(p.a, p.g * p.b, 'n')}) schreiben.`, ja: `Auch die ${B} wird geteilt: ${k}.` },
        { nein: '12n+18 = 2(6n+9) schreiben und aufhören.', ja: 'In 6n und 9 steckt noch die 3: 6(2n+3).' },
      ],
    },
  }
}
/** Klammer im Quadrat: Ein Quadrat wächst auf beiden Seiten um b */
function klammerImQuadrat(b: number): Theorie {
  const q: Quadrat = { L: 'n', k: 1, b }, s = `n+${b}`, h = `(${s})²`, st = `${b}n`, zwei = beideStuecke(q), bb = String(b * b), t = quadratAls(q), n = 10
  const f = (texte: [string, string, string, string], hell?: number[]) => quadratBild(q, texte, hell ? { hell } : {})
  return {
    bildText: 'Ein Quadrat, das auf beiden Seiten gewachsen ist',
    schritte: [
      { text: `Ein Quadrat mit der Seite n wird auf beiden Seiten um ${b} grösser. Die neue Seite ist ${s}.`, bild: f(['n²', '', '', '']) },
      { text: `Das alte Quadrat ist n² gross, das kleine Quadrat ${b} ⋅ ${b} = ${bb}. Zwei Stücke fehlen noch.`, bild: f(['n²', '', '', bb], [0, 3]) },
      { text: `Das helle Stück ist ${b} lang und n breit.`, bild: f(['n²', '?', '', bb], [1]), frage: { vor: 'Dieses Stück ist ', nach: ' gross.', art: 'term', richtig: st, tipp: 'Eine Fläche ist Länge ⋅ Breite. Schreibe zuerst die Zahl, dann den Buchstaben.', danach: `Ja, das Stück ist ${st} gross.` }, geloest: { bild: f(['n²', st, '', bb], [1]) } },
      { text: 'Dieses Stück kommt zweimal vor.', bild: f(['n²', st, st, bb], [1, 2]), frage: { vor: 'Beide Stücke zusammen sind ', nach: ' gross.', art: 'term', richtig: zwei, tipp: `Ein Stück ist ${st} gross. Zähle beide zusammen.`, danach: `Genau, ${st} und ${st} sind zusammen ${zwei}.` } },
      { text: 'Das ganze Quadrat besteht aus allen vier Teilen.', bild: f(['n²', st, st, bb]), tafel: [`${h} = ${langesQuadrat(q)}`, `${h} = ${t}`] },
      { text: `Mach die Probe mit n = ${n}. Ohne die beiden Stücke wäre es zu wenig.`, bild: wertBild(q, n), tafel: [`${n + b} ⋅ ${n + b} = ${(n + b) ** 2}`, `${n * n} + ${2 * b * n} + ${bb} = ${(n + b) ** 2}`, `Nur ${n * n} + ${bb} = ${n * n + b * b}`] },
    ],
    merke: merksatzQuadrat(b),
    plakat: {
      bilder: [{ bild: vollesQuadrat(q, { term: `${h} = ${t}` }) }],
      schritte: [
        { text: 'Schreibe die Klammer zweimal auf.', rechnung: `(${s})(${s})` },
        { text: 'Berechne die beiden Quadrate.', rechnung: `n² und ${bb}` },
        { text: 'Berechne die beiden gleichen Stücke.', rechnung: `${st} und ${st}` },
        { text: 'Zähle alle vier Teile zusammen.', rechnung: t },
      ],
      fehler: [
        { nein: `${h} = n²+${bb} schreiben.`, ja: `Zwei Stücke mit ${st} gehören auch dazu.` },
        { nein: `${h} = n²+${st}+${bb} schreiben.`, ja: `Das Stück ${st} kommt zweimal vor: ${zwei}.` },
      ],
    },
  }
}
/** Dritte Formel: Der Streifen am Ende wird umgelegt, es entsteht fast ein Quadrat */
function streifenUmlegen(b: number): Theorie {
  const q = String(b * b), formel = `${paarText('n', b)} = ${paarTerm('n', b)}`, rechnung = '19 ⋅ 21 = (20−1)(20+1)'
  return {
    bildText: 'Ein Rechteck, dessen Streifen am Ende umgelegt wird',
    schritte: [
      { text: `Dieses Rechteck ist n+${b} lang und n−${b} breit. Der Streifen am Ende ist ${b} breit.`, bild: streifen('n', b, 'ende') },
      { text: 'Schneide den Streifen ab und leg ihn an die lange Seite.', bild: streifen('n', b, 'unten') },
      { text: 'Jetzt ist es fast ein Quadrat mit der Seite n. Es fehlt nur eine Ecke.', bild: streifen('n', b, 'unten', { ecke: '?' }), frage: zahl('Die Ecke ist ', b * b, ' gross.', `Sie ist ${b} lang und ${b} breit. Rechne Länge ⋅ Breite.`, `Ja, ${b} ⋅ ${b} = ${q}.`), geloest: { bild: streifen('n', b, 'unten', { ecke: q }) } },
      { text: `Das ganze Quadrat ist n² gross. Davon ziehst du die Ecke ab.`, bild: streifen('n', b, 'unten', { ecke: q }), tafel: [formel] },
      { text: 'Das hilft dir beim Rechnen. 19 und 21 sind beide um 1 von 20 entfernt.', bild: streifen('20', 1, 'unten', { ecke: '1' }), tafel: [formel, rechnung], frage: zahl('19 ⋅ 21 = ', 399, '', '20 ⋅ 20 = 400. Welches kleine Quadrat musst du noch abziehen?', 'Genau, 400 − 1 = 399.'), geloest: { tafel: [formel, rechnung, '400 − 1 = 399'] } },
    ],
    merke: MERKSATZ_FORMELN,
    plakat: {
      bilder: [{ bild: streifen('n', b, 'unten', { ecke: q, term: formel }) }],
      schritte: [
        { text: 'Suche die runde Zahl genau in der Mitte.', rechnung: '19 ⋅ 21: die 20' },
        { text: 'Schreibe zwei Klammern.', rechnung: '(20−1)(20+1)' },
        { text: 'Rechne grosses Quadrat − kleines Quadrat.', rechnung: '400 − 1 = 399' },
      ],
      spaeter: [{ text: 'Eine Zahl im Quadrat: Zwei Stücke kommen weg, das kleine Quadrat kommt dazu.', rechnung: '29² = 900 − 60 + 1 = 841' }],
      fehler: [
        { nein: 'Für 19 ⋅ 21 nur 20 ⋅ 20 rechnen.', ja: 'Das kleine Quadrat fehlt noch: 400 − 1 = 399.' },
        { nein: '(n−3)² = n²−9 schreiben.', ja: 'Zwei Streifen kommen weg, die Ecke kommt zurück: n²−6n+9.' },
      ],
    },
  }
}
/** Klammer mal Klammer: ein Garten aus vier Feldern */
function vierFelderGarten({ p, q }: Zwei): Theorie {
  const z: Zwei = { L: 'n', p, q }, k = malText('n', p, q), lang = langeSumme('n', p, q), t = flaechenTerm('n', p, q), [a, b, l] = [`${p}n`, `${q}n`, String(p * q)]
  const f = (texte: [string, string, string, string], hell?: number[]) => felder(z, { felder: texte, ...(hell ? { hell } : {}) })
  return {
    bildText: 'Ein Garten, durch zwei Linien in vier Felder geteilt',
    schritte: [
      { text: `Dieser Garten ist ${seite('n', p)} lang und ${seite('n', q)} breit. Zwei Linien teilen ihn in vier Felder.`, bild: f(['', '', '', '']) },
      { text: 'Das grosse Feld ist n lang und n breit. Seine Fläche ist n².', bild: f(['n²', '', '', ''], [0]), tafel: [`Garten: ${k}`] },
      { text: `Das helle Feld ist n lang und ${q} breit.`, bild: f(['n²', '', '?', ''], [2]), tafel: [`Garten: ${k}`],
        frage: { vor: 'Dieses Feld ist ', nach: ' gross.', art: 'term', richtig: b, tipp: 'Eine Fläche ist Länge ⋅ Breite. Schreibe zuerst die Zahl, dann den Buchstaben.', danach: `Ja, das Feld ist ${b} gross.` }, geloest: { bild: f(['n²', '', b, ''], [2]) } },
      { text: `Dieses Feld ist ${p} lang und n breit, also ${a} gross. Jetzt fehlt nur noch das kleinste Feld.`, bild: f(['n²', a, b, '?'], [1, 3]), tafel: [`Garten: ${k}`],
        frage: zahl('Das kleinste Feld ist ', p * q, ' gross.', `Es ist ${p} lang und ${q} breit. Zähle nicht zusammen, sondern rechne Länge ⋅ Breite.`, `Genau, ${p} ⋅ ${q} = ${l}.`), geloest: { bild: f(['n²', a, b, l], [3]) } },
      { text: 'Der ganze Garten besteht aus allen vier Feldern.', bild: f(['n²', a, b, l]), tafel: [`Garten: ${k}`, `${k} = ${lang}`] },
      { text: `Die Felder ${a} und ${b} fasst du zusammen. Das sind ${p + q}n.`, bild: f(['n²', a, b, l], [1, 2]), tafel: [`Garten: ${k}`, `${k} = ${lang}`, `${k} = ${t}`] },
    ],
    merke: MERKSATZ_KLAMMERN,
    plakat: {
      bilder: [{ bild: volleFelder(z, { term: `${k} = ${t}` }) }],
      schritte: [
        { text: 'Teile das Rechteck in vier Felder.', rechnung: k },
        { text: 'Berechne jedes Feld: Länge ⋅ Breite.', rechnung: `n², ${a}, ${b}, ${l}` },
        { text: 'Schreibe alle vier Felder auf.', rechnung: lang },
        { text: 'Fasse die Felder mit n zusammen.', rechnung: t },
      ],
      fehler: [
        { nein: `${k} = n²+${l} schreiben.`, ja: `Es sind vier Felder. ${a} und ${b} gehören auch dazu.` },
        { nein: `Die letzte Zahl als ${p} + ${q} = ${p + q} rechnen.`, ja: `Das kleinste Feld ist ${p} ⋅ ${q} = ${l} gross.` },
      ],
    },
  }
}
/** Umfang: ein Garten mit Zaun, danach liegt ein Beet direkt daneben */
function umfangGarten(h: number): Theorie {
  const garten = (mehr: Parameters<typeof rechteck>[2] = {}) => rechteck('n', h, { feld: 8 + h, ...mehr }), beide = (mehr: Parameters<typeof anbau>[4] = {}) => anbau('n', h, h, h, mehr)
  const alle = { 0: true, 1: true, 2: true, 3: true } as const, t1 = umfangTerm(garten().ecken, 'n'), t2 = umfangTerm(beide().ecken, 'n'), lang = `n+${h}`
  return {
    bildText: 'Ein Garten mit angeschriebenen Seiten, später mit einem Beet daneben',
    schritte: [
      { text: `Dieser Garten ist n Meter lang und ${h} Meter breit. Rundherum kommt ein Zaun.`, bild: garten() },
      { text: 'Für den Zaun gehst du einmal um den ganzen Garten herum. Dieser Weg heisst Umfang.', bild: garten({ schrift: alle, hell: [0, 1, 2, 3] }), tafel: [`Umfang: n+${h}+n+${h}`] },
      { text: 'Die langen Seiten sind gleich lang.', bild: garten({ schrift: alle, hell: [0, 2] }), tafel: [`Umfang: n+${h}+n+${h}`],
        frage: term('Beide langen Seiten zusammen sind ', '2n', ' Meter lang.', 'Zähle n und n zusammen.', 'Ja, n kommt zweimal vor.'), geloest: { tafel: [`Umfang: n+${h}+n+${h}`, 'n+n = 2n'] } },
      { text: `Die kurzen Seiten sind zusammen ${2 * h} Meter lang. So heisst der Umfang kurz ${t1}.`, bild: garten({ schrift: alle, hell: [1, 3] }), tafel: [`Umfang: n+${h}+n+${h}`, `kurz: ${t1}`] },
      { text: `Jetzt liegt ein Beet direkt daneben, ein Quadrat mit der Seite ${h}. Der Zaun kommt um beides zusammen.`, bild: beide({ schrift: { 2: true, 3: true, 4: true, 5: true } }),
        frage: term('Garten und Beet zusammen sind ', lang, ' Meter lang.', 'Der Garten ist n Meter lang. Wie viele Meter kommen dazu?', 'Genau, beide Längen zusammen.'), geloest: { tafel: [`ganze Länge: ${lang}`] } },
      { text: 'Zwischen Garten und Beet braucht es keinen Zaun. Diese Linie liegt im Innern und zählt nicht.', bild: beide({ schrift: { 2: true, 3: true, 4: true, 5: true }, hell: [6] }), tafel: [`ganze Länge: ${lang}`] },
      { text: `Am Rand liegen zwei Seiten mit ${lang} und zwei Seiten mit ${h}.`, bild: beide({ schrift: { 0: true, 1: true, 2: true, 3: true, 4: true, 5: true }, hell: [0, 1, 2, 3, 4, 5] }), tafel: [`ganze Länge: ${lang}`, `Umfang: 2(${lang})+${2 * h} = ${t2}`] },
    ],
    merke: MERKSATZ_UMFANG,
    plakat: {
      bilder: [{ bild: beide({ schrift: { 0: true, 1: true, 2: true, 3: true, 4: true, 5: true }, hell: [0, 1, 2, 3, 4, 5], term: `Umfang: ${t2}` }) }],
      schritte: [
        { text: 'Geh einmal ganz rundherum. Zähle jede Seite am Rand genau einmal.', rechnung: `n+${h}+${h}+${h}+n+${h}` },
        { text: 'Fasse zusammen: zuerst alle n, dann alle Zahlen.', rechnung: t2 },
        { text: 'Fehlt eine Länge, vergleichst du mit der Seite gegenüber.', rechnung: `n und ${h}: ${lang}` },
      ],
      spaeter: [{ text: 'Fehlt bei einem Rechteck eine Ecke, bleibt der Umfang gleich.' }],
      fehler: [
        { nein: `Nur zwei Seiten zählen: ${teil(1, h, 'n')}.`, ja: `Beim Rechteck kommt jede Länge zweimal vor: ${t1}.` },
        { nein: 'Die Linie zwischen Garten und Beet mitzählen.', ja: 'Sie liegt im Innern. Nur der Rand zählt.' },
      ],
    },
  }
}
/** Schräge Seiten: Ein Stück wandert auf die andere Seite, oder eine zweite gleiche Figur kommt dazu */
function schraegeStuecke(h: number): Theorie {
  type Mehr = Parameters<typeof para>[3]
  const P = (mehr: Mehr = {}) => para('n', { a: 1, z: 0 }, h, mehr), D = (mehr: Mehr = {}) => schraegDreieck('n', { a: 4, z: 0 }, h, { feldZwei: true, ...mehr }), T = (mehr: Mehr = {}) => trapez('n', { a: 1, z: 2 }, { a: 1, z: 0 }, h, { feldZwei: true, ...mehr })
  const eins = `Parallelogramm: ${h}n`, zwei = `zwei Dreiecke: ${4 * h}n`, eines = `ein Dreieck: ${2 * h}n`, beide = `zwei Trapeze: ${h}(2n+2) = ${2 * h}n+${2 * h}`, trap = `ein Trapez: ${h}n+${h}`
  return {
    bildText: 'Figuren mit schrägen Seiten, zuerst ein Parallelogramm, dann ein Dreieck und ein Trapez',
    schritte: [
      { text: `Dieses Parallelogramm hat die Grundseite n und die Höhe ${h}. Die Höhe steht senkrecht auf der Grundseite.`, bild: P() },
      { text: 'Du schneidest der Höhe nach ein schräges Stück ab.', bild: P({ schnitt: true }) },
      { text: 'Das Stück passt genau an die andere Seite. Jetzt ist es ein Rechteck. Die Fläche ist gleich geblieben.', bild: P({ schnitt: true, verschoben: true }),
        frage: term('Die Fläche ist ', `${h}n`, '.', `Das Rechteck ist n lang und ${h} breit.`, 'Ja, Grundseite ⋅ Höhe.'), geloest: { tafel: [eins] } },
      { text: `Dieses Dreieck hat die Grundseite 4n und die Höhe ${h}.`, bild: D() },
      { text: `Ein zweites gleiches Dreieck dreht sich dazu. Beide zusammen sind ein Parallelogramm mit der Grundseite 4n und der Höhe ${h}.`, bild: D({ zweite: true }), tafel: [zwei] },
      { text: 'Jetzt brauchst du nur eines der beiden Dreiecke.', bild: D({ zweite: true }), tafel: [zwei],
        frage: term('Ein Dreieck hat die Fläche ', `${2 * h}n`, '.', `Zwei gleiche Dreiecke sind zusammen ${4 * h}n.`, 'Genau, ein Dreieck ist die Hälfte.'), geloest: { tafel: [zwei, eines] } },
      { text: 'Das ist ein Trapez. Zwei Seiten sind parallel, die eine ist n+2 lang und die andere n.', bild: T() },
      { text: 'Auch hier kommt ein zweites gleiches dazu. Die Grundseite ist jetzt n+2 und n zusammen, also 2n+2.', bild: T({ zweite: true }), tafel: [beide] },
      { text: 'Ein Trapez ist die Hälfte davon.', bild: T({ zweite: true }), tafel: [beide, trap] },
    ],
    merke: MERKSATZ_SCHRAEG,
    plakat: {
      bilder: [{ name: 'Parallelogramm', bild: P({ schnitt: true, verschoben: true, term: `${h}n` }) }, { name: 'Dreieck', bild: D({ zweite: true, term: `Hälfte von ${4 * h}n: ${2 * h}n` }) }],
      schritte: [
        { text: 'Beim Parallelogramm passt das schräge Stück auf die andere Seite. Es wird ein Rechteck.', rechnung: `Grundseite n, Höhe ${h}: ${h}n` },
        { text: 'Zwei gleiche Dreiecke sind zusammen ein Parallelogramm. Nimm die Hälfte.', rechnung: `Hälfte von ${4 * h}n: ${2 * h}n` },
        { text: 'Beim Trapez zählst du zuerst die parallelen Seiten zusammen. Dann nimmst du die Hälfte.', rechnung: `${h}(2n+2) = ${2 * h}n+${2 * h}, Hälfte: ${h}n+${h}` },
      ],
      spaeter: [{ text: 'Die Höhe steht immer senkrecht auf der Grundseite. Die schräge Seite brauchst du für die Fläche nicht.' }],
      fehler: [
        { nein: `Beim Dreieck das Halbieren vergessen: ${4 * h}n.`, ja: `${4 * h}n ist das Parallelogramm. Ein Dreieck ist die Hälfte: ${2 * h}n.` },
        { nein: 'Mit der schrägen Seite rechnen.', ja: 'Die Höhe steht senkrecht auf der Grundseite.' },
      ],
    },
  }
}
/** Rauminhalt: eine Kiste, die mit Scheiben aus Würfeln gefüllt wird */
function kisteFuellen(b: number, h: number): Theorie {
  const s = b * h, K = (mehr: Parameters<typeof quader>[3] = {}) => quader('n', b, h, mehr), eins = `1 Scheibe: ${b} ⋅ ${h} = ${s}`, alle = `n Scheiben: ${s}n`
  return {
    bildText: 'Eine Kiste, die mit Scheiben aus Würfeln gefüllt wird',
    schritte: [
      { text: `Diese Kiste ist n lang, ${b} breit und ${h} hoch. Du füllst sie mit Würfeln.`, bild: K({ scheiben: 0 }) },
      { text: `Du beginnst mit einer Scheibe. Sie ist ${b} breit, ${h} hoch und einen Würfel dick.`, bild: K({ scheiben: 1 }),
        frage: zahl('Eine Scheibe hat ', s, ' Würfel.', 'Zähle die Würfel am rechten Ende.', 'Ja, Breite ⋅ Höhe.'), geloest: { tafel: [eins] } },
      { text: 'Dann schiebst du die nächste Scheibe hinein. Jede Scheibe hat gleich viele Würfel.', bild: K({ scheiben: 3 }), tafel: [eins, `3 Scheiben: 3 ⋅ ${s} = ${3 * s}`] },
      { text: `Die Kiste ist n lang. Es passen also n Scheiben hinein. Das sind ${s}n Würfel.`, bild: K({ hell: true, text: `${s}n` }), tafel: [eins, alle] },
      { text: 'So viele Würfel passen hinein. Das heisst Rauminhalt.', bild: K({ hell: true, text: `${s}n` }), tafel: [eins, alle, `Rauminhalt: ${s}n`] },
      { text: 'Jetzt ist die Kiste 5 lang, also n = 5.', bild: K({ n: 5, zahl: true, alle: true }), tafel: [eins, alle],
        frage: zahl('In die Kiste passen ', 5 * s, ' Würfel.', `Setze 5 für n ein. Es sind 5 Scheiben mit je ${s} Würfeln.`, 'Genau, 5 volle Scheiben.'), geloest: { tafel: [eins, alle, `n = 5: ${s} ⋅ 5 = ${5 * s}`] } },
    ],
    merke: MERKSATZ_RAUM,
    plakat: {
      bilder: [{ bild: K({ hell: true, text: `${s}n`, term: `Rauminhalt: ${s}n` }) }],
      schritte: [
        { text: 'Rechne die Würfel einer Scheibe: Breite ⋅ Höhe.', rechnung: `${b} ⋅ ${h} = ${s}` },
        { text: `Die Kiste ist n lang. Das sind n Scheiben mit je ${s} Würfeln.`, rechnung: `${s}n` },
        { text: 'Kennst du die Länge, setzt du sie ein: n = 5.', rechnung: `${s} ⋅ 5 = ${5 * s}` },
      ],
      spaeter: [{ text: 'Bei zwei Quadern rechnest du jeden einzeln und zählst zusammen.', rechnung: '6a+4a = 10a' }],
      fehler: [
        { nein: `Länge, Breite und Höhe zusammenzählen: n+${b + h}.`, ja: `Beim Rauminhalt rechnest du ⋅: ${s}n.` },
        { nein: `Die Länge zur Scheibe dazuzählen: n+${s}.`, ja: `Jede der n Scheiben hat ${s} Würfel: ${s}n.` },
      ],
    },
  }
}
/** Fläche: Zimmer mit Nische. Ausser bei leicht danach ein Rechteck, bei dem eine Ecke fehlt */
function flaecheTeile(h: number, s: number, leicht: boolean): Theorie {
  const name = (a: string, b: string): Mehr4 => ({ namen: [[0.5, 0, h / 2, a], [1, s / 2, h - s / 2, b]] }), Z = (mehr: Mehr4 = {}) => anbau('n', h, s, s, mehr)
  const e = h > 4 ? 2 : 1, X = (mehr: Mehr4 = {}) => eckeWeg('x', h, e, e, { fehlt: [[1, -e, 0], [1, 0, 0], [1, 0, e], [1, -e, e]], feld: 8 + s, ...mehr }), t = teil(h, s * s, 'n'), u = teil(h, -e * e, 'x')
  return {
    bildText: leicht ? 'Ein Zimmer mit einer Nische, in zwei Farben' : 'Ein Zimmer mit einer Nische, danach ein Rechteck, bei dem eine Ecke fehlt',
    schritte: [
      { text: `Dieses Zimmer ist n Meter lang und ${h} Meter breit. Daneben ist eine Nische, ein Quadrat mit der Seite ${s}.`, bild: Z(name('Zimmer', '')) },
      { text: 'Du suchst die ganze Fläche. Dafür rechnest du jeden Teil einzeln.', bild: Z(name('Zimmer', '')),
        frage: term('Das Zimmer ohne Nische hat ', `${h}n`, ' Quadratmeter.', 'Rechne Länge ⋅ Breite.', 'Ja, Länge ⋅ Breite.'), geloest: { bild: Z(name(`${h}n`, '')), tafel: [`Zimmer: ${h}n`] } },
      { text: 'Jetzt kommt die Nische. Sie ist gleich lang wie breit.', bild: Z(name(`${h}n`, '')), tafel: [`Zimmer: ${h}n`],
        frage: zahl('Die Nische hat ', s * s, ' Quadratmeter.', 'Rechne Seite ⋅ Seite.', 'Genau, Seite ⋅ Seite.'), geloest: { bild: Z(name(`${h}n`, String(s * s))), tafel: [`Zimmer: ${h}n`, `Nische: ${s} ⋅ ${s} = ${s * s}`] } },
      { text: `Zusammen sind es ${t} Quadratmeter. Kürzer geht es nicht, denn nur ${h}n enthält ein n.`, bild: Z(name(`${h}n`, String(s * s))), tafel: [`Zimmer: ${h}n`, `Nische: ${s} ⋅ ${s} = ${s * s}`, `zusammen: ${t}`] },
      ...(leicht ? [] : [
        { text: `Neues Beispiel: Dieses Rechteck ist x lang und ${h} breit. In einer Ecke fehlt ein Quadrat mit der Seite ${e}.`, bild: X() },
        { text: 'Du rechnest zuerst so, als wäre die Ecke noch da.', bild: X(), tafel: [`ganzes Rechteck: ${h}x`] },
        { text: `Dann ziehst du die Ecke ab. Übrig bleiben ${u}.`, bild: X(), tafel: [`ganzes Rechteck: ${h}x`, `fehlende Ecke: ${e} ⋅ ${e} = ${e * e}`, `Fläche: ${u}`] },
      ]),
    ],
    merke: leicht ? MERKSATZ_FLAECHE_LEICHT : MERKSATZ_FLAECHE,
    plakat: {
      bilder: [{ bild: Z({ ...name(`${h}n`, String(s * s)), term: `Fläche: ${t}` }) }],
      schritte: [
        { text: 'Zerschneide die Figur in Rechtecke.' },
        { text: 'Rechne bei jedem Teil Länge ⋅ Breite.', rechnung: `${h}n und ${s} ⋅ ${s} = ${s * s}` },
        { text: 'Zähle die Teile zusammen.', rechnung: t },
      ],
      ...(leicht ? {} : { spaeter: [{ text: 'Fehlt ein Stück, rechnest du das ganze Rechteck und ziehst das Stück ab.', rechnung: u }] }),
      fehler: [
        { nein: `Nur die Seite rechnen: ${teil(h, s, 'n')}.`, ja: `Die Fläche des Quadrats ist ${s} ⋅ ${s} = ${s * s}.` },
        { nein: `Alles zusammenfassen: ${h + s * s}n.`, ja: `Zahlen mit n und Zahlen ohne n bleiben getrennt: ${t}.` },
      ],
    },
  }
}
type Mehr4 = NonNullable<Parameters<typeof anbau>[4]>
function klammern(k: number, p: number, q: number): Theorie {
  const auf = [{ k, z: [p, q, 0] as [number, number, number], kl: true }], mit = klammerTerm(auf), ohne = aufgeloest(auf), P = (mehr: Partial<PackungBild> = {}) => packungBild(k, p, q, mehr)
  const G = (term: string | undefined, a = 'a', b = 'b'): PackungBild => ({ art: 'packungen', anzahl: 0, innen: [], term, geld: geldSchilder(10, a, b) })
  return {
    bildText: 'Packungen mit Stäben, danach drei Schilder mit Geld, Preis und Rabatt',
    schritte: [
      { text: `In jeder Packung liegen ${p} Stäbe der Länge a und ${q === 1 ? 'ein Stab' : `${q} Stäbe`} der Länge b. Es sind ${k} Packungen.`, bild: P() },
      { text: 'Die Packungen gehen auf. Die Stäbe liegen jetzt nach Sorten da.', bild: P({ aus: true }),
        frage: { art: 'term', vor: 'Der Term ohne Klammer heisst ', nach: '.', richtig: ohne, tipp: 'Zähle zuerst die türkisen Stäbe, dann die orangen.', danach: 'Genau, jede Sorte wird in allen Packungen gezählt.' }, geloest: { tafel: [`${mit} = ${ohne}`] } },
      { text: 'Die Zahl vor der Klammer gilt also für jeden Teil in der Klammer.', bild: P({ aus: true }), tafel: [`${mit} = ${ohne}`] },
      { text: 'Jetzt kommt ein anderes Beispiel. Du hast 10 Franken. Ein Buch kostet a Franken, und du bekommst b Franken Rabatt.', bild: G(undefined) },
      { text: 'Du zahlst a−b Franken. Das wird von deinen 10 Franken weggenommen.', bild: G('10−(a−b)') },
      { text: 'Jetzt ist a = 6 und b = 2. Du zahlst nur 4 Franken.', bild: G('10−(a−b)', '6', '2'),
        frage: zahl('Es bleiben dir ', 6, ' Franken.', 'Nimm von den 10 Franken weg, was du zahlst.', 'Ja, so viel bleibt dir.'), geloest: { tafel: ['10 − (6 − 2) = 6'] } },
      { text: 'Der Rabatt bleibt bei dir. Darum steht ohne Klammer ein + vor dem b.', bild: G('10−(a−b) = 10−a+b', '6', '2'), tafel: ['10 − (6 − 2) = 6', '10 − 6 + 2 = 6'] },
    ],
    merke: MERKSATZ_KLAMMER,
    plakat: {
      bilder: [{ bild: P({ term: `${mit} = ${ohne}` }) }],
      schritte: [
        { text: `Multipliziere jeden Teil in der Klammer mit ${k}.`, rechnung: `${mit} = ${ohne}` },
        { text: 'Steht ein Minus vor der Klammer, dreht jedes Zeichen.', rechnung: '10−(a−b) = 10−a+b' },
        { text: 'Fasse am Schluss gleiche Buchstaben zusammen.', rechnung: '5a−2a+b = 3a+b' },
      ],
      fehler: [
        { nein: `${mit} = ${k * p}a+${q === 1 ? '' : q}b schreiben.`, ja: `Die ${k} gilt auch für das b: ${ohne}.` },
        { nein: '10−(a−b) = 10−a−b schreiben.', ja: 'Das zweite Zeichen dreht auch: 10−a+b.' },
      ],
    },
  }
}

function treppen(n: number, niveau: string): Theorie {
  const B = (mehr: Partial<StufenBild> = {}): StufenBild => ({ art: 'stufen', reihen: n, platz: n, breit: true, ...mehr })
  const D = dreieck(n), R = n * (n + 1), alle = Array.from({ length: n }, (_, i) => i + 1)
  const summe = `${alle.join(' + ')} = ${D}`, ganz = `${n} ⋅ ${n + 1} = ${R}`, halb = `${R} ÷ 2 = ${D}`
  return {
    bildText: 'Eine Treppe aus Kästchen',
    schritte: [
      { text: `Das ist eine Treppe mit ${n} Reihen. Jede Reihe ist um 1 Kästchen länger als die Reihe davor.`, bild: B({ zahlen: true }) },
      { text: 'Neben jeder Reihe steht, wie viele Kästchen sie hat.', bild: B({ zahlen: true }), frage: zahl('Zusammen sind es ', D, ' Kästchen.', 'Zähle die Zahlen neben den Reihen zusammen.', `Ja, es sind ${D} Kästchen.`), geloest: { tafel: [summe] } },
      { text: 'Bei langen Treppen dauert das lange. Darum legen wir eine zweite, gleiche Treppe daneben.', bild: B({ zweite: 'neben' }), tafel: [summe] },
      { text: 'Die zweite Treppe dreht sich und passt genau an die erste. Es entsteht ein Rechteck.', bild: B({ zweite: 'daran' }), tafel: [summe] },
      { text: `Das Rechteck hat ${n} Reihen mit je ${n + 1} Kästchen.`, bild: B({ zweite: 'daran', seiten: [n, n + 1] }), tafel: [summe], frage: zahl('Es hat ', R, ' Kästchen.', 'Rechne mit den zwei Zahlen am Rand. Hier brauchst du ⋅.', 'Genau, das sind beide Treppen zusammen.'), geloest: { tafel: [summe, ganz] } },
      { text: 'Im Rechteck liegen zwei gleiche Treppen. Eine Treppe ist also die Hälfte davon.', bild: B({ zweite: 'daran', seiten: [n, n + 1] }), tafel: [summe, ganz, halb] },
    ],
    merke: 'Zwei gleiche Treppen ergeben ein Rechteck. Rechne das Rechteck aus und nimm die Hälfte.',
    plakat: {
      bilder: [{ bild: { art: 'stufen', reihen: n, platz: n, zweite: 'daran', seiten: [n, n + 1] } }],
      schritte: [
        { text: `Lege eine zweite, gleiche Treppe daran. Das Rechteck hat ${n} Reihen und ist um 1 Kästchen breiter.`, rechnung: `${n} und ${n + 1}` },
        { text: 'Rechne das Rechteck aus.', rechnung: ganz },
        { text: 'Eine Treppe ist die Hälfte davon.', rechnung: halb },
      ],
      spaeter: [
        { text: 'Kommt eine Reihe dazu, hat sie 1 Kästchen mehr als die letzte.', rechnung: `${D} + ${n + 1} = ${dreieck(n + 1)}` },
        ...(niveau === 'schwer' ? [{ text: 'Für jede Treppe mit n Reihen gilt dieser Term.', rechnung: 'n(n+1) ÷ 2' }] : []),
      ],
      fehler: [
        { nein: `Die Hälfte vergessen: Eine Treppe mit ${n} Reihen hat ${R} Kästchen.`, ja: `${R} Kästchen hat das ganze Rechteck. Teile noch durch 2.` },
        { nein: `Das Rechteck mit ${n} ⋅ ${n} ausrechnen.`, ja: `Es ist nicht gleich breit wie hoch. Rechne ${ganz}.` },
      ],
    },
  }
}

function regelnFinden(a: number): Theorie {
  const w = regelFolge('doppelt', a, 0, 5), vier = w.slice(0, 4), z = zuwaechse(w).map((x) => `+${x}`)
  const B = (zahlen: (number | '?')[], dazu: string[]): BogenBild => ({ art: 'bogen', reihen: [{ zahlen, dazu }], platz: 5 })
  const zwei = `${w[0]} ⋅ 2 = ${w[1]}`, alle = [zwei, `${w[1]} ⋅ 2 = ${w[2]}`, `${w[2]} ⋅ 2 = ${w[3]}`]
  /* Alle vier Regeln beginnen mit der gleichen Zahl */
  const vierRegeln: BogenBild = { art: 'bogen', platz: 4, reihen: REGELN.map((g) => { const f = regelFolge(g, a, g === 'gleich' ? 3 : g === 'treppe' ? 2 : a + 1, 4); return { name: REGEL_NAME[g], zahlen: f, dazu: zuwaechse(f).map((x) => `+${x}`) } }) }
  return {
    bildText: 'Eine Folge aus Zahlenkarten mit Bögen von Zahl zu Zahl',
    schritte: [
      { text: 'Welche Regel hat diese Folge? Zuerst schreiben wir auf, was von Zahl zu Zahl dazukommt.', bild: B(vier, ['', '', '']) },
      { text: `Von ${w[0]} auf ${w[1]} kommen ${w[1] - w[0]} dazu, von ${w[1]} auf ${w[2]} kommen ${w[2] - w[1]} dazu.`, bild: B(vier, [z[0], z[1], '?']), frage: zahl(`Von ${w[2]} auf ${w[3]} kommen `, w[3] - w[2], ' dazu.', `Wie gross ist der Unterschied zwischen ${w[2]} und ${w[3]}?`, 'Genau. Jetzt sind alle Bögen beschriftet.'), geloest: { bild: B(vier, z.slice(0, 3)) } },
      { text: 'Es kommt nicht immer gleich viel dazu. Der Zuwachs wird auch nicht jedes Mal um 1 grösser.', bild: B(vier, z.slice(0, 3)) },
      { text: 'Dann vergleichen wir die Zahlen selbst. Jede Zahl ist doppelt so gross wie die davor.', bild: B(vier, ['⋅ 2', '⋅ 2', '⋅ 2']), tafel: alle },
      { text: 'Die Regel stimmt für alle Zahlen. Jetzt können wir die Folge weiterschreiben.', bild: B([...vier, '?'], ['⋅ 2', '⋅ 2', '⋅ 2', '⋅ 2']), tafel: alle, frage: zahl('Die nächste Zahl ist ', w[4], '.', `Verdopple die letzte Zahl, also die ${w[3]}.`, 'Ja, auch hier wird verdoppelt.'), geloest: { bild: B(w, ['⋅ 2', '⋅ 2', '⋅ 2', '⋅ 2']) } },
      { text: 'Diese vier Regeln kommen oft vor. Alle vier Folgen beginnen gleich und wachsen doch verschieden.', bild: vierRegeln },
    ],
    merke: 'Schreibe zuerst auf, was von Zahl zu Zahl dazukommt. Prüfe die Regel an allen Zahlen.',
    plakat: {
      bilder: [{ bild: vierRegeln }],
      schritte: [
        { text: 'Schreibe auf, was von Zahl zu Zahl dazukommt.', rechnung: z.slice(0, 3).join(', ') },
        { text: 'Ist es immer gleich viel oder immer um 1 mehr? Sonst vergleiche die Zahlen selbst.', rechnung: zwei },
        { text: 'Prüfe deine Regel an allen Zahlen.', rechnung: alle[1] },
      ],
      spaeter: [{ text: 'Fehlt eine Zahl, muss die Regel davor und danach stimmen.' }],
      fehler: [
        { nein: `${a}, ${2 * a}, ${3 * a + 1}: Hier wird verdoppelt.`, ja: `Das stimmt nur für die ersten zwei Zahlen. Es kommen ${a} und ${a + 1} dazu.` },
        { nein: `${a}, ${2 * a}: Die nächste Zahl ist sicher ${3 * a}.`, ja: `Zwei Zahlen reichen nicht. Es könnte auch ${3 * a + 1} oder ${4 * a} sein.` },
      ],
    },
  }
}

function wuerfel(k: number, niveau: string): Theorie {
  const W = (...figuren: WuerfelFigur[]): WuerfelBild => ({ art: 'wuerfel', figuren })
  const q = k * k, ganz = k * q, eine = `${k} ⋅ ${k} = ${q}`, alle = `${k} ⋅ ${q} = ${ganz}`
  return {
    bildText: 'Würfel aus Kleinwürfeln',
    schritte: [
      { text: `Diese Würfel bestehen aus Kleinwürfeln. Die Zahl sagt, wie viele Kleinwürfel an einer Kante liegen.`, bild: W(...[k - 2, k - 1, k].map((x) => ({ k: x, seite: x }))) },
      { text: `Wir nehmen den grössten. Er hat Kante ${k}.`, bild: W({ k, seite: k }) },
      { text: 'Jetzt ziehen wir seine Schichten auseinander. Jede Schicht ist ein Quadrat.', bild: W({ k, auf: true, seite: k }), frage: zahl('In einer Schicht liegen ', q, ' Kleinwürfel.', `Eine Schicht hat ${k} Reihen. In jeder Reihe liegen ${k} Kleinwürfel.`, 'Genau. Jede Schicht hat gleich viele.'), geloest: { tafel: [eine] } },
      { text: `Es sind ${k} Schichten, denn der Würfel ist gleich hoch wie breit.`, bild: W({ k, auf: true, seite: k }), tafel: [eine], frage: zahl('Der ganze Würfel hat ', ganz, ' Kleinwürfel.', `Rechne ${k} Schichten mit je ${q} Kleinwürfeln.`, 'Ja, das sind alle Kleinwürfel zusammen.'), geloest: { bild: W({ k, seite: k }), tafel: [eine, alle] } },
      { text: `Du rechnest dreimal mit der gleichen Zahl. Kurz schreibst du ${k}³.`, bild: W({ k, seite: k }), tafel: [eine, alle, `${k}³ = ${ganz}`] },
      { text: 'Das geht bei jeder Kante n. Eine Schicht hat n² Kleinwürfel, der ganze Würfel hat n³.', bild: W({ k, schichten: 1, name: 'n²' }, { k, name: 'n³' }) },
    ],
    merke: 'n² ist eine Schicht, n³ ist der ganze Würfel.',
    plakat: {
      bilder: [{ bild: W({ k, schichten: 1, name: 'n²', seite: k }, { k, name: 'n³', seite: k }) }],
      schritte: [
        { text: 'Rechne eine Schicht aus. Sie ist ein Quadrat.', rechnung: eine },
        { text: 'Rechne alle Schichten zusammen. Es sind so viele, wie die Kante lang ist.', rechnung: alle },
        { text: 'Kurz schreibst du es mit der Hochzahl 3.', rechnung: `${k}³ = ${ganz}` },
      ],
      spaeter: [
        { text: 'Liegen neben dem Würfel noch 2 Kleinwürfel, zählst du sie dazu.', rechnung: 'n³+2' },
        ...(niveau === 'schwer' ? [{ text: 'Liegt neben dem Würfel eine ganze Reihe, kommt n dazu.', rechnung: 'n³+n' }] : []),
      ],
      fehler: [
        { nein: `Nur eine Schicht rechnen: ${k}³ = ${q}.`, ja: `Es sind ${k} Schichten. Rechne ${alle}.` },
        { nein: `${k}³ als ${k} ⋅ 3 rechnen.`, ja: `Die Hochzahl sagt, wie oft die ${k} dasteht: ${k} ⋅ ${k} ⋅ ${k}.` },
      ],
    },
  }
}

/* ---------- Welche Theorie gehört zu welchem Schritt? ---------- */
interface Plan { titel: string | ((erste: Station) => string); /** So viele Stationen nach der Theorie gehören zum Erarbeiten, der Rest ist Üben */ erarbeiten: number; bauen: (erste: Station, niveau: string) => Theorie }
const PLAN: Record<string, Record<string, Plan>> = {
  'm6-1-figurenfolgen-terme': {
    'schritt-1': { titel: 'Was ist eine Reihe?', erarbeiten: 1, bauen: (s) => reiheAusHoelzchen(s.beobachten!.form) },
    'schritt-1b': { titel: 'Startstück und Zuwachs', erarbeiten: 2, bauen: (s) => startUndZuwachs(s.zuwachs!.s, s.zuwachs!.k) },
    'schritt-2': { titel: 'Was ist eine Regel?', erarbeiten: 2, bauen: (s) => regelFinden(reiheVon(s, 4)) },
    'schritt-3': { titel: 'Was ist ein Term?', erarbeiten: 3, bauen: (s, n) => vomBildZumTerm(reiheVon(s, 3), n === 'leicht' ? 10 : 20) },
    'schritt-4': { titel: 'Was heisst einsetzen?', erarbeiten: 2, bauen: (s) => einsetzen(reiheVon(s, 3)) },
  },
  'm6-2-wachsende-muster': {
    'schritt-1': { titel: 'Quadrate aus Plättchen', erarbeiten: 2, bauen: () => quadrateWachsen },
    'schritt-2': { titel: 'Was bedeutet n²?', erarbeiten: 3, bauen: () => quadratTerm },
    'schritt-3': { titel: 'Linear oder quadratisch?', erarbeiten: 2, bauen: (s) => { const b = s.regel!.bild; if (b.art !== 'zahlen') throw new Error('Reihen fehlen'); return linearQuadratisch(b.reihen[0].zahlen[0]!) } },
    'schritt-4': { titel: 'Quadrat und Zusatzreihen', erarbeiten: 2, bauen: (s) => { const b = s.regel!.bild; if (b.art !== 'quadrat') throw new Error('Quadrate fehlen'); return mitZusatz(b.zusatz ?? 1) } },
  },
  'm6-5-terme-alltag': {
    'schritt-1': { titel: 'Was kosten mehrere Stück?', erarbeiten: 2, bauen: (s) => preisProStueck(s.kasse!.ware) },
    'schritt-2': { titel: 'Was ist ein Grundpreis?', erarbeiten: 3, bauen: (s) => grundpreis(s.kasse!.ware, s.kasse!.lieferung!) },
    'schritt-3': { titel: 'Vorwärts und rückwärts rechnen', erarbeiten: 2, bauen: (s) => vorUndZurueck(s.kunden!.ware, s.kunden!.grund) },
    'schritt-4': { titel: 'Zwei Angebote vergleichen', erarbeiten: 1, bauen: (s) => { const z = s.zweiStaende!; const [a, b] = z.staende; return zweiAngebote(z.ware.viele, z.ware.eins, [a, b], (b.grund - a.grund) / (a.preis - b.preis)) } },
  },
  'm6-3-summen-klammern': {
    'schritt-1': { titel: 'Warum steht hier ein n?', erarbeiten: 2, bauen: (s) => laengeAlsTerm(s.latte!.stuecke[0]) },
    'schritt-2': { titel: 'Wann sind zwei Terme gleich?', erarbeiten: 2, bauen: (s) => gleicheTerme(Math.min(4, s.zweiLatten!.aufgaben[0].oben.find((x) => x > 0) ?? 2)) },
    'schritt-3': { titel: 'Was darfst du zusammenzählen?', erarbeiten: 2, bauen: (s) => { const z = s.sortieren!.aufgaben[0].teile.map(Number).filter((x) => x > 0); const c = Math.min(4, Math.max(2, z[0] ?? 3)); return zusammenfassen(c, c === 4 ? 3 : c + 1) } },
    'schritt-4': { titel: 'Was bedeutet die Klammer?', erarbeiten: 2, bauen: (s, n) => { const a = s.auspacken!.aufgaben[0]; return klammer(a.anzahl, a.inhalt.kurz === 2 ? 5 : 2, n) } },
  },
  'm6-6-rechtecke-zahlentricks': {
    'schritt-1': { titel: 'Wie gross ist ein Beet?', erarbeiten: 2, bauen: (s) => { const b = s.beet!.aufgaben[0].soll; return flaecheAlsTerm(b.breit, b.kurz) } },
    'schritt-2': { titel: 'Ein Beet, zwei Terme', erarbeiten: 2, bauen: (s) => { const b = s.zerlegen!.aufgaben[0].bild!; return b.art === 'beet' ? rechteckTeilen(b.beet.breit, b.beet.kurz) : rechteckTeilen(3, 2) } },
    'schritt-3': { titel: 'Wie funktioniert ein Zahlentrick?', erarbeiten: 2, bauen: (s) => { const x = s.trick!.schritte[0]; return zahlentrick(x.art === 'plus' ? x.z : 3) } },
    'schritt-4': { titel: 'Wie beweist man etwas?', erarbeiten: 2, bauen: (s) => immerWahr(s.beweis!.start ?? 4) },
  },
  'm6-8-besondere-folgen': {
    'schritt-1': { titel: 'Wie entsteht die nächste Zahl?', erarbeiten: 2, bauen: (s, n) => { const b = s.folge!.aufgaben[0].bild; if (b.art !== 'tuerme') throw new Error('Türme fehlen'); return fibonacci(b.hoehen[0], b.hoehen[1], n) } },
    'schritt-2': { titel: 'Wie viele Kästchen hat die Treppe?', erarbeiten: 2, bauen: (s, n) => { const b = s.folge!.aufgaben[0].bild; if (b.art !== 'stufen') throw new Error('Treppe fehlt'); return treppen(b.reihen, n) } },
    'schritt-3': { titel: 'Wie finde ich die Regel?', erarbeiten: 2, bauen: (s) => { const b = s.folge!.aufgaben[0].bild; if (b.art !== 'bogen') throw new Error('Folge fehlt'); return regelnFinden(b.reihen[0].zahlen[0] as number) } },
    'schritt-4': { titel: 'Wie viele Kleinwürfel hat der Würfel?', erarbeiten: 2, bauen: (s, n) => { const b = s.folge!.aufgaben[0].bild; if (b.art !== 'wuerfel') throw new Error('Würfel fehlt'); return wuerfel(b.figuren[0].k, n) } },
  },
  'm6-9-mehrere-buchstaben': {
    'schritt-1': { titel: 'Was rechne ich zuerst?', erarbeiten: 2, bauen: (s, n) => { const [a, b, c] = s.term!.aufgaben[0].bild.art === 'murmeln' ? s.term!.aufgaben[0].bild.term!.match(/\d+/g)!.map(Number) : [2, 2, 1]; return reihenfolge(a, b, c, n) } },
    'schritt-2': { titel: 'Warum braucht es zwei Buchstaben?', erarbeiten: 2, bauen: (s, n) => { const k = s.term!.aufgaben[0]; return zweiBuchstaben(...(k.art === 'legen' ? k.ziel : [2, 3] as [number, number]), n) } },
    'schritt-3': { titel: 'Was darf ich zusammenzählen?', erarbeiten: 2, bauen: (s, n) => { const b = s.term!.aufgaben[0].bild; return gleicheFassen(b.art === 'staebe' ? b.staebe : ['a', 'b', 'a', 'b'], n) } },
    'schritt-4': { titel: 'Was macht das Minus vor der Klammer?', erarbeiten: 2, bauen: (s) => { const b = s.term!.aufgaben[0].bild; return b.art === 'packungen' ? klammern(b.anzahl, b.innen.filter((x) => x === 'a').length, b.innen.filter((x) => x === 'b').length) : klammern(2, 2, 1) } },
  },
  'm6-11-klammern-formeln': {
    'schritt-1': { titel: 'Welche Zahl steckt in beiden Teilen?', erarbeiten: 2, bauen: (s) => gemeinsameBreite(s.klammer!.faktor!) },
    'schritt-2': { titel: 'Aus welchen Feldern besteht das Rechteck?', erarbeiten: 2, bauen: (s) => vierFelderGarten(s.felder!.garten!) },
    'schritt-4': { titel: 'Wie rechnest du 19\u00a0⋅\u00a021 im Kopf?', erarbeiten: 2, bauen: (s) => streifenUmlegen(s.felder!.garten!.p) },
    'schritt-3': { titel: 'Aus welchen Teilen besteht das Quadrat?', erarbeiten: 2, bauen: (s) => klammerImQuadrat(s.felder!.garten!.p) },
  },
  'm6-13-brueche': {
    'schritt-1': { titel: 'Wie lang sind die gefärbten Stücke?', erarbeiten: 2, bauen: (s) => bandStuecke(s.bruch!.band!) },
    'schritt-2': { titel: 'Warum darf man kürzen?', erarbeiten: 2, bauen: (s) => bandKleben(s.bruch!.kuerzen!) },
    'schritt-3': { titel: 'Wie viel ist das zusammen?', erarbeiten: 2, bauen: (s) => baenderZusammen(s.bruch!.zusammen!) },
    'schritt-4': { titel: 'Was passiert, wenn mehr Kinder teilen?', erarbeiten: 2, bauen: (s) => frankenTeilen(s.bruch!.franken!) },
  },
  'm6-14-formeln-umstellen': {
    'schritt-1': { titel: 'Wie viel kostet die Fahrt?', erarbeiten: 2, bauen: (s) => taxiPreis(s.umstellen!.taxi!) },
    'schritt-2': { titel: 'Wie steht der Buchstabe allein?', erarbeiten: 2, bauen: (s) => korbWaage(s.umstellen!.korb!) },
    'schritt-3': { titel: 'Wie lang ist ein einziges Stück?', erarbeiten: 2, bauen: (s) => veloTour(s.umstellen!.velo!) },
    'schritt-4': { titel: 'Wie kommst du zurück?', erarbeiten: 2, bauen: (s) => hinUndZurueck(s.umstellen!.kette!) },
  },
  'd15-1-einfach-zusammengesetzt': {
    'schritt-1': { titel: 'Welches Wort richtet sich nach der Person?', erarbeiten: 2, bauen: (s) => theoriePersonalform(s.satz!) },
    'schritt-2': { titel: 'Wie viele Teilsätze hat ein Satz?', erarbeiten: 2, bauen: (s) => theorieEinfach(s.satz!) },
    'schritt-3': { titel: 'Kann jeder Teilsatz allein stehen?', erarbeiten: 2, bauen: (s) => theorieHauptNeben(s.satz!) },
    'schritt-4': { titel: 'Was ist bei «denn» anders als bei «weil»?', erarbeiten: 2, bauen: (s) => theorieBauplan(s.satz!) },
  },
  'm6-16-begruenden': {
    'schritt-1': { titel: 'Was haben alle ungeraden Zahlen gemeinsam?', erarbeiten: 2, bauen: (s) => paareLegen(s.raum!.paar!) },
    'schritt-2': { titel: 'Was ergeben zwei ungerade Zahlen?', erarbeiten: 2, bauen: (s) => zweiUngeradeZahlen(s.raum!.summe!) },
    'schritt-3': { titel: 'Was passiert, wenn die Ziffern tauschen?', erarbeiten: 2, bauen: (s) => ziffernTauschen(s.raum!.ziffern!) },
    'schritt-4': { titel: 'Um wie viel ist die nächste Quadratzahl grösser?', erarbeiten: 2, bauen: (s) => randUmQuadrat(s.raum!.rand!) },
  },
  'm6-15-flaechen-koerper': {
    'schritt-1': { titel: 'Wie gross ist der Garten?', erarbeiten: 2, bauen: (s) => gartenTeich(s.raum!.garten!) },
    'schritt-2': { titel: 'Wie viele Quadrate füllen einen Kreis?', erarbeiten: 2, bauen: (s) => kreisFuellen(s.raum!.kreis!) },
    'schritt-3': { titel: 'Wie viel hat in einem Körper Platz?', erarbeiten: 2, bauen: (s) => schichten(s.raum!.turm!) },
    'schritt-4': { titel: 'Doppelt so lang, doppelt so gross?', erarbeiten: 2, bauen: (s) => vergroessern(s.raum!.doppelt!) },
  },
  'm6-12-potenzen': {
    'schritt-1': { titel: 'Wie schnell verbreitet sich eine Nachricht?', erarbeiten: 2, bauen: (s) => nachrichtWeiter(s.potenz!.nachricht!.wer, s.potenz!.nachricht!.b) },
    'schritt-2': { titel: 'Wie lang ist die ganze Kette?', erarbeiten: 2, bauen: (s) => { const k = s.potenz!.ketten!; return kettenZusammen(k.b, k.p, k.q, k.einzel) } },
    'schritt-3': { titel: (s) => { const k = s.potenz!.pack!; return `Was bedeutet ${packTerm(k.b, { teil: { e: k.p }, n: k.n })}?` }, erarbeiten: 2, bauen: (s) => { const k = s.potenz!.pack!; return gleichePaeckchen(k.b, k.p, k.n) } },
    'schritt-4': { titel: 'Was bleibt übrig?', erarbeiten: 2, bauen: (s) => { const k = s.potenz!.teilen!; return paareWegnehmen(k.b, k.p, k.q) } },
  },
  'm6-10-flaechen-volumen': {
    'schritt-1': { titel: 'Was gehört zum Rand?', erarbeiten: 2, bauen: (s) => { const b = s.figur!.aufgaben[0].bild; return umfangGarten(b.art === 'figur' ? Math.max(...b.ecken.map((e) => e[2])) : 2) } },
    'schritt-2': { titel: 'Zusammenzählen oder abziehen?', erarbeiten: 2, bauen: (s) => { const t = s.figur!.theorie!; return flaecheTeile(t.h, t.s, t.leicht) } },
    'schritt-3': { titel: 'Wie viele Würfel passen hinein?', erarbeiten: 2, bauen: (s) => { const k = s.figur!.raum!; return kisteFuellen(k.b, k.h) } },
    'schritt-4': { titel: 'Wohin mit dem schrägen Stück?', erarbeiten: 2, bauen: (s) => schraegeStuecke(s.figur!.schraeg!.h) },
  },
  'm6-7-folgen-darstellen': {
    'schritt-1': { titel: 'Was zeigt eine Tabelle?', erarbeiten: 2, bauen: (s, n) => { const r = s.tabelle!.aufgaben[0].reihe; return wasZeigtTabelle(r.s, r.k, n) } },
    'schritt-2': { titel: 'Wie komme ich zu weit entfernten Figuren?', erarbeiten: 2, bauen: (s, n) => { const a = s.sprung!.aufgaben[0]; if (a.art !== 'springen') throw new Error('Reihe fehlt'); return weiteFigur(a.reihe.s, a.reihe.k, n) } },
    'schritt-3': { titel: 'Welche Figur hat so viele Plättchen?', erarbeiten: 2, bauen: (s, n) => { const a = s.sprung!.aufgaben[0]; if (a.art !== 'schritte') throw new Error('Reihe fehlt'); return hinUndHer(a.reihe.s, a.reihe.k, n) } },
    'schritt-4': { titel: 'Wie liest man einen Graphen?', erarbeiten: 2, bauen: (s, n) => { const a = s.sprung!.aufgaben[0]; if (a.art !== 'punkte') throw new Error('Reihe fehlt'); return graphLesen(a.reihe.s, a.reihe.k, n) } },
  },
}

/** Setzt die Theorie an den Anfang jedes Schritts und schreibt an, was Erarbeiten und was Üben ist */
export function mitTheorie(lektionId: string, niveau: string, schritte: Schritt[]): Schritt[] {
  const plan = PLAN[lektionId]
  if (!plan) return schritte
  return schritte.map((s) => {
    const p = plan[s.id]
    if (!p) return s
    const theorie: Station = { id: `th-${s.id}`, titel: typeof p.titel === 'string' ? p.titel : p.titel(s.stationen[0]), lernziel: s.lernziel, phase: 'theorie', theorie: { ...p.bauen(s.stationen[0], niveau), titel: s.titel } }
    return { ...s, stationen: [theorie, ...s.stationen.map((st, i): Station => ({ ...st, phase: i < p.erarbeiten ? 'erarbeiten' : 'ueben' }))] }
  })
}
/** Stationen, die mit derselben Reihe, Ware oder denselben Preisen weiterarbeiten wie ihre Leitstation: Sie bekommen dieselbe Zufallszahl */
const GLEICH_WIE: Record<string, Record<string, string>> = {
  'm6-6-rechtecke-zahlentricks': { t2: 't1' },
  'm6-1-figurenfolgen-terme': { b2: 'b1', b4: 'b3', c3: 'c1', d2: 'd1', d3: 'd1', e2: 'e1' },
  'm6-2-wachsende-muster': { w2: 'w1', z2: 'z1' },
  'm6-5-terme-alltag': { p2: 'p1', g2: 'g1', g3: 'g1', r2: 'r1' },
}
export const leitStation = (lektionId: string, id: string): string | undefined => GLEICH_WIE[lektionId]?.[id]
