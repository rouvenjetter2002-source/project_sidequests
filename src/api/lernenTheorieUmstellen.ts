/* Theorie zur Lektion «Formeln umstellen» (3. Sek): Taxi, Korb, Velotour und der Rückweg in der Kette.
   Jede Theorie nimmt die Geschichte und die Zahlen der ersten Station im Schritt. */
import type { Theorie, TheorieFrage } from './lernenTheorie'
import { KM_MAX, MERKSATZ_LESEN, preisBild, preisFormel, type BalkenBild, type UmstellStation } from './lernenSek3L3'
import { durchBild, malBild, MERKSATZ_PUNKT } from './lernenSek3L3Punkt'
import { kettenBild, MERKSATZ_SCHRITTE, zLoesung, type Zwei } from './lernenSek3L3Schritte'
import { MERKSATZ_STRICH, minusBild, plusBild } from './lernenSek3L3Strich'

const zahl = (vor: string, richtig: number, nach: string, tipp: string, danach: string): TheorieFrage => ({ vor, nach, art: 'zahl', richtig: String(richtig), tipp, danach })
const formel = (vor: string, richtig: string, tipp: string, danach: string): TheorieFrage => ({ vor, nach: '', art: 'term', formel: true, richtig, tipp, danach })

/** Taxi: ein festes Stück und für jeden Kilometer ein gleich grosses */
export function taxiPreis({ s, j, k, wer }: NonNullable<UmstellStation['taxi']>): Theorie {
  const F = `P = ${preisFormel(s, j, 'k')}`, w = s + j * k, rechnung = `${s} + ${j} ⋅ ${k} = ${w}`, bild = (n: number, mehr: Partial<BalkenBild> = {}): BalkenBild => preisBild(s, j, 'k', n, { platz: s + j * Math.min(KM_MAX, k + 1), titel: undefined, legende: [{ f: 'b', text: 'Einsteigen' }, { f: 'a', text: 'je 1 Kilometer' }], ...mehr })
  return {
    bildText: 'Zwei gleich lange Balken: der ganze Preis und die Stücke, aus denen er besteht',
    schritte: [
      { text: `${wer} fährt mit dem Taxi. Das Einsteigen kostet ${s} Franken.`, bild: bild(0) },
      { text: `Für jeden Kilometer kommen ${j} Franken dazu. Nach 1 Kilometer kostet die Fahrt also ${s + j} Franken.`, bild: bild(1), tafel: [`${s} + ${j} = ${s + j}`] },
      { text: `Die ganze Fahrt ist ${k} Kilometer lang.`, bild: bild(1), frage: zahl('Sie kostet ', w, ' Franken.', `Das Einsteigen zahlst du einmal, die ${j} Franken für jeden Kilometer.`, `Ja, ${rechnung}.`), geloest: { bild: bild(k), tafel: [rechnung] } },
      { text: 'Für eine beliebige Fahrt schreibst du einen Buchstaben. k ist die Zahl der Kilometer, P ist der Preis. So entsteht eine Formel.', bild: bild(k, { titel: F }), tafel: [rechnung, F] },
      { text: `${s} und ${j} sind fest. Sie bleiben bei jeder Fahrt gleich. P und k können sich ändern.`, bild: bild(k, { titel: F }), tafel: [F] },
      { text: `Steht zwischen einer Zahl und einem Buchstaben kein Zeichen, gehört ein ⋅ dazu. ${j}k bedeutet ${j} ⋅ k.`, bild: bild(k, { titel: F }), tafel: [F, `${j}k = ${j} ⋅ k`], frage: zahl('Für k = 10 ist P = ', s + 10 * j, '.', `Setze 10 für k ein. Rechne zuerst ${j} ⋅ 10.`, `Genau, ${s} + ${j} ⋅ 10 = ${s + 10 * j}.`), geloest: { tafel: [F, `${s} + ${j} ⋅ 10 = ${s + 10 * j}`] } },
    ],
    merke: MERKSATZ_LESEN,
    plakat: {
      bilder: [{ bild: bild(k, { titel: F }) }],
      schritte: [
        { text: 'Lies die Formel als Satz.', rechnung: `Preis = ${s} + ${j} ⋅ Kilometer` },
        { text: 'Setze die Zahl für den Buchstaben ein.', rechnung: `k = ${k}: ${s} + ${j} ⋅ ${k}` },
        { text: 'Rechne zuerst ⋅, dann + und −.', rechnung },
      ],
      spaeter: [{ text: 'Zwei Buchstaben ohne Zeichen dazwischen: Auch hier gehört ein ⋅ dazu.', rechnung: 'A = ab bedeutet a ⋅ b' }],
      fehler: [
        { nein: `Zuerst ${s} + ${j} rechnen und dann ⋅ ${k}.`, ja: `Das Einsteigen zahlst du nur einmal: ${rechnung}.` },
        { nein: `Bei ${j}k für k = ${k} die Zahl ${j}${k} schreiben.`, ja: `Dazwischen gehört ein ⋅: ${j} ⋅ ${k} = ${j * k}.` },
      ],
    },
  }
}

/** Korb: Von beiden Balken fällt gleich viel weg. Rabatt: Auf beiden Seiten kommt gleich viel dazu */
export function korbWaage({ ding, inhalt, dat, leer, ganz, ware, rabatt }: NonNullable<UmstellStation['korb']>): Theorie {
  const f = `G = x+${leer}`, g = `P = x−${rabatt}`, um = `x = G−${leer}`, um2 = `x = P+${rabatt}`
  return {
    bildText: 'Zwei gleich lange Balken für die beiden Seiten einer Formel',
    schritte: [
      { text: `${ding} wiegt leer ${leer} Kilogramm. Dazu kommt der Inhalt mit x Kilogramm. Zusammen sind es G Kilogramm.`, bild: plusBild('G', 'x', leer), tafel: [f] },
      { text: `Beide Balken sind gleich lang. Das sagt auch die Formel: G ist gleich viel wie x+${leer}.`, bild: plusBild('G', 'x', leer), tafel: [f], frage: zahl(`Ist G = ${ganz}, dann ist x = `, ganz - leer, '.', `Zusammen sind es ${ganz} Kilogramm. Wie viel bleibt, wenn du die ${leer} Kilogramm wegnimmst?`, `Ja, ${ganz} − ${leer} = ${ganz - leer}. So schwer ist der Inhalt (${inhalt}).`), geloest: { tafel: [f, `${ganz} − ${leer} = ${ganz - leer}`] } },
      { text: `Das geht auch mit Buchstaben. Nimm von beiden Balken ${leer} weg. Danach sind sie immer noch gleich lang.`, bild: plusBild('G', 'x', leer, true), tafel: [f, um] },
      { text: 'Jetzt steht x allein. Die Formel ist nach x umgestellt. Sie sagt dir, wie du x berechnest.', bild: plusBild('G', 'x', leer, true), tafel: [f, um] },
      { text: `Ein anderes Beispiel: ${ware} kostet x Franken. Mit ${rabatt} Franken Rabatt zahlst du P Franken. Hier fehlt vom ganzen Preis ein Stück.`, bild: minusBild('P', 'x', rabatt), tafel: [g] },
      { text: `Du willst wieder das ganze x haben. Rechne auf beiden Seiten das Gegenteil von «− ${rabatt}».`, bild: minusBild('P', 'x', rabatt), tafel: [g], frage: formel('x = ', `P+${rabatt}`, `Vom ganzen Preis wurden ${rabatt} abgezogen. Wie machst du das rückgängig?`, `Genau, «+ ${rabatt}» macht «− ${rabatt}» rückgängig.`), geloest: { bild: minusBild('P', 'x', rabatt, true), tafel: [g, um2] } },
    ],
    merke: MERKSATZ_STRICH,
    plakat: {
      bilder: [{ name: `${dat[0].toUpperCase()}${dat.slice(1)}`, bild: plusBild('G', 'x', leer, true) }],
      schritte: [
        { text: 'Schau, was neben dem gesuchten Buchstaben steht.', rechnung: `In ${f} ist es + ${leer}` },
        { text: 'Rechne auf beiden Seiten das Gegenteil.', rechnung: `G−${leer} = x` },
        { text: 'Schreibe den gesuchten Buchstaben nach vorne.', rechnung: um },
        { text: 'Bei − rechnest du auf beiden Seiten +.', rechnung: `${g}, also ${um2}` },
      ],
      spaeter: [{ text: 'Stehen mehrere Teile daneben, kommen alle auf die andere Seite.', rechnung: 'u = a+b+c, also a = u−b−c' }],
      fehler: [
        { nein: `Aus ${f} wird x = G+${leer}.`, ja: `«+» macht «+» nicht rückgängig. Richtig ist ${um}.` },
        { nein: `Nur auf einer Seite ${leer} wegnehmen.`, ja: 'Dann sind die Balken nicht mehr gleich lang. Rechne immer auf beiden Seiten.' },
      ],
    },
  }
}

/** Velotour: Der Balken besteht aus gleichen Stücken. Beide Balken teilen, dann bleibt ein Stück */
export function veloTour({ wer, t, v, kinder: n }: NonNullable<UmstellStation['velo']>): Theorie {
  const f = `s = ${t}v`, um = `v = s:${t}`, g = `y = x:${n}`, um2 = `x = ${n}y`, s = t * v
  return {
    bildText: 'Zwei gleich lange Balken, einer davon aus gleich grossen Stücken',
    schritte: [
      { text: `${wer} fährt ${t} Stunden Velo, in jeder Stunde v Kilometer. Zusammen sind es s Kilometer.`, bild: malBild('s', 'v', t), tafel: [f] },
      { text: `Die ganze Strecke ist ${s} Kilometer lang.`, bild: malBild('s', 'v', t), tafel: [f], frage: zahl('In jeder Stunde sind es ', v, ' Kilometer.', `Verteile ${s} Kilometer auf ${t} gleich lange Stücke.`, `Ja, ${s} : ${t} = ${v}.`), geloest: { tafel: [f, `${s} : ${t} = ${v}`] } },
      { text: `Mit Buchstaben geht es gleich. Teile beide Balken in ${t} gleiche Stücke. Dann ist ein Stück s:${t} genau so lang wie ein Stück v.`, bild: malBild('s', 'v', t, true), tafel: [f, um] },
      { text: `In ${t}v steckt ein ⋅. Das Gegenteil von ⋅ ist :. Darum teilst du auf beiden Seiten durch ${t}, und v steht allein.`, bild: malBild('s', 'v', t, true), tafel: [f, um] },
      { text: 'Für beliebig viele Stunden heisst die Formel s = vt. Auch hier teilst du durch das, was neben dem gesuchten Buchstaben steht.', bild: malBild('s', 'v', t), tafel: ['s = vt'], frage: formel('t = ', 's:v', 'Neben t steht v. Teile beide Seiten durch v. Für geteilt tippst du : ein.', 'Genau. Neben t steht v, darum teilst du durch v.'), geloest: { tafel: ['s = vt', 't = s:v'] } },
      { text: `Umgekehrt geht es auch: ${n} Kinder teilen sich x Franken. Jedes bekommt y Franken.`, bild: durchBild('y', 'x', n), tafel: [g] },
      { text: `Willst du x wieder haben, brauchst du ${n} solche Stücke. «⋅» macht «:» rückgängig.`, bild: durchBild('y', 'x', n, true), tafel: [g, um2] },
    ],
    merke: MERKSATZ_PUNKT,
    plakat: {
      bilder: [{ bild: malBild('s', 'v', t, true) }],
      schritte: [
        { text: 'Schau, was mit dem gesuchten Buchstaben gerechnet wird.', rechnung: `In ${f} ist es ⋅ ${t}` },
        { text: 'Rechne auf beiden Seiten das Gegenteil.', rechnung: um },
        { text: 'Mit zwei Buchstaben geht es genau gleich.', rechnung: 's = vt, also t = s:v' },
        { text: 'Bei : rechnest du auf beiden Seiten ⋅.', rechnung: `${g}, also ${um2}` },
      ],
      fehler: [
        { nein: `Aus ${f} wird v = s−${t}.`, ja: `In ${t}v steckt ein ⋅. Richtig ist ${um}.` },
        { nein: 'Aus s = vt wird t = v:s.', ja: 'Du teilst die ganze Strecke. Richtig ist t = s:v.' },
      ],
    },
  }
}

/** Taxi rückwärts: Zuerst fällt das Einsteigen weg, dann wird geteilt */
export function hinUndZurueck({ s, j, k, wer }: NonNullable<UmstellStation['kette']>): Theorie {
  const z: Zwei = { R: 'P', v: 'k', m: j, c: s, minus: false, durch: false }, P = s + j * k, F = `P = ${j}k+${s}`, um = `k = ${zLoesung(z)}`, B = (n: 0 | 1 | 2, titel = F) => kettenBild(z, n, titel)
  return {
    bildText: 'Eine Kette mit dem Hinweg von k zu P und dem Rückweg von P zu k',
    schritte: [
      { text: `Ein Taxi kostet ${s} Franken beim Einsteigen und ${j} Franken für jeden Kilometer. Von k kommst du in zwei Schritten zu P: zuerst ⋅ ${j}, dann + ${s}.`, bild: B(0) },
      { text: `${wer} zahlt ${P} Franken und möchte wissen, wie weit die Fahrt war. Dafür gehst du den Weg rückwärts.`, bild: B(0) },
      { text: 'Der letzte Schritt vom Hinweg kommt zuerst zurück. Das ist wie bei Schuhen und Socken: Was du zuletzt anziehst, ziehst du zuerst aus.', bild: B(0), frage: zahl(`Rechne zuerst − ${s}: `, P - s, '', `Rechne ${P} − ${s}.`, `Ja, ${P} − ${s} = ${P - s}. So viel kosten die Kilometer.`), geloest: { bild: B(1), tafel: [`${P} − ${s} = ${P - s}`] } },
      { text: `Dann machst du ⋅ ${j} rückgängig.`, bild: B(1), tafel: [`${P} − ${s} = ${P - s}`], frage: zahl('Die Fahrt war ', k, ' Kilometer lang.', `Teile ${P - s} durch ${j}.`, `Genau, ${P - s} : ${j} = ${k}.`), geloest: { bild: B(2), tafel: [`${P} − ${s} = ${P - s}`, `${P - s} : ${j} = ${k}`] } },
      { text: `Mit Buchstaben steht nach dem ersten Schritt P−${s} da. Beim Teilen teilst du alles, was dasteht. Darum kommt es in eine Klammer.`, bild: B(2), tafel: [`P−${s} = ${j}k`, um] },
      { text: `Ohne Klammer würdest du nur die ${s} teilen. Das ist falsch.`, bild: B(2, um), tafel: [`(P−${s}):${j} ist richtig`, `P−${s}:${j} ist falsch`] },
    ],
    merke: MERKSATZ_SCHRITTE,
    plakat: {
      bilder: [{ bild: B(2) }],
      schritte: [
        { text: 'Schreibe den Hinweg auf.', rechnung: `k, ⋅ ${j}, + ${s}, P` },
        { text: 'Mach den letzten Schritt zuerst rückgängig.', rechnung: `P−${s} = ${j}k` },
        { text: 'Dann machst du den anderen Schritt rückgängig. Alles, was schon dasteht, kommt in eine Klammer.', rechnung: um },
      ],
      spaeter: [{ text: 'So geht es auch mit bekannten Formeln.', rechnung: 'U = 2a+2b, also a = (U−2b):2' }],
      fehler: [
        { nein: `k = P−${s}:${j} schreiben.`, ja: `So wird nur die ${s} geteilt. Setze eine Klammer: ${um}.` },
        { nein: `Zuerst durch ${j} teilen und dann − ${s}.`, ja: `Der letzte Schritt vom Hinweg kommt zuerst zurück, also − ${s}.` },
      ],
    },
  }
}
