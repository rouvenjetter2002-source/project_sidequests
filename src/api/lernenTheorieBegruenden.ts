/* Theorie zur Lektion «Begründen mit Termen» (3. Sek): Paare, zwei ungerade Zahlen, Ziffern tauschen und der Rand um ein Quadrat.
   Jede Theorie nimmt die Zahlen und Buchstaben der ersten Station im Schritt. */
import type { Theorie, TheorieFrage } from './lernenTheorie'
import { MERKSATZ_ZAHL5, type PaarDaten } from './lernenSek3L5'
import { paarBild, randBild, randRaster, stangenBild, vielePaare, zweiTerme, zweiZahlen } from './lernenSek3L5Bilder'
import { MERKSATZ_QUADRAT5, type RandDaten } from './lernenSek3L5Quadrat'
import { MERKSATZ_SUMME5, type SummenDaten } from './lernenSek3L5Summe'
import { MERKSATZ_ZIFFERN5, tauschBild, zahlZeilen, type ZiffernDaten } from './lernenSek3L5Ziffern'

const zahl = (vor: string, richtig: number, nach: string, tipp: string, danach: string): TheorieFrage => ({ vor, nach, art: 'zahl', richtig: String(richtig), tipp, danach })
const formel = (vor: string, richtig: string, nach: string, tipp: string, danach: string): TheorieFrage => ({ vor, nach, art: 'term', formel: true, richtig, tipp, danach })
/** Buchstabe im Merksatz wie beim Kind */
const mit = (satz: string, von: string, zu: string) => satz.replace(new RegExp(`(?<![a-zäöüA-Z])${von}(?![a-zäöü])`, 'g'), zu)

/** Gerade Zahlen sind lauter Paare, bei ungeraden bleibt ein Plättchen übrig */
export function paareLegen({ L, g }: PaarDaten): Theorie {
  return {
    bildText: 'Plättchen, die in Paaren liegen',
    schritte: [
      { text: `Hier liegen ${2 * g} Plättchen. Du kannst sie alle in Paare legen. Darum ist ${2 * g} eine gerade Zahl.`, bild: paarBild(g, 0, { text: '', platz: g + 1 }), frage: zahl('Es sind ', g, ' Paare.', 'Zähle immer zwei Plättchen zusammen, die übereinander liegen.', `Ja, 2 ⋅ ${g} = ${2 * g}.`), geloest: { bild: paarBild(g, 0, { platz: g + 1 }) } },
      { text: `Jetzt kommt ein Plättchen dazu. Es findet keinen Partner. Darum ist ${2 * g + 1} ungerade.`, bild: paarBild(g, 1, { platz: g + 1, titel: `${2 * g + 1} = 2 ⋅ ${g} + 1` }) },
      { text: `Das geht mit jeder geraden Zahl. Für die Anzahl Paare schreibst du ${L}. Die drei kleinen Punkte bedeuten: Es können beliebig viele Paare sein.`, bild: vielePaare(L), frage: formel('Das sind ', `2${L}`, ' Plättchen.', `Jedes der ${L} Paare hat zwei Plättchen. Die Zahl steht vor dem Buchstaben.`, `Genau, die Zahl steht direkt vor dem Buchstaben.`), geloest: { bild: vielePaare(L, 0, { titel: `gerade: 2${L}` }) } },
      { text: `Bei einer ungeraden Zahl bleibt immer ein Plättchen übrig. Du schreibst es am Schluss dazu.`, bild: vielePaare(L, 1), frage: formel('Eine ungerade Zahl heisst ', `2${L}+1`, '.', `Die Paare sind 2${L}. Wie viele Plättchen kommen noch dazu?`, 'Genau, die Paare und eines dazu.'), geloest: { bild: vielePaare(L, 1, { titel: `ungerade: 2${L}+1` }) } },
      { text: `Der Term gilt für alle ungeraden Zahlen auf einmal. Darum kannst du mit ihm zeigen, was immer stimmt. Beispiele zeigen das nicht.`, bild: vielePaare(L, 1, { titel: `ungerade: 2${L}+1` }), tafel: [`${L} = 3: 2 ⋅ 3 + 1 = 7`, `${L} = 4: 2 ⋅ 4 + 1 = 9`] },
    ],
    merke: mit(MERKSATZ_ZAHL5.replace(/2n/g, `2${L}`), 'n', L),
    plakat: {
      bilder: [{ bild: vielePaare(L, 0, { titel: `gerade: 2${L}` }) }, { bild: vielePaare(L, 1, { titel: `ungerade: 2${L}+1` }) }],
      schritte: [
        { text: 'Überlege, wie die Zahl gebaut ist: lauter Paare?', rechnung: `${2 * g} = 2 ⋅ ${g}` },
        { text: 'Eine gerade Zahl schreibst du so:', rechnung: `2${L}` },
        { text: 'Bei einer ungeraden bleibt eines übrig:', rechnung: `2${L}+1` },
        { text: 'Zur nächsten geraden oder ungeraden Zahl sind es immer 2.', rechnung: `2${L}+1, 2${L}+3, 2${L}+5` },
      ],
      fehler: [
        { nein: `Für eine ungerade Zahl ${L}+1 schreiben.`, ja: `Bei ${L} = 3 gibt das 4. Richtig ist 2${L}+1.` },
        { nein: `Für die nächste gerade Zahl 3${L} schreiben.`, ja: `Es kommt immer 2 dazu: 2${L}+2.` },
      ],
    },
  }
}

/** Zwei ungerade Zahlen: Die beiden einzelnen Plättchen bilden ein Paar */
export function zweiUngeradeZahlen({ L, M, p, q }: SummenDaten): Theorie {
  const a = 2 * p + 1, b = 2 * q + 1, k = `(2${L}+1) + (2${M}+1)`
  return {
    bildText: 'Zwei ungerade Zahlen aus Plättchen',
    schritte: [
      { text: `${a} und ${b} sind ungerade. Bei beiden Zahlen bleibt ein Plättchen übrig.`, bild: zweiZahlen(p, q, 1, 1, false) },
      { text: 'Schiebe die beiden Zahlen zusammen. Schau, was mit den beiden einzelnen Plättchen passiert.', bild: zweiZahlen(p, q, 1, 1, true), frage: zahl('Übrig bleiben ', 0, ' Plättchen.', 'Die beiden orangen Plättchen liegen jetzt übereinander. Bilden sie ein Paar?', 'Ja, die beiden einzelnen bilden zusammen ein Paar.'), geloest: { bild: zweiZahlen(p, q, 1, 1, true, { titel: `${a} + ${b} = ${a + b}` }) } },
      { text: `Stimmt das immer? Mit Beispielen wirst du nie fertig. Darum schreibst du beide Zahlen als Term. Die Buchstaben sind verschieden, weil die Zahlen verschieden sein können.`, bild: zweiTerme(L, M, 1, 1, false, { titel: k }) },
      { text: 'Zähle jetzt zusammen. Die Klammern kannst du weglassen.', bild: zweiTerme(L, M, 1, 1, true, { titel: k }), frage: formel('Die Summe ist ', `2${L}+2${M}+2`, '.', `2${L} und 2${M} bleiben stehen. Zähle nur 1 und 1 zusammen.`, 'Genau. Die Teile mit verschiedenen Buchstaben bleiben stehen.'), geloest: { bild: zweiTerme(L, M, 1, 1, true, { titel: `2${L}+2${M}+2` }) } },
      { text: `Überall steckt eine 2 drin. Du kannst sie vor die Klammer schreiben. So siehst du: Es sind lauter Paare. Die Summe ist immer gerade.`, bild: zweiTerme(L, M, 1, 1, true, { titel: `2${L}+2${M}+2 = 2(${L}+${M}+1)` }) },
    ],
    merke: MERKSATZ_SUMME5,
    plakat: {
      bilder: [{ bild: zweiTerme(L, M, 1, 1, true, { titel: `2${L}+2${M}+2 = 2(${L}+${M}+1)` }) }],
      schritte: [
        { text: 'Schreibe beide Zahlen als Term, mit zwei Buchstaben.', rechnung: `2${L}+1 und 2${M}+1` },
        { text: 'Zähle zusammen.', rechnung: `2${L}+2${M}+2` },
        { text: 'Schreibe die 2 vor die Klammer.', rechnung: `2(${L}+${M}+1)` },
        { text: 'Es sind lauter Paare. Die Summe ist immer gerade.' },
      ],
      fehler: [
        { nein: `«${a} + ${b} = ${a + b}, also stimmt es immer.»`, ja: 'Ein Beispiel ist kein Beweis. Der Term gilt für alle Zahlen.' },
        { nein: `Für beide Zahlen 2${L}+1 schreiben.`, ja: `Dann wären sie gleich gross. Nimm für die zweite 2${M}+1.` },
      ],
    },
  }
}

/** Zehner und Einer, danach die getauschte Zahl */
export function ziffernTauschen({ a, b }: ZiffernDaten): Theorie {
  const Z = 10 * a + b, T = 10 * b + a, S = Z + T
  return {
    bildText: 'Eine Zahl und die Zahl mit getauschten Ziffern',
    schritte: [
      { text: `Die Zahl ${Z} hat ${a} Zehner und ${b} Einer. Jeder lange Stab ist 10 wert.`, bild: stangenBild(a, b), tafel: [`${Z} = 10 ⋅ ${a} + ${b}`] },
      { text: 'Tausche die beiden Ziffern. Aus den Einern werden Zehner, aus den Zehnern werden Einer.', bild: zahlZeilen(a, b), frage: zahl(`${Z} + ${T} = `, S, '', 'Zähle zuerst die Zehner zusammen, dann die Einer.', `Ja, und ${S} ist 11 ⋅ ${a + b}. Ist das Zufall?`), geloest: { bild: zahlZeilen(a, b, `${Z} + ${T} = ${S}`) } },
      { text: 'Prüfe es für alle Ziffern auf einmal. Die erste Ziffer heisst a, die zweite b. a zählt Zehner.', bild: tauschBild('a', 'b', { leer: true }), frage: formel('Die Zahl heisst ', '10a+b', '.', 'Ein Zehner ist 10 wert. Wie viel sind a Zehner wert? Zähle b dazu.', 'Genau. Und die getauschte Zahl heisst 10b+a.'), geloest: { bild: tauschBild('a', 'b') } },
      { text: 'Zähle jetzt gleiche Farben zusammen. Bei a sind es 10a und a, zusammen 11a. Bei b ist es genauso.', bild: tauschBild('a', 'b', { titel: '11a+11b' }), tafel: ['10a + a = 11a', '10b + b = 11b'] },
      { text: 'Die 11 kannst du vor die Klammer schreiben. Darum ist die Summe bei allen Ziffern durch 11 teilbar.', bild: tauschBild('a', 'b', { titel: '11a+11b = 11(a+b)' }) },
    ],
    merke: MERKSATZ_ZIFFERN5,
    plakat: {
      bilder: [{ bild: tauschBild('a', 'b', { titel: 'Summe: 11(a+b)' }) }],
      schritte: [
        { text: 'Schreibe die Zahl mit Zehnern und Einern.', rechnung: '10a+b' },
        { text: 'Tausche die Ziffern.', rechnung: '10b+a' },
        { text: 'Zähle zusammen. Gleiche Buchstaben gehören zusammen.', rechnung: '11a+11b = 11(a+b)' },
      ],
      spaeter: [{ text: 'Ziehst du ab, ist der Unterschied durch 9 teilbar.', rechnung: '9a−9b = 9(a−b)' }],
      fehler: [
        { nein: `Für ${Z} schreiben: a+b.`, ja: `a+b ist nur ${a + b}. a zählt Zehner, also 10a+b.` },
        { nein: 'Für die Zahl ab schreiben.', ja: `ab bedeutet a ⋅ b, hier also ${a * b}.` },
      ],
    },
  }
}

/** Ein Quadrat wird um eine Reihe grösser */
export function randUmQuadrat({ L, k }: RandDaten): Theorie {
  const q = `${L}²`, voll: [string, string, string, string] = [q, L, L, '1']
  return {
    bildText: 'Ein Quadrat aus Feldern mit einem neuen Rand',
    schritte: [
      { text: `Dieses Quadrat hat die Seite ${k}, also ${k * k} Felder.`, bild: randRaster(k, 0, k + 1) },
      { text: `Jetzt wird die Seite um 1 länger. Es kommt ein Rand dazu.`, bild: randRaster(k, 1, k + 1), frage: zahl('Der Rand hat ', 2 * k + 1, ' Felder.', 'Zähle nur die orangen Felder: zwei Streifen und die Ecke.', `Ja, ${k} + ${k} + 1 = ${2 * k + 1}.`), geloest: { bild: randRaster(k, 1, k + 1, { titel: `${(k + 1) ** 2} − ${k * k} = ${2 * k + 1}` }) } },
      { text: `Stimmt das bei jeder Seite? Die Seite heisst jetzt ${L}. Das alte Quadrat hat ${q} Felder. Jeder Streifen ist ${L} lang und 1 breit.`, bild: randBild(L, 1, [q, L, L]) },
      { text: 'In der Ecke liegt noch ein einzelnes Feld.', bild: randBild(L, 1, voll), frage: formel('Der ganze Rand hat ', `2${L}+1`, ' Felder.', 'Zähle die beiden Streifen zusammen. Was kommt noch dazu?', 'Genau, zwei Streifen und eine Ecke.'), geloest: { bild: randBild(L, 1, voll, { titel: `(${L}+1)² − ${q} = 2${L}+1` }) } },
      { text: `So rechnest du auch im Kopf. Von 20² zu 21² kommen zwei Streifen mit 20 und eine Ecke dazu.`, bild: randBild('20', 1, ['400', '20', '20', '1'], { titel: '21² = 400 + 41 = 441' }) },
    ],
    merke: mit(MERKSATZ_QUADRAT5.replace(/2n/g, `2${L}`), 'n', L),
    plakat: {
      bilder: [{ bild: randBild(L, 1, voll, { titel: `(${L}+1)² − ${q} = 2${L}+1` }) }],
      schritte: [
        { text: 'Zeichne das alte Quadrat.', rechnung: q },
        { text: 'Mach die Seite um 1 länger. Es kommen zwei Streifen und eine Ecke dazu.', rechnung: `2${L} und 1` },
        { text: 'Der Unterschied ist der Rand.', rechnung: `2${L}+1` },
        { text: 'So rechnest du im Kopf.', rechnung: '21² = 400 + 40 + 1 = 441' },
      ],
      spaeter: [{ text: 'Wird die Seite um 2 länger, sind die Streifen 2 breit.', rechnung: `4${L}+4` }],
      fehler: [
        { nein: `(${L}+1)² = ${q}+1`, ja: `Es fehlen die beiden Streifen. Richtig ist ${q}+2${L}+1.` },
        { nein: 'Bei einem Rand mit der Breite 2 hat die Ecke 2 Felder.', ja: 'Die Ecke ist 2 lang und 2 breit, also 4 Felder.' },
      ],
    },
  }
}
