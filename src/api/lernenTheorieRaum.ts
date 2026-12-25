/* Theorie zur Lektion «Flächen und Körper» (3. Sek): Garten, Kreis, Schichten und Vergrössern.
   Jede Theorie nimmt die Zahlen und Buchstaben der ersten Station im Schritt. */
import type { Theorie, TheorieFrage } from './lernenTheorie'
import { figurN, flaecheN, MERKSATZ_QUADRAT, type GartenDaten } from './lernenSek3L4'
import { MERKSATZ_DOPPELT, rasterFlaeche, rasterWuerfel, type DoppeltDaten } from './lernenSek3L4Doppelt'
import { fuellBild, halbBild, kreisBild, MERKSATZ_KREIS, type KreisDaten } from './lernenSek3L4Kreis'
import { koerperBild, MERKSATZ_RAUM_L4, type TurmDaten } from './lernenSek3L4Raum'

const zahl = (vor: string, richtig: number, nach: string, tipp: string, danach: string): TheorieFrage => ({ vor, nach, art: 'zahl', richtig: String(richtig), tipp, danach })
const formel = (vor: string, richtig: string, nach: string, tipp: string, danach: string): TheorieFrage => ({ vor, nach, art: 'term', formel: true, richtig, tipp, danach })

/** Garten: Quadrat und Rechteck, danach ein Teich */
export function gartenTeich({ L, s, t }: GartenDaten): Theorie {
  const q = `${L}²`, re = `${s}${L}`, ohne = flaecheN(L, s, 0), A = flaecheN(L, s, -t * t)
  return {
    bildText: 'Ein Garten aus einem Quadrat und einem Rechteck',
    schritte: [
      { text: `Ein Garten ist auf einer Seite ${L} Meter lang. Die andere Seite ist ${s} Meter länger. Wie gross ist seine Fläche?`, bild: figurN(L, s, { linie: false }) },
      { text: `Teile den Garten in zwei Teile. So entstehen ein Quadrat und ein Rechteck.`, bild: figurN(L, s) },
      { text: `Das Quadrat ist ${L} lang und ${L} breit. Für ${L} ⋅ ${L} schreibst du ${q}.`, bild: figurN(L, s, { teile: [q] }), tafel: [`${L} ⋅ ${L} = ${q}`], frage: zahl(`Für ${L} = 5 hat das Quadrat `, 25, ' Quadratmeter.', `Rechne 5 ⋅ 5, nicht 2 ⋅ 5.`, 'Ja, 5 ⋅ 5 = 25.') },
      { text: `Das Rechteck ist ${L} lang und ${s} breit.`, bild: figurN(L, s, { teile: [q] }), tafel: [`${L} ⋅ ${L} = ${q}`], frage: formel('Seine Fläche ist ', re, '.', 'Rechne Länge ⋅ Breite. Die Zahl steht vor dem Buchstaben.', `Genau, Länge ⋅ Breite ergibt ${re}.`), geloest: { bild: figurN(L, s, { teile: [q, re] }), tafel: [`${L} ⋅ ${L} = ${q}`, `Rechteck: ${re}`] } },
      { text: `Zusammen ist der Garten ${ohne} gross. ${q} und ${re} kannst du nicht zusammenfassen, weil es verschiedene Teile sind.`, bild: figurN(L, s, { teile: [q, re], titel: `A = ${ohne}` }) },
      { text: `Jetzt kommt ein Teich in den Garten. Er ist ein Quadrat mit der Seite ${t}. Dort wächst kein Rasen.`, bild: figurN(L, s, { teile: [q, re], loch: t, titel: `A = ${ohne}` }), frage: zahl('Vom Garten ziehst du ', t * t, ' ab.', `Die Seite vom Teich ist ${t}. Wie gross ist seine Fläche?`, `Ja, der Teich ist ${t} ⋅ ${t} = ${t * t} gross.`), geloest: { bild: figurN(L, s, { teile: [q, re, String(t * t)], loch: t, titel: `A = ${A}` }) } },
    ],
    merke: MERKSATZ_QUADRAT,
    plakat: {
      bilder: [{ bild: figurN(L, s, { teile: [q, re, String(t * t)], loch: t, titel: `A = ${A}` }) }],
      schritte: [
        { text: 'Teile die Figur in Quadrate und Rechtecke.', rechnung: `${L} lang, ${L} und ${s} breit` },
        { text: 'Rechne jeden Teil einzeln: Länge ⋅ Breite.', rechnung: `Quadrat ${q}, Rechteck ${re}` },
        { text: 'Zähle die Teile zusammen.', rechnung: ohne },
        { text: 'Ein Loch ziehst du ab.', rechnung: `${t} ⋅ ${t} = ${t * t}, also ${A}` },
      ],
      fehler: [
        { nein: `Für ${L} ⋅ ${L} schreiben: 2${L}.`, ja: `2${L} ist ${L} + ${L}. Richtig ist ${q}.` },
        { nein: `Vom Garten nur ${t} abziehen.`, ja: `${t} ist die Seite vom Teich. Seine Fläche ist ${t * t}.` },
      ],
    },
  }
}

/** Kreis: drei Quadrate mit der Seite r und noch ein Stück */
export function kreisFuellen({ r, r2 }: KreisDaten): Theorie {
  return {
    bildText: 'Ein Kreis und daneben Quadrate mit der Seite r',
    schritte: [
      { text: 'Hier siehst du einen Kreis mit dem Radius r. Daneben liegt ein Quadrat mit der Seite r. Seine Fläche ist r².', bild: fuellBild(1), tafel: ['Quadrat: r ⋅ r = r²'] },
      { text: 'Das Quadrat wird in den Kreis gelegt, dann ein zweites und ein drittes. Schau, wie viel vom Kreis noch leer ist.', bild: fuellBild(3), frage: zahl('Im Kreis haben ', 3, ' ganze Quadrate Platz.', 'Zähle die Stücke im Kreis.', 'Ja, und ein kleines Stück bleibt leer.') },
      { text: 'Es braucht also etwas mehr als drei Quadrate. Diese Zahl ist bei jedem Kreis gleich. Sie heisst π, gesprochen «Pi», und ist etwa 3.14.', bild: fuellBild(4), tafel: ['π ist etwa 3.14'] },
      { text: 'In den Kreis passen genau π Quadrate mit der Fläche r². So entsteht die Formel für den Kreis.', bild: kreisBild('r', 'A = πr²'), tafel: ['A = π ⋅ r²'] },
      { text: `Dieser Kreis hat den Radius ${r}. Rechne nur mit dem Radius und lass π stehen. So bleibt das Ergebnis genau.`, bild: kreisBild(String(r)), tafel: ['A = πr²'], frage: formel('A = ', `${r * r}π`, '', `Rechne ${r} ⋅ ${r}. Schreibe π dahinter. Du kannst auch pi tippen.`, `Genau, ${r} ⋅ ${r} = ${r * r}, also ${r * r}π.`), geloest: { bild: kreisBild(String(r), `A = ${r * r}π`) } },
      { text: 'Ein Halbkreis ist halb so gross wie der ganze Kreis. Teile πr² durch 2.', bild: halbBild(), tafel: ['ganzer Kreis: πr²', 'Halbkreis: πr²:2'] },
    ],
    merke: MERKSATZ_KREIS,
    plakat: {
      bilder: [{ bild: kreisBild('r', 'A = πr²') }],
      schritte: [
        { text: 'Rechne den Radius ⋅ den Radius.', rechnung: `r = ${r}: ${r} ⋅ ${r} = ${r * r}` },
        { text: 'Schreibe π dazu und lass es stehen.', rechnung: `A = ${r * r}π` },
        { text: 'Beim Halbkreis teilst du durch 2.', rechnung: 'A = πr²:2' },
      ],
      spaeter: [{ text: 'Fehlt ein Kreis in einem Quadrat, ziehst du ihn ab.', rechnung: 'A = 4r²−πr²' }],
      fehler: [
        { nein: `Für r = ${r2} rechnen: 2 ⋅ ${r2}.`, ja: `r² bedeutet ${r2} ⋅ ${r2}. Die Fläche ist ${r2 * r2}π.` },
        { nein: 'Mit der ganzen Breite vom Kreis rechnen.', ja: 'Der Radius geht nur von der Mitte bis zum Rand. Er ist halb so lang.' },
      ],
    },
  }
}

/** Prisma aus Schichten, danach der Zylinder */
export function schichten({ G, k }: TurmDaten): Theorie {
  const p = (n: number, titel?: string) => koerperBild('dreieck', { hoch: 22 * n, schichten: n, G: String(G), ...(titel ? { titel } : {}) })
  return {
    bildText: 'Ein Körper, der aus gleichen Schichten besteht',
    schritte: [
      { text: `Dieser Körper heisst Prisma. Seine Grundfläche ist ein Dreieck mit ${G} Quadratzentimetern. Eine Schicht ist 1 Zentimeter hoch. Sie hat also ${G} Kubikzentimeter.`, bild: p(1) },
      { text: 'Du legst gleiche Schichten aufeinander, bis das Prisma 4 Zentimeter hoch ist.', bild: p(4), frage: zahl('Jetzt sind es ', 4 * G, ' Kubikzentimeter.', `Es sind 4 Schichten mit je ${G} Kubikzentimetern.`, `Ja, ${G} ⋅ 4 = ${4 * G}.`), geloest: { tafel: [`${G} ⋅ 4 = ${4 * G}`] } },
      { text: `Bei der Höhe h sind es h Schichten. Darum rechnest du immer Grundfläche ⋅ Höhe.`, bild: koerperBild('dreieck', { G: String(G), h: 'h', schichten: 5, titel: `V = ${G}h` }), tafel: ['V = Grundfläche ⋅ Höhe'] },
      { text: 'Beim Zylinder geht es genau gleich. Seine Grundfläche ist ein Kreis mit der Fläche πr².', bild: koerperBild('zylinder', { r: 'r', h: 'h', schichten: 5 }), tafel: ['Grundfläche: πr²'], frage: formel('V = ', 'πr²h', '', 'Rechne die Grundfläche πr² ⋅ die Höhe h. Du kannst pi und r^2 tippen.', 'Genau, πr² ⋅ h = πr²h.'), geloest: { bild: koerperBild('zylinder', { r: 'r', h: 'h', schichten: 5, titel: 'V = πr²h' }) } },
      { text: `Manchmal hängt die Höhe vom Radius ab. Hier ist der Zylinder ${k}r hoch. Dann kommt r dreimal vor, und du schreibst r³.`, bild: koerperBild('zylinder', { r: 'r', h: `${k}r`, R: 60, titel: `V = ${k}πr³` }), tafel: [`πr² ⋅ ${k}r = ${k}πr³`] },
    ],
    merke: MERKSATZ_RAUM_L4,
    plakat: {
      bilder: [{ bild: koerperBild('zylinder', { r: 'r', h: 'h', schichten: 5, titel: 'V = πr²h' }) }],
      schritte: [
        { text: 'Rechne zuerst die Grundfläche.', rechnung: 'Kreis: πr²' },
        { text: 'Rechne sie dann ⋅ die Höhe.', rechnung: 'V = πr²h' },
        { text: `Bei einem Prisma geht es gleich.`, rechnung: `${G} ⋅ 4 = ${4 * G}` },
        { text: 'Hängt die Höhe vom Radius ab, zählst du, wie oft r vorkommt.', rechnung: `πr² ⋅ ${k}r = ${k}πr³` },
      ],
      fehler: [
        { nein: 'Beim Zylinder V = 2πrh rechnen.', ja: '2πr ist der Umfang. Du brauchst die Fläche vom Kreis: πr².' },
        { nein: 'Die Höhe dazuzählen: πr²+h.', ja: 'Jede Schicht ist gleich gross. Rechne Grundfläche ⋅ Höhe.' },
      ],
    },
  }
}

/** Vergrössern: zuerst das Quadrat, dann der Würfel */
export function vergroessern({ L }: DoppeltDaten): Theorie {
  return {
    bildText: 'Ein Quadrat und ein Würfel, die grösser werden',
    schritte: [
      { text: `Dieses Quadrat hat die Seite ${L}. Seine Fläche ist ${L}².`, bild: rasterFlaeche(1, L, undefined, 2), tafel: [`${L} ⋅ ${L} = ${L}²`] },
      { text: `Jetzt ist jede Seite doppelt so lang, also 2${L}.`, bild: rasterFlaeche(2, L, undefined, 2), frage: zahl('Im neuen Quadrat haben ', 4, ' alte Platz.', 'Zähle die kleinen Quadrate.', 'Ja. Die Fläche ist viermal so gross, nicht nur doppelt.') , geloest: { tafel: [`2${L} ⋅ 2${L} = 4${L}²`] } },
      { text: `In 2${L} ⋅ 2${L} kommt die 2 zweimal vor. 2 ⋅ 2 ergibt 4. Mit einer Klammer schreibst du (2${L})² = 4${L}².`, bild: rasterFlaeche(2, L, `(2${L})² = 4${L}²`, 2) },
      { text: `Ein Würfel mit der Kante ${L} hat den Rauminhalt ${L}³. Jetzt wird auch seine Kante doppelt so lang.`, bild: rasterWuerfel(2, L, undefined, 2), frage: zahl('Der neue Würfel besteht aus ', 8, ' alten Würfeln.', 'Eine Schicht hat 4 Würfel. Wie viele Schichten sind es?', 'Genau, 2 ⋅ 2 ⋅ 2 = 8.'), geloest: { bild: rasterWuerfel(2, L, `(2${L})³ = 8${L}³`, 2) } },
      { text: `Ist die Kante dreimal so lang, rechnest du 3 ⋅ 3 ⋅ 3. Beim Rauminhalt wachsen Länge, Breite und Höhe.`, bild: rasterWuerfel(3, L, `(3${L})³ = 27${L}³`) },
    ],
    merke: MERKSATZ_DOPPELT,
    plakat: {
      bilder: [{ name: 'Fläche', bild: rasterFlaeche(2, L, `(2${L})² = 4${L}²`, 2) }, { name: 'Rauminhalt', bild: rasterWuerfel(2, L, `(2${L})³ = 8${L}³`, 2) }],
      schritte: [
        { text: 'Bei der Fläche wachsen zwei Seiten.', rechnung: `2${L} ⋅ 2${L} = 4${L}²` },
        { text: 'Beim Rauminhalt wachsen drei Seiten.', rechnung: `2${L} ⋅ 2${L} ⋅ 2${L} = 8${L}³` },
        { text: 'Das gilt auch beim Kreis.', rechnung: 'Radius 3r: A = 9πr²' },
      ],
      fehler: [
        { nein: `(2${L})² = 2${L}² schreiben.`, ja: `Auch die 2 kommt zweimal vor. Richtig ist 4${L}².` },
        { nein: 'Doppelte Seite, also doppelte Fläche.', ja: 'Doppelt wird die Fläche nur, wenn eine einzige Seite wächst.' },
      ],
    },
  }
}
