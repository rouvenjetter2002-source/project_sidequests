/* «Flächen und Umfang», Level 7: Zusammenhänge und Beweise (docs/STUFENPLAN-FLAECHEN.md) */
import { von } from './grundStufe1'
import { fehler, gemischt, sammle, zk, type FBild, type FErzeuger } from './flaechenBau'
import type { ErkKarte } from './erklaerungKarte'
import { glatt, PI, type FZusammen, type Z } from './flaechenFigur'
import { kreisZahlen, regelStimmt, type FlaechenSpiel, type FRegel } from './flaechenSpiel'

type Rechnen = Extract<FlaechenSpiel, { art: 'fRechnen' }>
const cm = (n: number) => `${n} cm`
const einzeln = (wert: number, l: [number, string][]): Rechnen['fehler'] => fehler(wert, l).map((f) => ({ werte: [f.wert], text: f.text }))
const karte = (titel: string, auftrag: string, label: string, n: number, tipp: string, weg: string, z: FZusammen): ErkKarte => zk(titel, auftrag, label, n, tipp, weg, { art: 'zusammen', z })
const VERBT = ['', '', 'verdoppelt', 'verdreifacht', 'vervierfacht', 'verfünffacht']

/* ═══════ 1. Das grösste Gehege ═══════ */
const KLEINER = 'Dieses Gehege ist möglich. Es gibt aber ein grösseres.'
/** Drei Gehege aus gleich viel Zaun: zuerst wird die Fläche grösser, dann wieder kleiner. «form»: Breite zu Länge */
function gehegeKarten(breiten: [number, number, number], form: (w: number) => number, was: (w: number, l: number) => string, extra: { mauer?: boolean; zaeune?: number }): ErkKarte[] {
  const masse = breiten.map((w): Z => [form(w), w]), platz: Z = [Math.max(...masse.map((m) => m[0])), Math.max(...masse.map((m) => m[1]))]
  const zeile = ([l, w]: Z) => `${l} ⋅ ${w} = ${l * w}`, titel = ['Der erste Versuch', 'Der zweite Versuch', 'Der dritte Versuch']
  const text = ['', 'Die Fläche ist grösser, der Zaun gleich lang.', 'Jetzt ist die Fläche wieder kleiner.']
  return masse.map((m, i) => karte(titel[i], `${was(m[1], m[0])} Wie gross ist die Fläche?`, 'm²:', m[0] * m[1], 'Rechne Länge mal Breite.', `${zeile(m)}. ${text[i]}`.trim(), { art: 'gehege', b: m[0], h: m[1], ...(i ? { vor: masse[i - 1] } : {}), platz, ...extra, tab: masse.slice(0, i).map(zeile), neu: zeile(m) }))
}
const gehege: FErzeuger = (s) => sammle(9500 + s, (z) => {
  const hinweis1 = 'Probiere verschiedene Längen aus. Wann wird die Fläche grösser, wann wieder kleiner?', hinweis2 = 'Mache eine Tabelle mit Breite, Länge und Fläche. Die Zaunlänge bleibt immer gleich.'
  if (s === 1) {
    const halb = von(z, 6, 36), zaun = 2 * halb, a = Math.floor(halb / 2), b = halb - a, wert = a * b
    const kleiner = Array.from({ length: a - 1 }, (_, i): [number, string] => [(i + 1) * (halb - i - 1), KLEINER])
    return {
      schluessel: `${zaun}`, frage: `Du hast ${zaun} m Zaun für ein rechteckiges Gehege. Alle Seiten sind ganze Meter lang. Ziehe an der Ecke und probiere aus. Wie gross ist die Fläche des grössten Geheges?`,
      spiel: { art: 'fGehege', zaun, wert, tipp: 'Lies die Seiten vom Bild ab. Rechne für mehrere Gehege Länge mal Breite.', fehler: fehler(wert, [...kleiner, [halb * halb, 'Dafür reicht der Zaun nicht. Er muss für alle vier Seiten reichen.'], [zaun, 'Das ist die Länge des Zauns. Gesucht ist die Fläche.'], [(halb / 2) ** 2, 'Dieses Gehege hat keine ganzen Meter.']]) },
      weg: `Länge und Breite sind zusammen ${halb} m. ${a === b ? 'Am grössten ist das Quadrat' : 'Am grössten ist das Gehege, das fast ein Quadrat ist'}: ${b} ⋅ ${a} = ${wert}. Die Fläche ist ${wert} m².`,
      hinweise: [hinweis1, hinweis2, `Ist eine Seite 1 m lang, dann ist die andere ${halb - 1} m lang.`],
      schritte: () => gehegeKarten([Math.max(1, Math.round(a / 3)), a, Math.min(halb - 1, b + Math.max(1, Math.round(a / 2)))], (w) => halb - w, (w, l) => `${zaun} m Zaun: Eine Seite ist ${w} m lang, die andere ${l} m.`, {}),
    }
  }
  if (s === 2) {
    const w = von(z, 3, 42), zaun = 4 * w, l = 2 * w, wert = l * w
    const kleiner = Array.from({ length: l - 1 }, (_, i): [number, string] => [(i + 1) * (zaun - 2 * (i + 1)), KLEINER])
    return {
      schluessel: `${zaun}`, frage: `Ein rechteckiges Gehege steht an einer langen Mauer. Dort braucht es keinen Zaun. Du hast ${zaun} m Zaun für die anderen drei Seiten. Wie gross ist die Fläche des grössten Geheges?`,
      spiel: { art: 'fRechnen', felder: [{ name: 'Fläche', wert, einheit: 'm²' }], tipps: [''], tipp: 'Rechne für verschiedene Breiten aus, wie lang die Seite an der Mauer wird. Vergleiche die Flächen.', fehler: einzeln(wert, [[w * w, 'Du hast an allen vier Seiten Zaun gebraucht. An der Mauer braucht es keinen.'], ...kleiner, [zaun, 'Das ist die Länge des Zauns. Gesucht ist die Fläche.'], [l * l, 'Dafür reicht der Zaun nicht. Zähle alle drei Seiten zusammen.']]) },
      weg: `Zwei kurze Seiten mit je ${w} m und eine lange Seite mit ${l} m brauchen zusammen ${zaun} m Zaun. ${l} ⋅ ${w} = ${wert}. Die Fläche ist ${wert} m².`,
      hinweise: [hinweis1, hinweis2, `Sind die kurzen Seiten je 1 m lang, dann ist die lange ${zaun - 2} m lang.`],
      schritte: () => {
        const b = Math.max(1, Math.round(w / 3))
        return [karte('Den Zaun verteilen', `${zaun} m Zaun reichen für drei Seiten. Links und rechts sind es je ${b} m. Wie viele Meter bleiben für die Seite gegenüber der Mauer?`, 'm:', zaun - 2 * b, 'Zähle zuerst links und rechts zusammen.', `${zaun} − ${2 * b} = ${zaun - 2 * b}. Für diese Seite bleiben ${zaun - 2 * b} m.`, { art: 'gehege', b: zaun - 2 * b, h: b, platz: [zaun - 2 * b, w + Math.max(1, Math.round(w / 2))], mauer: true }),
          ...gehegeKarten([b, w, w + Math.max(1, Math.round(w / 2))], (x) => zaun - 2 * x, (x, y) => `Links und rechts sind es je ${x} m, gegenüber der Mauer sind es ${y} m.`, { mauer: true })]
      },
    }
  }
  /* n Zäune im Innern: Der Zaun reicht für n + 2 kurze und 2 lange Seiten */
  const n = von(z, 1, 3), m = von(z, 2, [0, 15, 18, 9][n]), [w, l] = [[0, 0], [2 * m, 3 * m], [m, 2 * m], [2 * m, 5 * m]][n], zaun = (n + 2) * w + 2 * l, wert = w * l, zahl = ['', 'ein', 'zwei', 'drei'][n]
  const kleiner = Array.from({ length: Math.floor(zaun / (n + 2)) }, (_, i): [number, string] => [((i + 1) * (zaun - (n + 2) * (i + 1))) / 2, KLEINER])
  const alleKurz = ['', 'drei', 'vier', 'fünf'][n], breiter = w + (n === 1 || n === 3 ? 2 * Math.max(1, Math.round(w / 6)) : Math.max(1, Math.round(w / 3))), schmal = n === 1 || n === 3 ? 2 * Math.max(1, Math.round(w / 6)) : Math.max(1, Math.round(w / 3))
  return {
    schluessel: `${n}|${zaun}`, frage: `Du hast ${zaun} m Zaun für ein rechteckiges Gehege. ${n === 1 ? 'Ein Zaun in der Mitte, parallel zu einer Seite, teilt es in zwei gleiche Teile.' : `Im Innern stehen ${zahl} Zäune, ${n === 2 ? 'beide' : 'alle'} parallel zur gleichen Seite. Sie teilen es in ${['', '', 'drei', 'vier'][n]} gleiche Teile.`} Wie gross ist die Fläche des grössten Geheges?`,
    spiel: { art: 'fRechnen', felder: [{ name: 'Fläche', wert, einheit: 'm²' }], tipps: [''], tipp: 'Zeichne das Gehege. Für wie viele Seiten muss der Zaun reichen? Vergleiche dann verschiedene Breiten.', fehler: einzeln(wert, [[(zaun / 4) ** 2, n === 1 ? 'Du hast den Zaun in der Mitte vergessen.' : 'Du hast die Zäune im Innern vergessen.'], ...kleiner.filter(([f]) => Number.isInteger(f)), [zaun, 'Das ist die Länge des Zauns. Gesucht ist die Fläche.']]) },
    weg: `Der Zaun reicht für zwei lange und ${alleKurz} kurze Seiten. Am grössten wird es mit ${l} m und ${w} m: 2 ⋅ ${l} + ${n + 2} ⋅ ${w} = ${zaun}. ${l} ⋅ ${w} = ${wert}. Die Fläche ist ${wert} m².`,
    hinweise: [hinweis1, hinweis2, `Der Zaun reicht für zwei lange und ${alleKurz} kurze Seiten.`],
    schritte: () => {
      const lang = (x: number) => (zaun - (n + 2) * x) / 2
      return [karte('Zäune zählen', 'Wie viele Zäune gehen im Bild von oben nach unten? Zähle auch links und rechts am Rand.', 'Zäune:', n + 2, 'Zähle zuerst am Rand, dann im Innern.', `Es sind zwei am Rand und ${zahl === 'ein' ? 'einer' : zahl} im Innern, also ${n + 2}.`, { art: 'gehege', b: lang(schmal), h: schmal, platz: [lang(schmal), breiter], zaeune: n }),
        ...gehegeKarten([schmal, w, breiter], lang, (x, y) => `Die ${alleKurz} Zäune von oben nach unten sind je ${x} m lang, die zwei anderen je ${y} m.`, { zaeune: n })]
    },
  }
})

/* ═══════ 2. Alles doppelt ═══════ */
const doppelt: FErzeuger = (s) => sammle(9600 + s, (z) => {
  if (s === 1) {
    const f = [2, 2, 2, 3, 3, 4][von(z, 0, 5)], l = von(z, 2, Math.floor(16 / f)), b = von(z, 1, l - 1), u = 2 * (l + b), F = l * b, q = f * f
    if (4 * b < l || F < 4) return null // sonst ist das Bild nur ein dünner Streifen
    const lab: [string, string] = [cm(l), cm(b)], breit: [string, string] = [cm(f * l), cm(b)], ganz: [string, string] = [cm(f * l), cm(f * b)], feld: Z = [f, f]
    return {
      schluessel: `${l}|${b}|${f}`, frage: `Ein Rechteck ist ${l} cm lang und ${b} cm breit. Beide Seiten werden ${VERBT[f]}. Wie viel mal so lang wird der Umfang, und wie viel mal so gross wird die Fläche?`,
      spiel: { art: 'fRechnen', zusammen: { art: 'paar', b: l, h: b, f }, felder: [{ name: 'Umfang', wert: f, einheit: 'mal so lang' }, { name: 'Fläche', wert: q, einheit: 'mal so gross' }], tipps: ['Rechne den Umfang vorher und nachher aus.', 'Zähle, wie oft das kleine Rechteck ins grosse passt.'], tipp: 'Rechne Umfang und Fläche vorher und nachher aus. Vergleiche dann.',
        fehler: [{ werte: [f, f], text: 'Der Umfang stimmt. Die Fläche wächst in der Länge und in der Breite. Zähle, wie oft das kleine Rechteck hineinpasst.' }, { werte: [q, f], text: 'Du hast Umfang und Fläche vertauscht.' }, { werte: [q, q], text: 'Die Fläche stimmt. Der Umfang ist aber eine Länge. Er wächst gleich wie die Seiten.' }, { werte: [f * u, f * f * F], text: 'So gross sind sie nachher. Gesucht ist, wie viel mal so gross sie werden.' }] },
      weg: `Umfang: vorher ${u} cm, nachher ${f * u} cm, also ${f}-mal so lang. Fläche: vorher ${F} cm², nachher ${q * F} cm², also ${q}-mal so gross.`,
      hinweise: ['Welche Seiten werden länger, und welche bleiben gleich?', 'Bestimme zuerst die neuen Seiten. Rechne dann Umfang und Fläche neu aus.', `Das grosse Rechteck ist ${f * l} cm lang und ${f * b} cm breit.`],
      schritte: () => [
        karte('Zuerst nur die Länge', `Nur die Länge wird ${VERBT[f]}. Wie viele kleine Rechtecke passen in das neue?`, 'Anzahl:', f, 'Lege die kleinen Rechtecke nebeneinander.', `Es passen ${f}. Die Fläche ist jetzt ${f}-mal so gross.`, { art: 'wachsen', b: l, h: b, von: [1, 1], bis: [f, 1], feld, lab, dann: breit }),
        karte('Jetzt auch die Breite', `Jetzt wird auch die Breite ${VERBT[f]}. Wie viele kleine Rechtecke passen jetzt hinein?`, 'Anzahl:', q, `Es gibt mehrere Reihen. In jeder Reihe liegen ${f}.`, `${f} ⋅ ${f} = ${q}. Die Fläche ist ${q}-mal so gross.`, { art: 'wachsen', b: l, h: b, von: [f, 1], bis: [f, f], feld, lab: breit, dann: ganz }),
        karte('Und der Umfang?', `Vorher war der Umfang ${u} cm. Jetzt sind die Seiten ${f * l} cm und ${f * b} cm lang. Wie lang ist der neue Umfang?`, 'cm:', f * u, 'Zähle alle vier Seiten zusammen.', `${f * l} + ${f * b} + ${f * l} + ${f * b} = ${f * u}. Das ist ${f}-mal so lang wie ${u} cm.`, { art: 'wachsen', b: l, h: b, von: [f, f], bis: [f, f], feld, lab: ganz }),
      ],
    }
  }
  if (s === 2) {
    const f = von(z, 2, 5), l = von(z, 4, 15), b = von(z, 2, l - 1), breite = z() < 0.5, [L, B] = breite ? [l, f * b] : [f * l, b], u = 2 * (L + B), F = L * B, alt = 2 * (l + b), was = breite ? 'Breite' : 'Länge', andere = breite ? 'Länge' : 'Breite'
    const feld: Z = breite ? [1, f] : [f, 1], lab: [string, string] = [cm(l), cm(b)], neu: [string, string] = [cm(L), cm(B)]
    return {
      schluessel: `${l}|${b}|${f}|${breite}`, frage: `Ein Rechteck ist ${l} cm lang und ${b} cm breit. Nur die ${was} wird ${VERBT[f]}. Wie lang ist der neue Umfang, und wie gross ist die neue Fläche?`,
      spiel: { art: 'fRechnen', felder: [{ name: 'Umfang', wert: u, einheit: 'cm' }, { name: 'Fläche', wert: F, einheit: 'cm²' }], tipps: ['Zähle alle vier Seiten vom neuen Rechteck zusammen.', 'Rechne neue Länge mal neue Breite.'], tipp: 'Wie lang sind die neuen Seiten? Rechne dann alles neu aus.',
        fehler: [[f * alt, null, `Nur die ${was} wird länger. Die ${andere} bleibt gleich.`], [null, f * f * l * b, 'So gross wäre die Fläche, wenn beide Seiten länger werden.'], [alt, l * b, 'So war es vorher. Gesucht ist, wie es nachher ist.'], [F, u, 'Du hast Umfang und Fläche vertauscht.'], [L + B, null, 'Zum Umfang gehören alle vier Seiten. Du hast nur zwei gezählt.']].filter(([p, q]) => p !== u && q !== F && (p !== null || q !== null)).map(([p, q, text]) => ({ werte: [p as number | null, q as number | null], text: text as string })) },
      weg: `Die neue ${was} ist ${breite ? B : L} cm. Umfang: 2 ⋅ ${L} + 2 ⋅ ${B} = ${u}, also ${u} cm. Fläche: ${L} ⋅ ${B} = ${F}, also ${F} cm².`,
      hinweise: ['Welche Seiten werden länger, und welche bleiben gleich?', 'Bestimme zuerst die neuen Seiten. Rechne dann Umfang und Fläche neu aus.', `Die neue ${was} ist ${breite ? B : L} cm.`],
      schritte: () => [
        karte(`Die neue ${was}`, `Die ${was} war ${breite ? b : l} cm. Sie wird ${VERBT[f]}. Wie lang ist sie jetzt?`, 'cm:', breite ? B : L, `Nimm die ${was} ${f}-mal.`, `${f} ⋅ ${breite ? b : l} = ${breite ? B : L}. Die neue ${was} ist ${breite ? B : L} cm.`, { art: 'wachsen', b: l, h: b, von: [1, 1], bis: feld, feld, lab, dann: neu }),
        karte('Die neue Fläche', `Das neue Rechteck ist ${L} cm lang und ${B} cm breit. Wie gross ist seine Fläche?`, 'cm²:', F, 'Rechne Länge mal Breite.', `${L} ⋅ ${B} = ${F}. Das ist ${f}-mal so gross wie vorher.`, { art: 'wachsen', b: l, h: b, von: feld, bis: feld, feld, lab: neu }),
        karte('Der neue Umfang', `Das neue Rechteck ist ${L} cm lang und ${B} cm breit. Wie lang ist sein Umfang?`, 'cm:', u, 'Zähle alle vier Seiten zusammen.', `2 ⋅ ${L} + 2 ⋅ ${B} = ${u}. Vorher waren es ${alt} cm, also nicht ${f}-mal so lang.`, { art: 'wachsen', b: l, h: b, von: feld, bis: feld, feld, lab: neu }),
      ],
    }
  }
  const a = von(z, 2, 14), f = von(z, 2, 5), q = f * f, gross = q * a * a, seite = f * a, wert = 4 * seite, feld: Z = [f, f]
  if (a === 4 || seite === 4 || a === f) return null
  return {
    schluessel: `${a}|${f}`, frage: `Ein Quadrat hat eine Fläche von ${a * a} cm². Die Fläche eines zweiten Quadrats ist ${q}-mal so gross. Wie lang ist der Umfang des zweiten Quadrats?`,
    spiel: { art: 'fRechnen', felder: [{ name: 'Umfang', wert, einheit: 'cm' }], tipps: [''], tipp: 'Bestimme zuerst die Fläche und dann die Seite des zweiten Quadrats.', fehler: einzeln(wert, [[q * 4 * a, 'Du hast den Umfang gleich stark wachsen lassen wie die Fläche. Wie lang ist die neue Seite?'], [gross, 'Das ist die Fläche des zweiten Quadrats. Gesucht ist sein Umfang.'], [seite, 'Das ist die Seite des zweiten Quadrats. Gesucht ist sein Umfang.'], [4 * a, 'Das ist der Umfang des ersten Quadrats.']]) },
    weg: `Fläche des zweiten Quadrats: ${q} ⋅ ${a * a} = ${gross}. Seite: ${seite} ⋅ ${seite} = ${gross}, also ${seite} cm. Umfang: 4 ⋅ ${seite} = ${wert}, also ${wert} cm.`,
    hinweise: ['Wie lang ist die Seite des zweiten Quadrats?', 'Bestimme zuerst die neue Seite. Rechne dann den Umfang neu aus.', `Das zweite Quadrat hat eine Fläche von ${gross} cm².`],
    schritte: () => [
      karte('Das erste Quadrat', `Das erste Quadrat hat ${a * a} cm² Fläche. Welche Zahl mal sich selbst ergibt ${a * a}?`, 'cm:', a, 'Probiere aus: 2 ⋅ 2, 3 ⋅ 3, 4 ⋅ 4 und so weiter.', `${a} ⋅ ${a} = ${a * a}. Die Seite ist ${a} cm lang.`, { art: 'wachsen', b: a, h: a, von: [1, 1], bis: [1, 1], feld, lab: ['?', '?'], dann: [cm(a), cm(a)] }),
      karte('Die Fläche wächst', `Das zweite Quadrat besteht aus ${q} solchen Quadraten. Wie viele liegen in einer Reihe?`, 'Anzahl:', f, 'Es gibt gleich viele Reihen, wie Quadrate in einer Reihe liegen.', `${f} ⋅ ${f} = ${q}. In jeder Reihe liegen ${f}.`, { art: 'wachsen', b: a, h: a, von: [1, 1], bis: [f, f], feld, lab: [cm(a), cm(a)], dann: ['?', '?'] }),
      karte('Die neue Seite', `Ein kleines Quadrat ist ${a} cm lang, und ${f} liegen in einer Reihe. Wie lang ist die Seite des zweiten Quadrats?`, 'cm:', seite, 'Zähle die kleinen Seiten zusammen.', `${f} ⋅ ${a} = ${seite}. Die neue Seite ist ${seite} cm lang.`, { art: 'wachsen', b: a, h: a, von: [f, f], bis: [f, f], feld, lab: ['?', '?'], dann: [cm(seite), cm(seite)] }),
    ],
  }
})

/* ═══════ 3. Immer, manchmal, nie ═══════ */
const zwei = (a: [number, number, string], b: [number, number, string], hell = 1, drei = false): FZusammen => ({ art: 'zwei', l: [a, b].map(([l, h, t]) => ({ b: l, h, t })), hell, ...(drei ? { dreieck: true } : {}) })
const bk = (titel: string, auftrag: string, label: string, n: number, tipp: string, weg: string, f: FBild) => zk(titel, auftrag, label, n, tipp, weg, f)
/** Jede Behauptung mit ihrem Korb (0 immer, 1 manchmal, 2 nie), dem ersten Schritt und einem Beispiel für die Erklärung */
const ECKE_WEG: Z[] = [[0, 0], [3, 0], [3, 2], [6, 2], [6, 4], [0, 4]]
export const BEHAUPTUNGEN: { text: string; korb: 0 | 1 | 2; grund: string; hilfe: string; karte: () => ErkKarte }[] = [
  { korb: 0, text: 'Ein Parallelogramm und ein Rechteck mit gleicher Grundseite und gleicher Höhe haben gleich grosse Flächen.', grund: 'das abgeschnittene Dreieck passt genau auf die andere Seite', hilfe: 'Zeichne ein Parallelogramm, schneide links ein Dreieck ab und lege es rechts an.',
    karte: () => bk('Parallelogramm und Rechteck', 'Das Parallelogramm hat die Grundseite 6 cm und die Höhe 4 cm. Links wird ein Dreieck abgeschnitten und rechts angelegt. Wie gross ist die Fläche?', 'cm²:', 24, 'Es entsteht ein Rechteck. Rechne Grundseite mal Höhe.', '6 ⋅ 4 = 24. Das geht bei jedem Parallelogramm, also immer.', { art: 'schieben', g: 6, h: 4, v: 2, lab: ['6 cm', '4 cm'] }) },
  { korb: 0, text: 'Eine Linie von einer Ecke zur Mitte der Gegenseite teilt ein Dreieck in zwei gleich grosse Flächen.', grund: 'beide Teile haben die gleiche Höhe und gleich lange Grundseiten', hilfe: 'Zeichne ein Dreieck mit einer Grundseite von 8 cm. Vergleiche die zwei Teile.',
    karte: () => bk('Ein Dreieck teilen', 'Die Grundseite ist 8 cm lang, die Höhe 4 cm. Die Linie geht zur Mitte der Grundseite. Wie gross ist das linke Dreieck?', 'cm²:', 8, 'Seine Grundseite ist halb so lang. Rechne Grundseite mal Höhe durch 2.', '4 ⋅ 4 : 2 = 8. Rechts sind es auch 8 cm². Also immer.', { art: 'zerlegt', teile: [[[0, 4], [4, 4], [3, 0]], [[4, 4], [8, 4], [3, 0]]], hell: 0 }) },
  { korb: 0, text: 'Von allen Rechtecken mit gleichem Umfang hat das Quadrat die grösste Fläche.', grund: 'je länger und schmaler das Rechteck ist, desto kleiner ist die Fläche', hilfe: 'Zeichne ein Quadrat mit 4 cm Seitenlänge und ein Rechteck mit gleichem Umfang.',
    karte: () => bk('Quadrat und Rechteck', 'Beide haben 24 cm Umfang. Das Quadrat hat 36 cm² Fläche. Wie gross ist das Rechteck mit 8 cm und 4 cm?', 'cm²:', 32, 'Rechne Länge mal Breite.', '8 ⋅ 4 = 32. Das ist kleiner als 36. Das Quadrat gewinnt immer.', { art: 'zusammen', z: zwei([6, 6, '36 cm²'], [8, 4, '32 cm²']) }) },
  { korb: 0, text: 'Schneidet man an einer Ecke eines Rechtecks ein kleineres Rechteck weg, bleibt der Umfang gleich lang.', grund: 'die zwei neuen Seiten sind zusammen gleich lang wie die weggefallenen', hilfe: 'Zeichne ein Rechteck von 6 cm und 4 cm. Schneide an einer Ecke ein Stück weg und fahre dem Rand nach.',
    karte: () => bk('Eine Ecke weg', 'Vorher war das Rechteck 6 cm lang und 4 cm breit, der Umfang also 20 cm. Wie lang ist er ohne die Ecke?', 'cm:', 20, 'Zähle alle Seiten zusammen: 3, 2, 3, 2, 6 und 4.', '3 + 2 + 3 + 2 + 6 + 4 = 20. Der Rand ist gleich lang. Also immer.', { art: 'umriss', ecken: ECKE_WEG, hell: [0, 1, 2, 3, 4, 5], lab: ['3', '2', '3', '2', '6', '4'].map((t, i): [number, string] => [i, t]) }) },
  { korb: 1, text: 'Zwei Rechtecke mit gleichem Umfang haben gleich grosse Flächen.', grund: 'mit 6 cm und 4 cm sind es 24 cm², mit 7 cm und 3 cm nur 21 cm²', hilfe: 'Zeichne zwei verschiedene Rechtecke mit 20 cm Umfang.',
    karte: () => bk('Gleicher Umfang', 'Beide Rechtecke haben 20 cm Umfang. Das erste hat 24 cm² Fläche. Wie gross ist das zweite mit 7 cm und 3 cm?', 'cm²:', 21, 'Rechne Länge mal Breite.', '7 ⋅ 3 = 21. Es stimmt nur bei zwei gleichen Rechtecken, also manchmal.', { art: 'zusammen', z: zwei([6, 4, '24 cm²'], [7, 3, '21 cm²']) }) },
  { korb: 1, text: 'Zwei Rechtecke mit gleich grosser Fläche haben den gleichen Umfang.', grund: 'mit 6 cm und 4 cm sind es 20 cm, mit 8 cm und 3 cm aber 22 cm', hilfe: 'Zeichne zwei verschiedene Rechtecke mit 12 cm² Fläche.',
    karte: () => bk('Gleiche Fläche', 'Beide Rechtecke haben 24 cm² Fläche. Das erste hat 20 cm Umfang. Wie lang ist der Umfang vom zweiten mit 8 cm und 3 cm?', 'cm:', 22, 'Zähle alle vier Seiten zusammen.', '8 + 3 + 8 + 3 = 22. Es stimmt nur bei gleichen Rechtecken, also manchmal.', { art: 'zusammen', z: zwei([6, 4, '20 cm'], [8, 3, '22 cm']) }) },
  { korb: 1, text: 'Hat ein Rechteck einen längeren Umfang als ein anderes, dann hat es auch die grössere Fläche.', grund: 'ein langes, schmales Rechteck kann trotzdem eine kleine Fläche haben', hilfe: 'Zeichne ein Quadrat mit 4 cm Seitenlänge und daneben ein langes, schmales Rechteck.',
    karte: () => bk('Längerer Umfang', 'Das Quadrat hat 16 cm Umfang und 16 cm² Fläche. Das Rechteck hat 20 cm Umfang, es ist 9 cm lang und 1 cm breit. Wie gross ist seine Fläche?', 'cm²:', 9, 'Rechne Länge mal Breite.', '9 ⋅ 1 = 9. Mehr Umfang, weniger Fläche. Oft ist es anders, also manchmal.', { art: 'zusammen', z: zwei([4, 4, '16 cm²'], [9, 1, '9 cm²']) }) },
  { korb: 1, text: 'Zwei Dreiecke mit gleich grosser Fläche haben gleich lange Grundseiten.', grund: 'ein breites, flaches Dreieck kann gleich gross sein wie ein schmales, hohes', hilfe: 'Zeichne ein Dreieck mit 4 cm Grundseite und 6 cm Höhe. Suche ein breiteres mit gleich grosser Fläche.',
    karte: () => bk('Zwei Dreiecke', 'Das erste Dreieck hat 12 cm² Fläche und die Grundseite 4 cm. Das zweite hat die Grundseite 8 cm und die Höhe 3 cm. Wie gross ist es?', 'cm²:', 12, 'Rechne Grundseite mal Höhe durch 2.', '8 ⋅ 3 : 2 = 12. Gleiche Fläche, andere Grundseite. Also nur manchmal.', { art: 'zusammen', z: zwei([4, 6, '12 cm²'], [8, 3, '12 cm²'], 1, true) }) },
  { korb: 2, text: 'Verdoppelt man beide Seiten eines Rechtecks, wird die Fläche doppelt so gross.', grund: 'sie wird 4-mal so gross', hilfe: 'Zeichne ein Rechteck von 4 cm und 2 cm. Verdopple dann beide Seiten.',
    karte: () => bk('Beide Seiten doppelt', 'Die Seiten sind 4 cm und 2 cm. Beide werden verdoppelt. Wie viele kleine Rechtecke passen ins grosse?', 'Anzahl:', 4, 'Es gibt zwei Reihen.', '2 ⋅ 2 = 4. Das ist bei jedem Rechteck so. Also nie.', { art: 'zusammen', z: { art: 'wachsen', b: 4, h: 2, von: [1, 1], bis: [2, 2], feld: [2, 2], lab: ['4 cm', '2 cm'], dann: ['8 cm', '4 cm'] } }) },
  { korb: 2, text: 'Ein Dreieck ist gleich gross wie ein Rechteck mit gleicher Grundseite und gleicher Höhe.', grund: 'das Dreieck ist nur halb so gross', hilfe: 'Zeichne ein Rechteck von 6 cm und 4 cm. Zeichne ein Dreieck hinein, das die ganze untere Seite hat.',
    karte: () => bk('Dreieck und Rechteck', 'Das Rechteck hat 24 cm² Fläche. Wie gross ist das Dreieck mit gleicher Grundseite und gleicher Höhe?', 'cm²:', 12, 'Vergleiche den gefärbten Teil mit dem Rest.', '24 : 2 = 12. Es ist jedes Mal halb so gross. Also nie.', { art: 'zusammen', z: { art: 'schatten', form: 'dreieck', b: 6, h: 4, x: 2, zeigt: true, lab: ['6 cm', '4 cm'] } }) },
  { korb: 2, text: 'Verdoppelt man den Radius eines Kreises, wird seine Fläche doppelt so gross.', grund: 'sie wird 4-mal so gross', hilfe: 'Vergleiche einen Kreis mit 1 cm Radius und einen mit 2 cm Radius.',
    karte: () => bk('Doppelter Radius', 'Der kleine Kreis hat 78.5 cm² Fläche, der grosse 314 cm². Wie viel mal so gross ist der grosse?', 'Mal:', 4, 'Teile die grosse Fläche durch die kleine.', '314 : 78.5 = 4. Das ist bei jedem Kreis so. Also nie.', { art: 'kreis', k: { art: 'pizzas', r: 5, R: 10, lab: ['Radius 5 cm', 'Radius 10 cm'] } }) },
  { korb: 2, text: 'Schneidet man an einer Ecke eines Rechtecks ein kleineres Rechteck weg, bleibt die Fläche gleich gross.', grund: 'ein Stück der Fläche fehlt danach', hilfe: 'Zeichne ein Rechteck auf Häuschenpapier. Schneide an einer Ecke zwei Häuschen weg.',
    karte: () => { const voll = Array.from({ length: 24 }, (_, i): Z => [i % 6, Math.floor(i / 6)]); return bk('Ein Stück fehlt', 'Das Rechteck hat 24 Kästchen. An der Ecke fallen 2 weg. Wie viele sind es noch?', 'Kästchen:', 22, 'Nimm die Kästchen an der Ecke weg.', '24 − 2 = 22. Es fehlt jedes Mal ein Stück. Also nie.', { art: 'schnipp', vorher: voll, nachher: voll.filter(([x, y]) => y > 0 || x < 4), zeigt: 'flaeche' }) } },
]
const KOERBE = ['immer', 'manchmal', 'nie']
const TIPP = ['Suche ein Beispiel, bei dem es nicht stimmt. Findest du eines?', 'Prüfe zwei ganz verschiedene Beispiele.', 'Suche ein Beispiel, bei dem es stimmt. Findest du eines?']
const teiler = (n: number) => Array.from({ length: Math.floor(Math.sqrt(n)) }, (_, i) => i + 1).filter((x) => n % x === 0).map((x): [number, number] => [n / x, x])
const urteil = (r: FRegel, l: number, b: number) => (regelStimmt(r, l, b) ? 'Hier stimmt die Behauptung.' : 'Hier stimmt die Behauptung nicht.')

const immer: FErzeuger = (s) => sammle(9700 + s, (z) => {
  const hinweis1 = 'Zeichne verschiedene Beispiele, auch ganz lange und schmale.', hinweis2 = 'Ein einziges Beispiel, das nicht passt, zeigt: Die Behauptung stimmt nicht immer.'
  if (s === 1) {
    const l = gemischt(z, BEHAUPTUNGEN).slice(0, 3)
    if (new Set(l.map((x) => x.korb)).size < 2) return null
    return {
      schluessel: l.map((x) => x.text).sort().join('|'), frage: 'Stimmt das immer, manchmal oder nie? Lege die Karten in die Körbe.',
      spiel: { art: 'wSortieren', karten: l.map((x) => ({ text: x.text })), koerbe: KOERBE, richtig: l.map((x) => x.korb), tipps: l.map((x) => TIPP[x.korb]) },
      weg: l.map((x, i) => `${i + 1}. Karte: ${KOERBE[x.korb]}, denn ${x.grund}.`).join(' '),
      hinweise: [hinweis1, hinweis2, `Beginne mit der ersten Karte. ${l[0].hilfe}`], schritte: () => l.map((x) => x.karte()),
    }
  }
  if (s === 2) {
    const mitUmfang = z() < 0.6
    if (mitUmfang) {
      const summe = von(z, 8, 24), w = von(z, 1, 3), zahl = w * (summe - w), umfang = 2 * summe, regel: FRegel = { was: 'umfang', ist: umfang, dann: '>', zahl }, gut = Math.floor(summe / 2) - (summe > 10 ? 1 : 0)
      if (zahl > (summe * summe) / 5.2 || gut <= w) return null
      return {
        schluessel: `u${summe}|${zahl}`, frage: `Jemand behauptet: «Ein Rechteck mit ${umfang} cm Umfang hat immer eine Fläche von mehr als ${zahl} cm².» Gib ein Rechteck an, bei dem das nicht stimmt.`,
        spiel: { art: 'fBeispiel', regel, ziele: ['nein'], loesung: [String(summe - 1), '1'] },
        weg: `Zum Beispiel ${summe - 1} cm und 1 cm: Der Umfang ist ${umfang} cm, die Fläche ist nur ${summe - 1} cm².`,
        hinweise: [hinweis1, hinweis2, `Länge und Breite ergeben zusammen ${summe} cm.`],
        schritte: () => [
          karte('Länge und Breite', `Der Umfang ist ${umfang} cm. Wie viel sind Länge und Breite zusammen?`, 'cm:', summe, 'Länge und Breite kommen beide zweimal vor.', `${umfang} : 2 = ${summe}. Länge und Breite sind zusammen ${summe} cm.`, zwei([summe - gut, gut, `${2 * summe} cm Umfang`], [summe - 1, 1, `${2 * summe} cm Umfang`], -1)),
          karte('Ein Beispiel', `Ein Rechteck ist ${summe - gut} cm lang und ${gut} cm breit. Wie gross ist seine Fläche?`, 'cm²:', gut * (summe - gut), 'Rechne Länge mal Breite.', `${summe - gut} ⋅ ${gut} = ${gut * (summe - gut)}. ${urteil(regel, summe - gut, gut)}`, zwei([summe - gut, gut, `${gut * (summe - gut)} cm²`], [summe - 1, 1, '?'], 0)),
          karte('Ein ganz schmales', `Dieses Rechteck ist ${summe - 1} cm lang und 1 cm breit. Wie gross ist seine Fläche?`, 'cm²:', summe - 1, 'Rechne Länge mal Breite.', `${summe - 1} ⋅ 1 = ${summe - 1}. ${urteil(regel, summe - 1, 1)}`, zwei([summe - gut, gut, `${gut * (summe - gut)} cm²`], [summe - 1, 1, `${summe - 1} cm²`])),
        ],
      }
    }
    const F = [12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60][von(z, 0, 16)], t = teiler(F), [L, B] = t[t.length - 1], [l2, b2] = t[von(z, 0, 4) && t.length > 2 ? 1 : 0], zahl = 2 * (l2 + b2), regel: FRegel = { was: 'flaeche', ist: F, dann: '<', zahl }
    if (2 * (L + B) >= zahl) return null
    return {
      schluessel: `f${F}|${zahl}`, frage: `Jemand behauptet: «Ein Rechteck mit ${F} cm² Fläche hat immer einen Umfang von weniger als ${zahl} cm.» Gib ein Rechteck an, bei dem das nicht stimmt.`,
      spiel: { art: 'fBeispiel', regel, ziele: ['nein'], loesung: [String(F), '1'] },
      weg: `Zum Beispiel ${F} cm und 1 cm: Die Fläche ist ${F} cm², und der Umfang ist ${2 * F + 2} cm.`,
      hinweise: [hinweis1, hinweis2, `Länge mal Breite ergibt ${F}.`],
      schritte: () => [
        karte('Ein Beispiel', `Ein Rechteck ist ${L} cm lang und ${B} cm breit. Seine Fläche ist ${F} cm². Wie lang ist sein Umfang?`, 'cm:', 2 * (L + B), 'Zähle alle vier Seiten zusammen.', `${L} + ${B} + ${L} + ${B} = ${2 * (L + B)}. ${urteil(regel, L, B)}`, zwei([L, B, `${2 * (L + B)} cm`], [F, 1, '?'], 0)),
        karte('Ein ganz schmales', `Dieses Rechteck ist 1 cm breit und hat auch ${F} cm² Fläche. Wie lang ist es?`, 'cm:', F, `Welche Zahl mal 1 ergibt ${F}?`, `${F} ⋅ 1 = ${F}. Es ist ${F} cm lang.`, zwei([L, B, `${2 * (L + B)} cm`], [F, 1, '?'], -1)),
        karte('Sein Umfang', `Es ist ${F} cm lang und 1 cm breit. Wie lang ist sein Umfang?`, 'cm:', 2 * F + 2, 'Zähle alle vier Seiten zusammen.', `${F} + 1 + ${F} + 1 = ${2 * F + 2}. ${urteil(regel, F, 1)}`, zwei([L, B, `${2 * (L + B)} cm`], [F, 1, `${2 * F + 2} cm`])),
      ],
    }
  }
  const f = z() < 0.65 ? 2 : 3, q = f * f, l = von(z, 3, 9), b = von(z, 2, l - 1), vonU = z() < 0.5, u = 2 * (l + b), F = l * b
  const regel: FRegel = vonU ? { was: 'umfang', ist: f * u, dann: '=', zahl: q * F } : { was: 'flaeche', ist: q * F, dann: '=', zahl: f * u }
  const nein: Z = vonU ? [f * l + 1, f * b - 1] : [q * l, b], ja: Z = [f * l, f * b], lang = f === 2 ? 'doppelt' : '3-mal'
  const wert = ([x, y]: Z) => (vonU ? x * y : 2 * (x + y)), e = vonU ? 'cm²' : 'cm', rechne = ([x, y]: Z) => (vonU ? `${x} ⋅ ${y} = ${x * y}` : `${x} + ${y} + ${x} + ${y} = ${2 * (x + y)}`), ziel = regel.zahl
  const frageTeil = vonU ? 'Wie gross ist die Fläche?' : 'Wie lang ist der Umfang?', tipp = vonU ? 'Rechne Länge mal Breite.' : 'Zähle alle vier Seiten zusammen.', bild = (hell: number) => zwei([...ja, hell < 0 ? '?' : `${wert(ja)} ${e}`], [...nein, hell < 1 ? '?' : `${wert(nein)} ${e}`], hell)
  return {
    schluessel: `${l}|${b}|${f}|${vonU}`,
    frage: `Ein Rechteck ist ${l} cm lang und ${b} cm breit. Jemand behauptet: ${vonU ? `«Ist der Umfang ${lang} so lang, dann ist die Fläche ${q}-mal so gross.» Gib ein Rechteck mit ${f === 2 ? 'doppeltem Umfang' : '3-mal so langem Umfang'} an` : `«Ist die Fläche ${q}-mal so gross, dann ist der Umfang ${lang} so lang.» Gib ein Rechteck mit ${q}-mal so grosser Fläche an`}, bei dem das stimmt, und eines, bei dem es nicht stimmt.`,
    spiel: { art: 'fBeispiel', regel, ziele: ['ja', 'nein'], loesung: [...ja, ...nein].map(String) },
    weg: `Stimmt: ${ja[0]} cm und ${ja[1]} cm, denn ${rechne(ja)}. Stimmt nicht: zum Beispiel ${nein[0]} cm und ${nein[1]} cm, denn ${rechne(nein)}. ${vonU ? `${q}-mal so gross` : `${f === 2 ? 'Doppelt' : '3-mal'} so lang`} wären ${ziel} ${e}.`,
    hinweise: [hinweis1, hinweis2, vonU ? `Länge und Breite ergeben zusammen ${f * (l + b)} cm.` : `Länge mal Breite ergibt ${q * F}.`],
    schritte: () => [
      vonU ? karte('Was muss gelten?', `Das erste Rechteck hat ${F} cm² Fläche. Wie viel ist ${q}-mal so gross?`, 'cm²:', ziel, `Rechne ${q} ⋅ ${F}.`, `${q} ⋅ ${F} = ${ziel}. Wenn die Behauptung stimmt, sind es ${ziel} cm².`, zwei([l, b, `${F} cm²`], [...ja, '?'], -1))
        : karte('Was muss gelten?', `Das erste Rechteck hat ${u} cm Umfang. Wie viel ist ${lang} so lang?`, 'cm:', ziel, `Rechne ${f} ⋅ ${u}.`, `${f} ⋅ ${u} = ${ziel}. Wenn die Behauptung stimmt, sind es ${ziel} cm.`, zwei([l, b, `${u} cm`], [...ja, '?'], -1)),
      karte('Ein Beispiel', `Beide Seiten werden ${VERBT[f]}: ${ja[0]} cm und ${ja[1]} cm. ${frageTeil}`, `${e}:`, wert(ja), tipp, `${rechne(ja)}. ${urteil(regel, ...ja)}`, bild(0)),
      karte('Ein anderes Beispiel', `${vonU ? `Auch dieses Rechteck hat ${f * u} cm Umfang` : `Auch dieses Rechteck hat ${q * F} cm² Fläche`}: ${nein[0]} cm und ${nein[1]} cm. ${frageTeil}`, `${e}:`, wert(nein), tipp, `${rechne(nein)}. ${urteil(regel, ...nein)}`, bild(1)),
    ],
  }
})

/* ═══════ 4. Schattenflächen ═══════ */
const schatten: FErzeuger = (s) => sammle(9800 + s, (z) => {
  const hinweis1 = 'Kannst du die gefärbte Fläche mit einer Figur vergleichen, die du schon kennst?', halb = 'Ein Dreieck ist halb so gross wie das Rechteck mit gleicher Grundseite und gleicher Höhe.'
  if (s < 3) {
    const quadrat = s === 2 && z() < 0.5, b = von(z, s === 1 ? 4 : 6, 16), h = quadrat ? b : von(z, 3, 12), ganz = b * h, wert = ganz / 2, lab: [string, string] = [cm(b), cm(h)]
    if (ganz % 2 || (!quadrat && b === h) || b > 3 * h) return null
    const x = von(z, 1, b - 1), y = von(z, 1, h - 1), seitlich = z() < 0.5, form = s === 1 ? 'dreieck' as const : 'punkt' as const
    if (s === 2 && (Math.abs(x - b / 2) < 0.6 || Math.abs(y - h / 2) < 0.6 || x < b / 5 || x > (4 * b) / 5 || y < h / 4 || y > (3 * h) / 4)) return null
    const bild = (zeigt = false): FZusammen => ({ art: 'schatten', form, b, h, x, ...(s === 2 ? { y, seitlich } : {}), ...(zeigt ? { zeigt } : {}), lab }), name = quadrat ? 'Quadrat' : 'Rechteck'
    const erste = karte(`Das ganze ${name}`, `Das ${name} ist ${b} cm lang und ${h} cm breit. Wie gross ist es?`, 'cm²:', ganz, 'Rechne Länge mal Breite.', `${b} ⋅ ${h} = ${ganz}. Das ganze ${name} hat ${ganz} cm².`, bild())
    if (s === 1) return {
      schluessel: `${b}|${h}`, frage: `In einem Rechteck von ${b} cm und ${h} cm liegt ein gefärbtes Dreieck. Es hat die ganze untere Seite, und seine Spitze liegt auf der oberen Seite. Wie gross ist das Dreieck?`,
      spiel: { art: 'fRechnen', zusammen: bild(), felder: [{ name: 'Dreieck', wert, einheit: 'cm²' }], tipps: [''], tipp: 'Zeichne von der Spitze eine Linie senkrecht nach unten. Vergleiche dann in jedem Teil die zwei Dreiecke.', fehler: einzeln(wert, [[ganz, 'Das ist das ganze Rechteck. Gefärbt ist nur ein Teil davon.'], [2 * (b + h), 'Das ist der Umfang des Rechtecks. Gesucht ist die Fläche des Dreiecks.'], [ganz / 4, 'Du hast zu oft halbiert.'], [b + h, 'Du hast die Seiten zusammengezählt. Gesucht ist eine Fläche.']]) },
      weg: `Das Rechteck: ${b} ⋅ ${h} = ${ganz}. Das Dreieck ist halb so gross: ${ganz} : 2 = ${wert}. Es hat ${wert} cm².`,
      hinweise: [hinweis1, halb, `Das Rechteck hat ${ganz} cm².`],
      schritte: () => [erste, karte('Gleich grosse Zwillinge', `Zu jedem gefärbten Teil gibt es im Rechteck einen gleich grossen Zwilling. Das Rechteck hat ${ganz} cm². Wie gross ist das gefärbte Dreieck?`, 'cm²:', wert, 'Der gefärbte Teil und der Rest sind gleich gross.', `${ganz} : 2 = ${wert}. Das Dreieck hat ${wert} cm².`, bild(true))],
    }
    return {
      schluessel: `${b}|${h}`, frage: `In einem ${quadrat ? `Quadrat mit ${b} cm Seitenlänge` : `Rechteck von ${b} cm und ${h} cm`} ist ein Punkt mit allen vier Ecken verbunden. Zwei gegenüberliegende Dreiecke sind gefärbt. Wie gross ist die gefärbte Fläche?`,
      spiel: { art: 'fRechnen', zusammen: bild(), felder: [{ name: 'Gefärbt', wert, einheit: 'cm²' }], tipps: [''], tipp: `Ziehe durch den Punkt eine Linie, die das ${name} in zwei Rechtecke teilt. In jedem liegt ein gefärbtes Dreieck.`, fehler: einzeln(wert, [[ganz, `Das ist das ganze ${name}. Gefärbt sind nur zwei Dreiecke.`], [ganz / 4, 'Du hast so gerechnet, als wäre nur ein Dreieck gefärbt.'], [2 * (b + h), 'Das ist der Umfang. Gesucht ist die gefärbte Fläche.']]) },
      weg: `Eine Linie durch den Punkt teilt das ${name} in zwei Rechtecke. In jedem ist genau die Hälfte gefärbt. ${b} ⋅ ${h} = ${ganz}, ${ganz} : 2 = ${wert}. Gefärbt sind ${wert} cm².`,
      hinweise: [hinweis1, halb, `Zusammen sind die Höhen der beiden Dreiecke ${seitlich ? b : h} cm lang.`],
      schritte: () => [erste, karte('Zwei Rechtecke', `Eine Linie durch den Punkt teilt das ${name} in zwei Rechtecke. In jedem ist die Hälfte gefärbt. Wie gross ist die gefärbte Fläche zusammen?`, 'cm²:', wert, `Zusammen ist es die Hälfte von ${ganz}.`, `${ganz} : 2 = ${wert}. Es kommt nicht darauf an, wo der Punkt liegt.`, bild(true))],
    }
  }
  const viertel = z() < 0.6, r = von(z, 2, 24), a = 2 * r, ganz = viertel ? a * a : a * r, kreis = glatt(r * r * PI), weg = viertel ? kreis : glatt(kreis / 2), wert = glatt(ganz - weg), lab: [string, string] = [cm(a), cm(viertel ? a : r)]
  const bild = (zeigt = false): FZusammen => ({ art: 'schatten', form: viertel ? 'viertel' : 'halbkreis', b: a, h: viertel ? a : r, ...(zeigt ? { zeigt } : {}), lab }), name = viertel ? 'Quadrat' : 'Rechteck', mit = (k: ErkKarte): ErkKarte => ({ ...k, auch: kreisZahlen(Number(k.richtig), (Number(k.richtig) * Math.PI) / PI).map(String) })
  return {
    schluessel: `${viertel}|${r}`, frage: `${viertel ? `In den Ecken eines Quadrats mit ${a} cm Seitenlänge liegen vier Viertelkreise mit einem Radius von ${r} cm. Gefärbt ist der Rest in der Mitte.` : `In einem Rechteck von ${a} cm und ${r} cm liegt ein Halbkreis mit einem Radius von ${r} cm. Gefärbt ist der Rest in den Ecken.`} Wie gross ist er? Rechne mit π\u00a0≈\u00a03.14.`,
    spiel: { art: 'fRechnen', zusammen: bild(), felder: [{ name: 'Rest', wert, einheit: 'cm²', genau: ganz - (weg * Math.PI) / PI }], tipps: [''], tipp: `Berechne zuerst das ganze ${name}. Was musst du davon wegnehmen?`, fehler: einzeln(wert, viertel
      ? [[kreis, 'Das sind die vier Viertelkreise. Gefärbt ist der Rest.'], [glatt(ganz - kreis / 4), 'Du hast nur einen Viertelkreis weggenommen.'], [ganz, 'Das ist das ganze Quadrat. Die Viertelkreise gehören nicht zum Rest.'], [glatt(kreis / 4), 'Das ist nur ein Viertelkreis. Gefärbt ist der Rest.']]
      : [[weg, 'Das ist der Halbkreis. Gefärbt ist der Rest.'], [kreis, 'Das ist ein ganzer Kreis. Im Bild liegt nur ein halber.'], [ganz, 'Das ist das ganze Rechteck. Der Halbkreis gehört nicht zum Rest.']]) },
    weg: `Das ${name}: ${a} ⋅ ${viertel ? a : r} = ${ganz}. ${viertel ? 'Die vier Viertelkreise sind zusammen ein ganzer Kreis' : 'Der ganze Kreis'}: ${r} ⋅ ${r} ⋅ 3.14 = ${kreis}. ${viertel ? '' : `Der Halbkreis: ${kreis} : 2 = ${weg}. `}Rest: ${ganz} − ${weg} = ${wert}. Er ist ${wert} cm² gross.`,
    hinweise: [hinweis1, viertel ? 'Setze die Viertelkreise zusammen. Nimm sie dann vom Quadrat weg.' : 'Der Halbkreis ist halb so gross wie der ganze Kreis. Nimm ihn vom Rechteck weg.', viertel ? `Die vier Viertelkreise ergeben einen ganzen Kreis mit einem Radius von ${r} cm.` : `Das Rechteck hat ${ganz} cm².`],
    schritte: () => [
      karte(`Das ganze ${name}`, `Das ${name} ist ${a} cm lang und ${viertel ? a : r} cm breit. Wie gross ist es?`, 'cm²:', ganz, 'Rechne Länge mal Breite.', `${a} ⋅ ${viertel ? a : r} = ${ganz}. Das ganze ${name} hat ${ganz} cm².`, bild()),
      viertel ? mit(karte('Ein ganzer Kreis', `Die vier Viertelkreise rücken zu einem ganzen Kreis zusammen. Sein Radius ist ${r} cm. Wie gross ist er? Rechne mit 3.14.`, 'cm²:', kreis, 'Rechne Radius mal Radius mal 3.14.', `${r} ⋅ ${r} ⋅ 3.14 = ${kreis}. Das sind alle vier Viertel zusammen.`, bild(true)))
        : mit(karte('Der ganze Kreis', `Zum Halbkreis gehört ein ganzer Kreis mit ${r} cm Radius. Wie gross ist der ganze Kreis? Rechne mit 3.14.`, 'cm²:', kreis, 'Rechne Radius mal Radius mal 3.14.', `${r} ⋅ ${r} ⋅ 3.14 = ${kreis}. Der ganze Kreis hat ${kreis} cm².`, bild(true))),
      ...(viertel ? [] : [mit(karte('Der Halbkreis', `Der ganze Kreis hat ${kreis} cm². Wie gross ist der Halbkreis?`, 'cm²:', weg, 'Teile den Kreis in zwei gleiche Teile.', `${kreis} : 2 = ${weg}. Der Halbkreis hat ${weg} cm².`, bild()))]),
    ],
  }
})

export const FLAECHEN7: Record<string, FErzeuger> = { 'flaechen7-gehege': gehege, 'flaechen7-doppelt': doppelt, 'flaechen7-immer': immer, 'flaechen7-schatten': schatten }
