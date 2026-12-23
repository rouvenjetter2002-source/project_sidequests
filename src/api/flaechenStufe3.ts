/* «Flächen und Umfang», Level 3: Zusammengesetzte Figuren (docs/STUFENPLAN-FLAECHEN.md). */
import { von } from './grundStufe1'
import { fehler, sammle, zk, type FErzeuger, type Zufall } from './flaechenBau'
import { alsText, aussen, ecken, hatLoch, randStuecke, rechteck, umfang, verbunden, type FTeppich, type Z } from './flaechenFigur'
import type { FlaechenSpiel } from './flaechenSpiel'
import type { ErkKarte } from './erklaerungKarte'

const waehle = <T,>(z: Zufall, l: readonly T[]): T => l[von(z, 0, l.length - 1)]
type Fehler = Extract<FlaechenSpiel, { art: 'fRechnen' }>['fehler']
/** Typische Fehler mit einer Zahl: nie die Lösung selbst und jede Zahl nur einmal */
const einzeln = (wert: number, l: [number, string][]): Fehler => fehler(wert, l).map((f) => ({ werte: [f.wert], text: f.text }))
const cm = (n: number) => `${n} cm`

/* ═══════ 1. Schnitt setzen ═══════ */
const DOPPELT = 'Ein Teil ist doppelt gezählt. Schau, wo dein Schnitt liegt.'
const VOLL = 'So gross wäre das volle Rechteck. An der Ecke fehlt aber ein Stück.'
const flaechenKarte = (titel: string, wo: string, teile: FTeppich[], hell: number): ErkKarte => {
  const t = teile[hell]
  return zk(titel, `${hell ? '' : 'Ein Schnitt trennt die Figur in Rechtecke. '}${wo} ist ${t.b} cm breit und ${t.h} cm hoch. Wie gross ist seine Fläche?`, 'cm²:', t.b * t.h, 'Rechne Breite mal Höhe.', `${t.b} ⋅ ${t.h} = ${t.b * t.h}. Das sind ${t.b * t.h} cm².`, { art: 'stuecke', teile, hell, auf: hell > 0 })
}
/** Der andere Weg: auffüllen und wieder wegnehmen */
const ergaenzen = (b: number, h: number, teile: FTeppich[], loch: FTeppich): ErkKarte[] => [
  zk('Es geht auch anders', `Fülle die Figur zu einem vollen Rechteck auf. Es ist ${b} cm breit und ${h} cm hoch. Wie gross ist seine Fläche?`, 'cm²:', b * h, 'Rechne Breite mal Höhe.', `${b} ⋅ ${h} = ${b * h}. Das volle Rechteck hat ${b * h} cm².`, { art: 'stuecke', teile: [...teile, loch], hell: teile.length, flug: 'herein' }),
  zk('Wieder wegnehmen', `Das zusätzliche Stück ist ${loch.b} cm breit und ${loch.h} cm hoch. Wie gross ist seine Fläche?`, 'cm²:', loch.b * loch.h, 'Rechne Breite mal Höhe.', `${loch.b} ⋅ ${loch.h} = ${loch.b * loch.h}. Dieses Stück nimmst du vom vollen Rechteck weg.`, { art: 'stuecke', teile: [...teile, loch], hell: teile.length, flug: 'weg' }),
]
const schnitt: FErzeuger = (s) => sammle(7900 + s, (z) => {
  const frage = 'Schneide die Figur in Rechtecke. Wie gross ist ihre Fläche?'
  const hinweise = (b: number, u: number): [string, string, string] => ['Wo kannst du schneiden, damit nur Rechtecke entstehen?', 'Berechne jedes Rechteck einzeln. Zähle die Flächen dann zusammen.', `Das untere Rechteck ist ${b} cm breit und ${u} cm hoch.`]
  if (s === 2) {
    /* U-Figur: links und rechts ein Arm, unten verbunden */
    const l = von(z, 2, 4), w = von(z, 3, 4), r = von(z, 2, 4), b = l + w + r, h = von(z, 5, 8), t = von(z, 3, h - 2), u = h - t
    if (b > 11) return null
    const figur = rechteck(b, h, (x, y) => x >= l && x < l + w && y < t), wert = b * h - w * t
    const e = ecken(figur), an = (x: number, y: number) => e.findIndex((p) => p[0] === x && p[1] === y)
    const teile: FTeppich[] = [{ x: 0, y: t, b, h: u }, { x: 0, y: 0, b: l, h: t }, { x: l + w, y: 0, b: r, h: t }], loch = { x: l, y: 0, b: w, h: t }
    return {
      schluessel: [b, h, t, w, Math.min(l, r)].join(), frage,
      spiel: { art: 'fSchnitt', figur, netz: false, lab: [[an(0, 0), cm(l)], [an(l, 0), cm(t)], [an(l, t), cm(w)], [an(l + w, 0), cm(r)], [aussen(e, 'unten'), cm(b)], [aussen(e, 'links'), cm(h)]], loesung: `h,${t},0,${l};h,${t},${l + w},${b}`, wert, tipp: 'Berechne jedes Rechteck einzeln und zähle dann alle zusammen.', fehler: fehler(wert, [[b * h, 'So gross wäre das volle Rechteck. In der Mitte fehlt aber ein Stück.'], [b * u + (l + r) * h, DOPPELT], [b * u + l * t, 'Ein Rechteck fehlt noch. Zähle deine Stücke.'], [b * u + r * t, 'Ein Rechteck fehlt noch. Zähle deine Stücke.'], [umfang(figur), 'Das ist der Umfang. Gesucht ist die Fläche.']]) },
      weg: `Unten: ${b} ⋅ ${u} = ${b * u}. Links: ${l} ⋅ ${t} = ${l * t}. Rechts: ${r} ⋅ ${t} = ${r * t}. Zusammen: ${b * u} + ${l * t} + ${r * t} = ${wert}. Die Fläche ist ${wert} cm².`,
      hinweise: hinweise(b, u),
      schritte: () => [flaechenKarte('Das untere Rechteck', 'Das untere Rechteck', teile, 0), flaechenKarte('Das linke Rechteck', 'Das linke Rechteck', teile, 1), flaechenKarte('Das rechte Rechteck', 'Das rechte Rechteck', teile, 2), ...ergaenzen(b, h, teile, loch)],
    }
  }
  /* L-Figur: unten ganz, oben ein kürzeres Stück links oder rechts */
  const b = von(z, s === 1 ? 5 : 8, s === 1 ? 9 : 12), h = von(z, s === 1 ? 4 : 6, s === 1 ? 6 : 8), u = von(z, 2, h - 2), o = h - u, k = von(z, 2, b - 2), links = z() < 0.5
  if (s === 3 && (o < 3 || k < 3 || o === u)) return null
  const x0 = links ? 0 : b - k, figur = rechteck(b, h, (x, y) => y < o && (x < x0 || x >= x0 + k)), wert = b * u + k * o, e = ecken(figur)
  const teile: FTeppich[] = [{ x: 0, y: o, b, h: u }, { x: x0, y: 0, b: k, h: o }], loch = { x: links ? k : 0, y: 0, b: b - k, h: o }
  const oben = e.findIndex((p, i) => p[1] === 0 && e[(i + 1) % e.length][1] === 0)
  return {
    schluessel: [b, h, u, k].join(), frage,
    spiel: { art: 'fSchnitt', figur, netz: s === 1, lab: [[oben, cm(k)], [aussen(e, links ? 'rechts' : 'links'), cm(u)], [aussen(e, 'unten'), cm(b)], [aussen(e, links ? 'links' : 'rechts'), cm(h)]], loesung: `h,${o},${x0},${x0 + k}`, wert, tipp: 'Berechne jedes Rechteck einzeln und zähle dann alle zusammen.', fehler: fehler(wert, [[b * h, VOLL], [b * u + k * h, s === 3 ? `Die ${h} cm sind die ganze Höhe. Das obere Stück ist weniger hoch.` : DOPPELT], [umfang(figur), 'Das ist der Umfang. Gesucht ist die Fläche.'], [b * u, 'Das ist erst ein Rechteck. Das andere fehlt noch.'], [k * o, 'Das ist erst ein Rechteck. Das andere fehlt noch.']]) },
    weg: `${s === 3 ? `Das obere Rechteck ist ${h} − ${u} = ${o} cm hoch. ` : ''}Unten: ${b} ⋅ ${u} = ${b * u}. Oben: ${k} ⋅ ${o} = ${k * o}. Zusammen: ${b * u} + ${k * o} = ${wert}. Die Fläche ist ${wert} cm².`,
    hinweise: hinweise(b, u),
    schritte: () => [
      ...(s === 3 ? [zk('Die fehlende Seite', `Die ganze Figur ist ${h} cm hoch. Das untere Rechteck ist ${u} cm hoch. Wie hoch ist das obere Rechteck?`, 'cm:', o, `Wie viel fehlt von ${u} bis ${h}?`, `${h} − ${u} = ${o}. Das obere Rechteck ist ${o} cm hoch.`, { art: 'umriss', ecken: e, hell: [aussen(e, links ? 'links' : 'rechts')], lab: [[aussen(e, links ? 'links' : 'rechts'), cm(h)], [aussen(e, links ? 'rechts' : 'links'), cm(u)]] })] : []),
      flaechenKarte('Das untere Rechteck', 'Das untere Rechteck', teile, 0), flaechenKarte('Das obere Rechteck', 'Das obere Rechteck', teile, 1),
      ...(s === 1 ? ergaenzen(b, h, teile, loch) : []),
    ],
  }
})

/* ═══════ 2. Rahmen und Wege ═══════ */
/** Rechteckige Orte mit einem Weg rundherum: ein …, des …, auf dem … */
const ORTE: [string, string, string][] = [['Ein Beet', 'des Beets', 'Auf dem Beet'], ['Ein Teich', 'des Teichs', 'Im Teich'], ['Ein Rasen', 'des Rasens', 'Auf dem Rasen'], ['Ein Spielfeld', 'des Spielfelds', 'Auf dem Spielfeld'], ['Ein Sandkasten', 'des Sandkastens', 'Im Sandkasten']]
const rahmen: FErzeuger = (s) => sammle(8000 + s, (z) => {
  const w = von(z, 1, 3)
  if (s === 3) {
    const a = von(z, 3, 10), g = a + 2 * w, weg = g * g - a * a
    if (g > 14) return null
    return {
      schluessel: `${a}|${w}`,
      frage: `Ein quadratisches Becken hat ${a} m lange Seiten. Der Weg rundherum ist überall gleich breit und hat eine Fläche von ${weg} m². Wie breit ist der Weg?`,
      spiel: { art: 'fRechnen', felder: [{ name: 'Breite', wert: w, einheit: 'm' }], tipps: [''], tipp: 'Wie gross sind Becken und Weg zusammen? Suche dazu die Seite des grossen Quadrats.', fehler: einzeln(w, [[2 * w, 'So viel länger ist das grosse Quadrat. Der Weg liegt aber auf beiden Seiten.'], [g, 'So lang ist das grosse Quadrat. Gesucht ist die Breite des Wegs.']]) },
      weg: `Becken: ${a} ⋅ ${a} = ${a * a}. Zusammen: ${a * a} + ${weg} = ${g * g}. Das grosse Quadrat hat ${g} m lange Seiten, denn ${g} ⋅ ${g} = ${g * g}. ${g} − ${a} = ${2 * w} und ${2 * w} : 2 = ${w}. Der Weg ist ${w} m breit.`,
      hinweise: ['Welche zwei Quadrate erkennst du?', 'Becken und Weg ergeben zusammen ein grosses Quadrat.', `Das Becken ist ${a * a} m² gross.`],
      schritte: () => [
        zk('Nur das Becken', `Das Becken ist ein Quadrat mit ${a} m langen Seiten. Wie gross ist seine Fläche?`, 'm²:', a * a, 'Rechne Seite mal Seite.', `${a} ⋅ ${a} = ${a * a}. Das Becken hat ${a * a} m².`, { art: 'rahmen', b: a, h: a, w, hell: 'innen', waechst: true, lab: [`${a} m`, `${a} m`] }),
        zk('Becken und Weg', `Der Weg hat ${weg} m². Wie gross sind Becken und Weg zusammen?`, 'm²:', g * g, 'Zähle die Fläche des Wegs zur Fläche des Beckens dazu.', `${a * a} + ${weg} = ${g * g}. Zusammen ist es wieder ein Quadrat.`, { art: 'rahmen', b: a, h: a, w, hell: 'alles' }),
        zk('Das grosse Quadrat', `Das grosse Quadrat hat ${g * g} m². Wie lang ist eine Seite?`, 'Meter:', g, `Welche Zahl mal sich selbst ergibt ${g * g}?`, `${g} ⋅ ${g} = ${g * g}. Eine Seite ist ${g} m lang. Darin liegt der Weg zweimal.`, { art: 'rahmen', b: a, h: a, w, hell: 'alles' }),
      ],
    }
  }
  if (s === 1) {
    const b = von(z, 7, 14), h = von(z, 6, 11), ib = b - 2 * w, ih = h - 2 * w, wert = b * h - ib * ih, ding = waehle(z, ['Bilderrahmen', 'Spiegelrahmen'])
    if (ib < 4 || ih < 3 || b <= h) return null
    return {
      schluessel: `${b}|${h}|${w}`,
      frage: `Ein ${ding} ist aussen ${b} cm lang und ${h} cm breit. Die Öffnung ist ${ib} cm lang und ${ih} cm breit. Wie gross ist die Fläche des Rahmens?`,
      spiel: { art: 'fRechnen', plan: { b, h, tb: cm(b), th: cm(h), loch: { b: ib, h: ih, tb: cm(ib), th: cm(ih) } }, felder: [{ name: 'Fläche', wert, einheit: 'cm²' }], tipps: [''], tipp: 'Rechne die grosse Fläche minus die Fläche der Öffnung.', fehler: einzeln(wert, [[b * h, 'Das ist die Fläche mit der Öffnung. In der Öffnung ist aber kein Rahmen.'], [ib * ih, 'Das ist die Fläche der Öffnung. Gesucht ist der Rahmen darum herum.'], [2 * (b + h), 'Das ist der Umfang des Rahmens. Gesucht ist seine Fläche.']]) },
      weg: `Alles: ${b} ⋅ ${h} = ${b * h}. Öffnung: ${ib} ⋅ ${ih} = ${ib * ih}. ${b * h} − ${ib * ih} = ${wert}. Der Rahmen hat eine Fläche von ${wert} cm².`,
      hinweise: ['Welche zwei Rechtecke erkennst du?', 'Rechne die grosse Fläche minus die kleine Fläche.', `Die Öffnung ist ${ib * ih} cm² gross.`],
      schritte: () => [
        zk('Alles zusammen', `Der Rahmen mit der Öffnung ist ${b} cm lang und ${h} cm breit. Wie gross ist die ganze Fläche?`, 'cm²:', b * h, 'Rechne Länge mal Breite.', `${b} ⋅ ${h} = ${b * h}. Darin steckt aber auch die Öffnung.`, { art: 'rahmen', b: ib, h: ih, w, hell: 'alles' }),
        zk('Die Öffnung', `Die Öffnung ist ${ib} cm lang und ${ih} cm breit. Wie gross ist ihre Fläche?`, 'cm²:', ib * ih, 'Rechne Länge mal Breite.', `${ib} ⋅ ${ih} = ${ib * ih}. Dieses Stück nimmst du von der ganzen Fläche weg.`, { art: 'rahmen', b: ib, h: ih, w, hell: 'innen' }),
      ],
    }
  }
  const b = von(z, 5, 14), h = von(z, 3, 9), gb = b + 2 * w, gh = h + 2 * w, wert = gb * gh - b * h, [ort, des, auf] = waehle(z, ORTE)
  if (b <= h) return null
  return {
    schluessel: `${b}|${h}|${w}`,
    frage: `${ort} ist ${b} m lang und ${h} m breit. Rundherum führt ein Weg, der ${w} m breit ist. Wie gross ist die Fläche des Wegs?`,
    spiel: { art: 'fRechnen', felder: [{ name: 'Fläche', wert, einheit: 'm²' }], tipps: [''], tipp: 'Rechne zuerst aus, wie lang und wie breit alles zusammen mit dem Weg ist.', fehler: einzeln(wert, [[gb * gh, `Das ist die ganze Fläche. ${auf} ist aber kein Weg.`], [(b + w) * (h + w) - b * h, `Der Weg liegt auf beiden Seiten ${des}, nicht nur auf einer.`], [2 * (b + h) * w, 'Du hast den Weg den Seiten entlang gezählt. Die vier Ecken fehlen noch.'], [b * h, `Das ist die Fläche ${des}. Gesucht ist die Fläche des Wegs.`]]) },
    weg: `Mit dem Weg ist alles ${b} + ${2 * w} = ${gb} m lang und ${h} + ${2 * w} = ${gh} m breit. ${gb} ⋅ ${gh} = ${gb * gh}. ${b} ⋅ ${h} = ${b * h}. ${gb * gh} − ${b * h} = ${wert}. Der Weg hat eine Fläche von ${wert} m².`,
    hinweise: ['Welche zwei Rechtecke erkennst du?', 'Rechne die grosse Fläche minus die kleine Fläche.', `Mit dem Weg ist alles ${gb} m lang.`],
    schritte: () => [
      zk('Länge mit Weg', `Innen sind es ${b} m. Der Weg ist ${w} m breit und liegt links und rechts. Wie lang ist alles zusammen?`, 'Meter:', gb, `Der Weg kommt zweimal dazu, auf jeder Seite ${w} m.`, `${b} + ${w} + ${w} = ${gb}. Alles zusammen ist ${gb} m lang.`, { art: 'rahmen', b, h, w, hell: 'innen', waechst: true, lab: [`${b} m`, `${h} m`] }),
      zk('Breite mit Weg', `In der anderen Richtung sind es innen ${h} m. Wie breit ist alles zusammen mit dem Weg?`, 'Meter:', gh, `Auch hier kommt der Weg zweimal dazu, auf jeder Seite ${w} m.`, `${h} + ${w} + ${w} = ${gh}. Alles zusammen ist ${gh} m breit.`, { art: 'rahmen', b, h, w, hell: 'innen', lab: [`${b} m`, `${h} m`] }),
      zk('Die grosse Fläche', `Alles zusammen ist ${gb} m lang und ${gh} m breit. Wie gross ist diese Fläche?`, 'm²:', gb * gh, 'Rechne Länge mal Breite.', `${gb} ⋅ ${gh} = ${gb * gh}. Darin steckt auch das Stück ohne Weg.`, { art: 'rahmen', b, h, w, hell: 'alles' }),
      zk('Die kleine Fläche', `Das Stück ohne Weg ist ${b} m lang und ${h} m breit. Wie gross ist es?`, 'm²:', b * h, 'Rechne Länge mal Breite.', `${b} ⋅ ${h} = ${b * h}. Dieses Stück nimmst du von der grossen Fläche weg.`, { art: 'rahmen', b, h, w, hell: 'innen' }),
    ],
  }
})

/* ═══════ 3. Treppenfigur ═══════ */
/** Zerlegt n in so viele Stücke, jedes mindestens 1 */
function zerlegt(z: Zufall, n: number, teile: number): number[] {
  const r = Array.from({ length: teile }, () => 1)
  for (let i = teile; i < n; i++) r[von(z, 0, teile - 1)]++
  return r
}
/** Rechteck mit Einschnitt oben: ab x, w breit, t tief. Seite 1 führt hinein, Seite 3 wieder hinaus */
const mitEinschnitt = (b: number, h: number, x: number, w: number, t: number): Z[] => [[0, 0], [x, 0], [x, t], [x + w, t], [x + w, 0], [b, 0], [b, h], [0, h]]
const treppe: FErzeuger = (s) => sammle(8100 + s, (z) => {
  const tipp = 'Fahre in Gedanken einmal um die Figur. Zähle jede Seite.'
  if (s === 1) {
    const n = von(z, 3, 4), b = von(z, 6, 12), h = von(z, 4, 8), hoch = zerlegt(z, h, n), breit = zerlegt(z, b, n), rechts = z() < 0.5, u = 2 * (b + h)
    if (b === h) return null
    /* Höhe jeder Spalte: Die Treppe steigt nach rechts, gespiegelt nach links */
    const spalte = breit.flatMap((k, i) => Array.from({ length: k }, () => hoch.slice(0, i + 1).reduce((p, q) => p + q, 0)))
    if (!rechts) spalte.reverse()
    const e = ecken(rechteck(b, h, (x, y) => y < h - spalte[x]))
    return {
      schluessel: `${b}|${h}`,
      frage: `Die Treppe ist ${b} cm breit und ${h} cm hoch. Wie gross ist ihr Umfang?`,
      spiel: { art: 'fRechnen', skizze: { ecken: e, lab: [[aussen(e, 'unten'), cm(b)], [aussen(e, rechts ? 'rechts' : 'links'), cm(h)]] }, felder: [{ name: 'Umfang', wert: u, einheit: 'cm' }], tipps: [''], tipp, fehler: einzeln(u, [[b + h, 'Das ist erst der halbe Weg. Auch die Stufen gehören zum Rand.'], [b * h, 'Das ist die Fläche des ganzen Rechtecks. Gesucht ist der Umfang.']]) },
      weg: `Die waagrechten Stufen sind zusammen ${b} cm lang, die senkrechten zusammen ${h} cm. ${b} + ${h} + ${b} + ${h} = ${u}. Der Umfang ist ${u} cm.`,
      hinweise: ['Fahre mit dem Finger einmal um die Figur. Welche Seiten gehen nach oben oder unten?', 'Alle waagrechten Stufen sind zusammen so lang wie die unterste Seite.', `Unten sind es ${b} cm, die Stufen oben zusammen auch.`],
      schritte: () => [
        zk('Stufen nach oben schieben', `Die Treppe ist unten ${b} cm breit. Wie lang sind alle waagrechten Stufen zusammen?`, 'cm:', b, 'Schiebe sie auf eine Linie. Vergleiche mit der untersten Seite.', `Zusammen sind sie so lang wie die unterste Seite: ${b} cm.`, { art: 'stufen', ecken: e, hell: 'waagrecht' }),
        zk('Stufen zur Seite schieben', `Die Treppe ist ${h} cm hoch. Wie lang sind alle senkrechten Stufen zusammen?`, 'cm:', h, 'Schiebe sie auf eine Linie. Vergleiche mit der ganzen Höhe.', `Zusammen sind es ${h} cm. Aus der Treppe wird ein Rechteck.`, { art: 'stufen', ecken: e, hell: 'senkrecht', hoch: true }),
      ],
    }
  }
  const b = von(z, 7, 13), h = von(z, 5, 9), t = von(z, 2, h - 2), w = von(z, 3, 4), x = von(z, 2, b - w - 2), ohne = 2 * (b + h), u = ohne + 2 * t
  if (b === h) return null
  const basis = (tief: number) => mitEinschnitt(b, h, x, w, tief)
  const ganz: Z[] = [[0, 0], [b, 0], [b, h], [0, h]]
  const erste = zk('Ohne Einschnitt', `Denk dir den Einschnitt weg. Das Rechteck ist ${b} cm breit und ${h} cm hoch. Wie gross ist sein Umfang?`, 'cm:', ohne, 'Zähle alle vier Seiten zusammen.', `${b} + ${h} + ${b} + ${h} = ${ohne}. Ohne Einschnitt ist der Umfang ${ohne} cm.`, { art: 'umriss', ecken: ganz, hell: [0, 1, 2, 3], lab: [[2, cm(b)], [3, cm(h)]] })
  if (s === 2) return {
    schluessel: `${b}|${h}|${t}`,
    frage: `Die Figur ist ${b} cm breit und ${h} cm hoch. Oben ist ein Einschnitt, der ${t} cm tief ist. Wie gross ist ihr Umfang?`,
    spiel: { art: 'fRechnen', skizze: { ecken: basis(t), lab: [[6, cm(b)], [7, cm(h)], [1, cm(t)]] }, felder: [{ name: 'Umfang', wert: u, einheit: 'cm' }], tipps: [''], tipp, fehler: einzeln(u, [[ohne, 'So gross wäre der Umfang ohne Einschnitt. Der Weg führt aber hinein und wieder hinaus.'], [ohne + t, 'Du gehst hinein. Du musst aber auch wieder hinaus.'], [ohne - 2 * t, 'Der Einschnitt macht den Weg länger, nicht kürzer.']]) },
    weg: `Ohne Einschnitt: ${b} + ${h} + ${b} + ${h} = ${ohne}. Hinein und hinaus: ${t} + ${t} = ${2 * t}. ${ohne} + ${2 * t} = ${u}. Der Umfang ist ${u} cm.`,
    hinweise: ['Fahre mit dem Finger einmal um die Figur. Welche Seiten gehen nach oben oder unten?', 'Ein Einschnitt macht den Weg länger: einmal hinein, einmal hinaus.', `Ohne Einschnitt wäre der Umfang ${ohne} cm.`],
    schritte: () => [erste, zk('Hinein und hinaus', `Der Einschnitt ist ${t} cm tief. Die Ameise geht hinein und wieder hinaus. Wie viele Zentimeter Weg kommen dazu?`, 'cm:', 2 * t, `Sie geht einmal ${t} cm hinein. Dann muss sie noch hinaus.`, `${t} + ${t} = ${2 * t}. Der Boden des Einschnitts ersetzt das Stück, das oben fehlt.`, { art: 'umriss', ecken: basis(t), hell: [1, 2, 3], lab: [[1, cm(t)]] })],
  }
  /* Der Einschnitt ist immer gleich gezeichnet: Das Bild verrät die Tiefe nicht */
  const bild = basis(h * 0.45)
  return {
    schluessel: `${b}|${h}|${t}`,
    frage: `Die Figur ist ${b} cm breit und ${h} cm hoch. Oben ist ein Einschnitt. Der Umfang ist ${u} cm. Wie tief ist der Einschnitt?`,
    spiel: { art: 'fRechnen', skizze: { ecken: bild, lab: [[6, cm(b)], [7, cm(h)], [1, '?']] }, felder: [{ name: 'Tiefe', wert: t, einheit: 'cm' }], tipps: [''], tipp: 'Wie gross wäre der Umfang ohne Einschnitt? Vergleiche mit dem Umfang der Figur.', fehler: einzeln(t, [[2 * t, 'So lang sind der Weg hinein und der Weg hinaus zusammen.'], [ohne, 'Das ist der Umfang ohne Einschnitt. Gesucht ist die Tiefe.']]) },
    weg: `Ohne Einschnitt: ${b} + ${h} + ${b} + ${h} = ${ohne}. ${u} − ${ohne} = ${2 * t}. Das ist der Weg hinein und hinaus. ${2 * t} : 2 = ${t}. Der Einschnitt ist ${t} cm tief.`,
    hinweise: ['Fahre mit dem Finger einmal um die Figur. Welche Seiten gehen nach oben oder unten?', 'Ein Einschnitt macht den Weg länger: einmal hinein, einmal hinaus.', `Ohne Einschnitt wäre der Umfang ${ohne} cm.`],
    schritte: () => [erste, zk('Hinein und hinaus', `Mit dem Einschnitt ist der Umfang ${u} cm. Wie viele Zentimeter kommen durch den Einschnitt dazu?`, 'cm:', 2 * t, `Ohne Einschnitt sind es ${ohne} cm. Wie viel fehlt bis ${u}?`, `${u} − ${ohne} = ${2 * t}. So lang sind der Weg hinein und der Weg hinaus zusammen.`, { art: 'umriss', ecken: bild, hell: [1, 2, 3] })],
  }
})

/* ═══════ 4. Schere ═══════ */
const name = (p: [Z, Z]) => p.map(String).sort().join('|')
/** Randstücke, die es nur bei der ersten Figur gibt */
export const nurBei = (a: Z[], b: Z[]) => { const da = new Set(randStuecke(b).map(name)); return randStuecke(a).filter((p) => !da.has(name(p))) }
const RAND_TIPP = 'Am Rand fallen Stücke weg. Kommen auch neue dazu?'
const NEU_TIPP = 'Fahre dem neuen Rand nach. Der Weg führt hinein und wieder hinaus.'
const DAZU_TIPP = 'Fahre dem neuen Rand nach. Der Weg führt um das neue Quadrat herum.'
const INNEN_TIPP = 'Bei der Fläche zählt nur das Innere: Ist es mehr oder weniger geworden?'
const seitenWort = (n: number) => (n === 1 ? '1 Kästchenseite' : `${n} Kästchenseiten`)
function schnippKarten(vorher: Z[], nachher: Z[], titel = ''): ErkKarte[] {
  const alt = nurBei(vorher, nachher).length, neu = nurBei(nachher, vorher).length, dazu = nachher.length > vorher.length
  return [
    zk(titel || 'Was fällt weg?', `${dazu ? 'Ein Quadrat wird angeklebt.' : titel ? 'Dieses Kästchen wird weggenommen.' : 'Ein Stück wird weggeschnitten.'} Wie viele Kästchenseiten am Rand verschwinden dabei?`, 'Seiten:', alt, 'Zähle die orangen Kästchenseiten.', `${alt === 1 ? 'Es verschwindet' : 'Es verschwinden'} ${seitenWort(alt)} vom Rand.`, { art: 'schnipp', vorher, nachher, zeigt: 'alt' }),
    zk('Was kommt neu dazu?', 'Schau den neuen Rand an. Wie viele Kästchenseiten kommen neu dazu?', 'Seiten:', neu, dazu ? 'Zähle die Seiten am neuen Quadrat, ohne die angeklebte.' : 'Zähle die Seiten dort, wo das Stück war.', `Neu ${neu === 1 ? 'ist' : 'sind'} ${seitenWort(neu)}, weg ${alt === 1 ? 'ist' : 'sind'} ${alt}. Der Umfang ${neu === alt ? 'bleibt gleich' : neu > alt ? 'wird grösser' : 'wird kleiner'}.`, { art: 'schnipp', vorher, nachher, zeigt: 'neu' }),
  ]
}
const schere: FErzeuger = (s) => sammle(8200 + s, (z, i) => {
  if (s === 3) {
    const b = von(z, 3, 6), h = von(z, 3, 5), plus = i % 2 ? 0 : 2, art = von(z, 0, 3), q = von(z, 1, b - 2), r = von(z, 1, h - 1)
    /* Rechteck, L, U oder eine Figur mit einer Nase */
    const figur = art === 0 ? rechteck(b, h) : art === 1 ? rechteck(b, h, (x, y) => x >= q && y < r) : art === 2 ? rechteck(b, h, (x, y) => x === q && y < r) : [...rechteck(b, h), [b, von(z, 0, h - 1)] as Z]
    const passt = figur.filter((p) => { const rest = figur.filter((x) => x !== p); return verbunden(rest) && !hatLoch(rest) && umfang(rest) - umfang(figur) === plus })
    if (!passt.length || passt.length === figur.length) return null
    const m = Math.max(4, b), n = 3, voll = rechteck(m, n), mitte: Z = [1, 0], eck: Z = [0, 0], ohne = (p: Z) => voll.filter((x) => String(x) !== String(p))
    return {
      schluessel: `${plus}|${alsText({ ganz: figur })}`,
      frage: `Tippe ein Kästchen an, das du wegnehmen kannst, ${plus ? 'damit der Umfang der Figur um 2 grösser wird' : 'ohne dass sich der Umfang der Figur ändert'}.`,
      spiel: { art: 'fTippen', figur, plus, loesung: passt[0].join() },
      weg: plus ? 'Nimm ein Kästchen, das nur mit einer Seite am Rand liegt. Eine Seite fällt weg, und drei kommen dazu: 3 − 1 = 2.' : 'Nimm ein Kästchen an einer Ecke. Zwei Seiten fallen weg, und zwei kommen dazu: 2 − 2 = 0.',
      hinweise: ['Vergleiche den Rand vorher und nachher.', 'Welche Stücke vom Rand fallen weg, und welche kommen neu dazu?', 'Zähle, wie viele Seiten des Kästchens am Rand liegen.'],
      schritte: () => [...schnippKarten(voll, ohne(mitte), 'Mitten am Rand'), ...schnippKarten(voll, ohne(eck), 'An der Ecke')],
    }
  }
  const b = von(z, 5, 8), h = von(z, 4, 6), q = von(z, 1, 2), voll = rechteck(b, h), streifen = s === 1 && i % 2 === 1, dazu = s === 2 && i % 2 === 1
  let nachher: Z[], frage: string
  if (streifen) { nachher = voll.filter(([x]) => x < b - q); frage = 'Rechts wird ein ganzer Streifen weggeschnitten.' }
  else if (s === 1) {
    const l = z() < 0.5, o = z() < 0.5, inX = (x: number) => (l ? x < q : x >= b - q), inY = (y: number) => (o ? y < q : y >= h - q)
    nachher = voll.filter(([x, y]) => !(inX(x) && inY(y))); frage = 'An einer Ecke wird ein Quadrat weggeschnitten.'
  } else {
    const x0 = von(z, 1, b - q - 1)
    if (dazu) { nachher = [...voll, ...rechteck(q, q).map(([x, y]): Z => [x + x0, y - q])]; frage = 'Oben wird ein Quadrat angeklebt.' }
    else { nachher = voll.filter(([x, y]) => !(x >= x0 && x < x0 + q && y < q)); frage = 'Oben wird in der Mitte ein Quadrat herausgeschnitten.' }
  }
  const du = umfang(nachher) - umfang(voll), alt = nurBei(voll, nachher).length, neu = nurBei(nachher, voll).length, stueck = Math.abs(nachher.length - voll.length)
  const wort = (d: number) => (d < 0 ? 'kleiner' : d ? 'grösser' : 'gleich')
  /* Alles auf dem gleichen Gitter, das angeklebte Quadrat ragt nach oben */
  const [v, n] = (dazu ? [voll, nachher].map((l) => l.map(([x, y]): Z => [x, y + q])) : [voll, nachher])
  return {
    schluessel: `${b}|${h}|${q}|${frage}|${alsText({ ganz: n })}`,
    frage: `${frage} Was geschieht mit dem Umfang, und was geschieht mit der Fläche?`,
    spiel: { art: 'fSchere', vorher: v, nachher: n, umfang: wort(du), flaeche: dazu ? 'grösser' : 'kleiner', tippU: s === 1 ? RAND_TIPP : dazu ? DAZU_TIPP : NEU_TIPP, tippF: INNEN_TIPP },
    weg: `Am Rand ${alt === 1 ? 'verschwindet' : 'verschwinden'} ${seitenWort(alt)}, und ${neu} ${neu === 1 ? 'kommt' : 'kommen'} neu dazu. Der Umfang ${du ? `wird ${wort(du)}` : 'bleibt gleich'}. Die Fläche wird ${dazu ? 'grösser, weil Kästchen dazukommen' : 'kleiner, weil Kästchen fehlen'}.`,
    hinweise: ['Vergleiche den Rand vorher und nachher. Vergleiche dann das Innere.', 'Welche Stücke vom Rand fallen weg, und welche kommen neu dazu?', 'Zähle die neuen Stücke am Rand.'],
    schritte: () => [...schnippKarten(v, n), zk('Und das Innere?', `Vorher sind es ${voll.length} Kästchen. ${stueck === 1 ? 'Eines kommt' : `${stueck} kommen`} ${dazu ? 'dazu' : 'weg'}. Wie viele sind es nachher?`, 'Kästchen:', nachher.length, dazu ? 'Zähle die neuen Kästchen dazu.' : 'Nimm die fehlenden Kästchen weg.', `${voll.length} ${dazu ? '+' : '−'} ${stueck} = ${nachher.length}. Die Fläche wird ${dazu ? 'grösser' : 'kleiner'}.`, { art: 'schnipp', vorher: v, nachher: n, zeigt: 'flaeche' })],
  }
})

export const FLAECHEN3: Record<string, FErzeuger> = { 'flaechen3-schnitt': schnitt, 'flaechen3-rahmen': rahmen, 'flaechen3-treppe': treppe, 'flaechen3-schere': schere }
