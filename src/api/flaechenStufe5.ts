/* «Flächen und Umfang», Level 5: Weitere Vierecke, Vielecke und krumme Ränder (docs/STUFENPLAN-FLAECHEN.md). */
import { von, zufallVon } from './grundStufe1'
import { fehler, sammle, zk, type FBild4, type FErzeuger, type Zufall } from './flaechenBau'
import { anteil, dreieck, eckenRundherum, vieleck, type Z } from './flaechenFigur'
import type { FlaechenSpiel } from './flaechenSpiel'

type Fehler = Extract<FlaechenSpiel, { art: 'fRechnen' }>['fehler']
/** Typische Fehler mit einer Zahl: nie die Lösung selbst und jede Zahl nur einmal */
const einzeln = (wert: number, l: [number, string][]): Fehler => fehler(wert, l).map((f) => ({ werte: [f.wert], text: f.text }))
const cm = (n: number) => `${n} cm`, dm = (n: number) => `${n} dm`

/* ═══════ 1. Trapez verdoppeln ═══════ */
const trapez: FErzeuger = (s) => sammle(8700 + s, (z) => {
  const a = von(z, 3, s === 1 ? 7 : 14), c = von(z, 2, s === 1 ? 5 : 14), h = von(z, s === 1 ? 2 : 3, s === 1 ? 5 : 10), wert = ((a + c) * h) / 2
  if (a === c || (s < 3 && a < c) || (s === 1 && a + c > 9) || !Number.isInteger(wert) || wert > 120) return null
  const v = s === 1 ? von(z, 0, Math.min(2, a - c)) : a > c ? Math.round((a - c) * 0.3) : 0, summe = a + c, doppelt = summe * h
  const hinweise: [string, string, string] = ['Welche Figur entsteht aus zwei gleichen Trapezen?', 'Das Parallelogramm ist so lang wie beide parallelen Seiten zusammen. Das Trapez ist die Hälfte davon.', s === 3 ? `Zwei Trapeze zusammen haben ${doppelt} cm².` : `Beide parallelen Seiten zusammen sind ${summe} cm lang.`]
  if (s === 3) {
    const bild = (da?: boolean): FBild4 => ({ art: 'trapez', a, c, h, v, ...(da ? { da } : {}), lab: [cm(a), '?', cm(h)] })
    return {
      schluessel: `${a}|${c}|${h}`,
      frage: `Ein Trapez hat eine Fläche von ${wert} cm². Die Höhe ist ${h} cm. Eine der parallelen Seiten ist ${a} cm lang. Wie lang ist die andere parallele Seite?`,
      spiel: { art: 'fRechnen', felder: [{ name: 'Seite', wert: c, einheit: 'cm' }], tipps: [''], tipp: 'Verdopple zuerst die Fläche. Wie lang ist dann das Parallelogramm?', fehler: einzeln(c, [[summe, 'So lang sind beide parallelen Seiten zusammen.'], [summe / 2, 'Das Trapez ist nur die Hälfte des Parallelogramms. Verdopple zuerst die Fläche.'], [doppelt, 'So gross sind zwei Trapeze zusammen. Gesucht ist eine Seite.']]) },
      weg: `Zwei Trapeze: 2 ⋅ ${wert} = ${doppelt}. Beide Seiten zusammen: ${doppelt} : ${h} = ${summe}. Die andere Seite: ${summe} − ${a} = ${c}. Sie ist ${c} cm lang.`,
      hinweise,
      schritte: () => [
        zk('Verdoppeln', `Ein zweites, gleiches Trapez dreht sich dazu. Jedes hat ${wert} cm². Wie gross sind beide zusammen?`, 'cm²:', doppelt, 'Es sind zwei gleiche Trapeze.', `2 ⋅ ${wert} = ${doppelt}. Zusammen sind es ${doppelt} cm².`, bild()),
        zk('Die lange Seite', `Das Parallelogramm hat ${doppelt} cm² und ist ${h} cm hoch. Wie lang ist seine Grundseite?`, 'cm:', summe, `Welche Zahl mal ${h} ergibt ${doppelt}?`, `${doppelt} : ${h} = ${summe}. Die Grundseite ist ${summe} cm lang.`, bild(true)),
        zk('Die andere Seite', `Die Grundseite besteht aus beiden parallelen Seiten. Sie ist ${summe} cm lang, ein Stück ist ${a} cm. Wie lang ist das andere?`, 'cm:', c, `Nimm ${a} cm von der ganzen Länge weg.`, `${summe} − ${a} = ${c}. Die andere Seite ist ${c} cm lang.`, bild(true)),
      ],
    }
  }
  const falsch: [number, string][] = [[doppelt, 'So gross sind zwei Trapeze zusammen. Gesucht ist die Fläche von einem.'], [a * h, 'Du hast nur eine der parallelen Seiten benutzt. Das Trapez wird nach oben schmaler.'], [c * h, 'Du hast nur eine der parallelen Seiten benutzt. Das Trapez wird nach unten breiter.'], [a + c + h, 'Du hast die Längen zusammengezählt. Gesucht ist die Fläche.']]
  const bild = (da?: boolean): FBild4 => ({ art: 'trapez', a, c, h, v, ...(da ? { da } : {}), lab: [cm(a), cm(c), cm(h)] })
  return {
    schluessel: `${a}|${c}|${h}|${s === 1 ? v : ''}`,
    frage: s === 1 ? 'Schiebe die zwei gleichen Trapeze zu einem Parallelogramm zusammen. Wie gross ist die Fläche von einem Trapez?' : `Ein Trapez hat zwei parallele Seiten. Sie sind ${a} cm und ${c} cm lang. Die Höhe ist ${h} cm. Wie gross ist die Fläche?`,
    spiel: s === 1 ? { art: 'fTrapez', a, c, h, v, wert, tipp: 'Wie gross ist das ganze Parallelogramm? Ein Trapez ist die Hälfte davon.', fehler: fehler(wert, falsch) }
      : { art: 'fRechnen', felder: [{ name: 'Fläche', wert, einheit: 'cm²' }], tipps: [''], tipp: 'Denke an zwei gleiche Trapeze. Zusammen ergeben sie ein Parallelogramm.', fehler: einzeln(wert, falsch) },
    weg: `Beide Seiten zusammen: ${a} + ${c} = ${summe}. Zwei Trapeze: ${summe} ⋅ ${h} = ${doppelt}. Ein Trapez ist die Hälfte: ${doppelt} : 2 = ${wert}. Die Fläche ist ${wert} cm².`,
    hinweise,
    schritte: () => [
      zk('Verdoppeln', `Ein zweites, gleiches Trapez dreht sich dazu. Die parallelen Seiten sind ${a} cm und ${c} cm lang. Wie lang wird das Parallelogramm unten?`, 'cm:', summe, 'Unten liegen dann beide Seiten nebeneinander.', `${a} + ${c} = ${summe}. Unten ist es ${summe} cm lang.`, bild()),
      zk('Die ganze Fläche', `Das Parallelogramm ist ${summe} cm lang und ${h} cm hoch. Wie gross ist seine Fläche?`, 'cm²:', doppelt, 'Rechne Grundseite mal Höhe.', `${summe} ⋅ ${h} = ${doppelt}. Das Parallelogramm hat ${doppelt} cm².`, bild(true)),
      zk('Die Hälfte', `Zwei gleiche Trapeze haben zusammen ${doppelt} cm². Wie gross ist ein Trapez?`, 'cm²:', wert, 'Teile die Fläche in zwei gleiche Teile.', `${doppelt} : 2 = ${wert}. Ein Trapez hat ${wert} cm².`, bild(true)),
    ],
  }
})

/* ═══════ 2. Drachen basteln ═══════ */
const drachen: FErzeuger = (s) => sammle(8800 + s, (z) => {
  const p = von(z, 4, s === 1 ? 12 : 18), q = von(z, s === 1 ? 4 : 3, s === 1 ? 10 : 15), wert = (p * q) / 2
  if (p === q || !Number.isInteger(wert) || p > 2.5 * q || q > 2.5 * p) return null
  const k = s === 1 ? q / 2 : q * 0.3, ganz = p * q
  const hinweise: [string, string, string] = ['Welches Rechteck passt genau um den Drachen?', 'Der Drachen ist halb so gross wie dieses Rechteck.', `Das Rechteck ist ${ganz} dm² gross.`]
  const bild = (rahmen: boolean, lab: [string, string]): FBild4 => ({ art: 'falten', b: p, h: q, k, ...(rahmen ? { rahmen } : {}), lab })
  if (s === 3) return {
    schluessel: `${p}|${q}`,
    frage: `Ein Drachenviereck hat eine Fläche von ${wert} dm². Eine Diagonale ist ${p} dm lang. Wie lang ist die andere Diagonale?`,
    spiel: { art: 'fRechnen', felder: [{ name: 'Diagonale', wert: q, einheit: 'dm' }], tipps: [''], tipp: 'Wie gross ist das Rechteck rundherum? Der Drachen ist nur die Hälfte davon.', fehler: einzeln(q, [[q / 2, `${wert} dm² ist nur die Fläche des Drachens. Wie gross ist das Rechteck rundherum?`], [ganz, 'Das ist die Fläche des Rechtecks. Gesucht ist die Diagonale.']]) },
    weg: `Das Rechteck rundherum ist doppelt so gross: 2 ⋅ ${wert} = ${ganz}. ${ganz} : ${p} = ${q}. Die andere Diagonale ist ${q} dm lang.`,
    hinweise,
    schritte: () => [
      zk('Rechteck rundherum', `Die vier Ecken drehen sich hinein und decken den Drachen genau zu. Der Drachen hat ${wert} dm². Wie gross ist das ganze Rechteck?`, 'dm²:', ganz, 'Der Drachen und die vier Ecken sind gleich gross.', `2 ⋅ ${wert} = ${ganz}. Das Rechteck hat ${ganz} dm².`, bild(false, [dm(p), '?'])),
      zk('Die andere Seite', `Das Rechteck hat ${ganz} dm² und ist ${p} dm breit. Wie hoch ist es?`, 'dm:', q, `Welche Zahl mal ${p} ergibt ${ganz}?`, `${ganz} : ${p} = ${q}. So lang ist auch die andere Diagonale.`, bild(true, [dm(p), '?'])),
    ],
  }
  const d: Z[] = [[p / 2, 0], [p, k], [p / 2, q], [0, k]]
  return {
    schluessel: `${Math.min(p, q)}|${Math.max(p, q)}`,
    frage: s === 1 ? `Der Drachen ist ein Rhombus. Seine Stäbe sind ${p} dm und ${q} dm lang und liegen auf den Diagonalen. Wie gross ist die Fläche des Drachens?` : `Ein Drachenviereck hat zwei Diagonalen. Sie sind ${p} dm und ${q} dm lang. Wie gross ist die Fläche?`,
    spiel: { art: 'fRechnen', ...(s === 1 ? { skizze: { ecken: d, lab: [], staebe: [{ a: d[3], b: d[1], t: dm(p) }, { a: d[0], b: d[2], t: dm(q) }] } } : {}), felder: [{ name: 'Fläche', wert, einheit: 'dm²' }], tipps: [''], tipp: 'Denke an das Rechteck um den Drachen. Welcher Teil davon ist der Drachen?', fehler: einzeln(wert, [[ganz, 'So gross ist das Rechteck rundherum. Der Drachen füllt es nicht ganz.'], [p + q, 'Du hast die Diagonalen zusammengezählt. Gesucht ist die Fläche.'], [wert / 2, 'Du hast zu oft halbiert. Der Drachen ist genau die Hälfte des Rechtecks.']]) },
    weg: `Rechteck rundherum: ${p} ⋅ ${q} = ${ganz}. Der Drachen ist halb so gross: ${ganz} : 2 = ${wert}. Die Fläche ist ${wert} dm².`,
    hinweise,
    schritte: () => [
      zk('Rechteck rundherum', `Um den Drachen passt ein Rechteck. Es ist ${p} dm breit und ${q} dm hoch, genau wie die Diagonalen. Wie gross ist seine Fläche?`, 'dm²:', ganz, 'Rechne Breite mal Höhe.', `${p} ⋅ ${q} = ${ganz}. Das Rechteck hat ${ganz} dm².`, bild(true, [dm(p), dm(q)])),
      zk('Ecken hineindrehen', `Die vier Ecken drehen sich hinein und decken den Drachen genau zu. Das Rechteck hat ${ganz} dm². Wie gross ist der Drachen?`, 'dm²:', wert, 'Der Drachen und die vier Ecken sind gleich gross.', `${ganz} : 2 = ${wert}. Der Drachen hat ${wert} dm².`, bild(false, [dm(p), dm(q)])),
    ],
  }
})

/* ═══════ 3. Grundstück vermessen ═══════ */
/** Dreht und spiegelt alle Punkte gleich, danach beginnt die Figur wieder bei (0, 0) */
function gewendet(z: Zufall, l: Z[][]): Z[][] {
  const tausch = z() < 0.5, sx = z() < 0.5 ? -1 : 1, sy = z() < 0.5 ? -1 : 1, r = l.map((t) => t.map(([x, y]): Z => (tausch ? [y * sx, x * sy] : [x * sx, y * sy]))), alle = r.flat(), mx = Math.min(...alle.map((p) => p[0])), my = Math.min(...alle.map((p) => p[1]))
  return r.map((t) => t.map(([x, y]): Z => [x - mx, y - my]))
}
const FRAGE = 'Ein Kästchen ist 1 m² gross. Wie gross ist das Grundstück?'
const grund: FErzeuger = (s) => sammle(8900 + s, (z) => {
  if (s === 3) {
    const b = von(z, 4, 8), h = von(z, 3, 7), y = von(z, 1, h - 1), x = von(z, 1, b - 1), wert = (b * h - x * y) / 2
    if (!Number.isInteger(wert)) return null
    const [e] = gewendet(z, [[[0, 0], [b, y], [x, h]]]), r = eckenRundherum(e)!, weg = r.teile.map(([p, q, t]) => dreieck(p, q, t)), rest = weg.reduce((p, q) => p + q, 0), ganz = b * h
    /* Keine ganz schmalen Dreiecke und keine winzigen Ecken */
    if (Math.min(...weg) < 1 || wert < ganz / 4) return null
    return {
      schluessel: `${wert}|${ganz}`, frage: FRAGE,
      spiel: { art: 'fGrund', ecken: e, ziehen: true, wert, tipp: 'Lege ein Rechteck um das Grundstück. Welche Ecken gehören nicht dazu?', fehler: fehler(wert, [[ganz, 'So gross ist das Rechteck rundherum. Nimm die Ecken weg, die nicht dazugehören.'], [rest, 'So gross sind die Ecken, die nicht dazugehören. Gesucht ist das Grundstück.'], [ganz / 2, 'Das ist genau das halbe Rechteck. Dieses Grundstück ist aber kleiner.']]) },
      weg: `Rechteck rundherum: ${r.b} ⋅ ${r.h} = ${ganz}. Drei Dreiecke gehören nicht dazu: ${ganz} − ${weg.join(' − ')} = ${wert}. Das Grundstück ist ${wert} m² gross.`,
      hinweise: ['Welches Rechteck passt genau um das Grundstück?', 'Nimm vom Rechteck die drei Dreiecke weg, die nicht dazugehören.', `Das Rechteck rundherum ist ${ganz} m² gross.`],
      schritte: () => [
        zk('Rechteck rundherum', `Um das Grundstück passt ein Rechteck. Es ist ${Math.max(r.b, r.h)} m lang und ${Math.min(r.b, r.h)} m breit. Wie gross ist seine Fläche?`, 'm²:', ganz, 'Rechne Länge mal Breite.', `${r.b} ⋅ ${r.h} = ${ganz}. Drei Ecken davon gehören nicht zum Grundstück.`, { art: 'rundherum', ecken: e, ohneNamen: true }),
        zk('Ecken wegnehmen', `Die drei Ecken sind halbe Rechtecke. Sie haben ${weg.join(', ').replace(/, ([^,]+)$/, ' und $1')} m². Wie viel ist das zusammen?`, 'm²:', rest, 'Zähle die drei Zahlen zusammen.', `${weg.join(' + ')} = ${rest}. So bleibt das Grundstück übrig: ${ganz} − ${rest} = ${wert}.`, { art: 'rundherum', ecken: e, weg: true, ohneNamen: true }),
      ],
    }
  }
  /* Ein Rechteck, darauf ein Dreieck. Bei mittel manchmal auch eines auf der anderen Seite */
  const b = von(z, 3, 7), r = von(z, 2, 5), t = von(z, 1, 4), u = s === 2 && z() < 0.5 ? von(z, 1, 3) : 0, innen = (n: number) => (s === 1 ? von(z, 0, n) : von(z, 1, n - 1)), p = innen(b), q = von(z, 1, b - 1)
  if ((b * t) % 2 || (b * u) % 2 || r + t + u > 8) return null
  const [ecken, kiste, oben, unten] = gewendet(z, [[[0, 0], [p, -t], [b, 0], [b, r], ...(u ? [[q, r + u] as Z] : []), [0, r]], [[0, 0], [b, 0], [b, r], [0, r]], [[0, 0], [p, -t], [b, 0]], [[0, r], [q, r + u], [b, r]]])
  const ganz = b * r, d1 = (b * t) / 2, d2 = (b * u) / 2, wert = ganz + d1 + d2, aussen = b * (r + t + u), teile = u ? [kiste, oben, unten] : [kiste, oben]
  /* Eine Dreiecksspitze genau über der Ecke des Rechtecks: Der Rand geht dort gerade weiter */
  const rand = ecken.filter((e, i) => dreieck(ecken[(i + ecken.length - 1) % ecken.length], e, ecken[(i + 1) % ecken.length]) > 0)
  const summe = [ganz, d1, ...(u ? [d2] : [])].join(' + ')
  return {
    schluessel: `${wert}|${rand.length}|${aussen}`, frage: FRAGE,
    spiel: {
      art: 'fGrund', ecken: rand, ...(s === 1 ? { teile: [[kiste[0], kiste[1]] as [Z, Z]] } : { ziehen: true }), wert, tipp: s === 1 ? 'Berechne zuerst das Rechteck, dann das Dreieck.' : 'Zerlege das Grundstück in ein Rechteck und Dreiecke.',
      fehler: fehler(wert, [[ganz, 'Das ist nur das Rechteck. Es fehlt noch ein Teil.'], [aussen, s === 1 ? 'Das Dreieck ist zu gross gerechnet. Es füllt sein Rechteck nur zur Hälfte.' : 'So gross ist das Rechteck rundherum. Einige Ecken davon gehören nicht zum Grundstück.'], [ganz + d1, 'Es fehlt noch ein Dreieck.'], [ganz + d2, 'Es fehlt noch ein Dreieck.'], [d1 + d2, 'Es fehlt noch das Rechteck.']]),
    },
    weg: `Rechteck: ${b} ⋅ ${r} = ${ganz}. Dreieck: ${b} ⋅ ${t} : 2 = ${d1}. ${u ? `Zweites Dreieck: ${b} ⋅ ${u} : 2 = ${d2}. ` : ''}Zusammen: ${summe} = ${wert}. Das Grundstück ist ${wert} m² gross.`,
    hinweise: ['In welche einfachen Figuren kannst du das Grundstück zerlegen?', 'Berechne jedes Teil einzeln und zähle zusammen.', `Das Rechteck ist ${ganz} m² gross.`],
    schritte: () => [
      zk('Zerlegen', `Das Grundstück teilt sich in ein Rechteck und ${u ? 'zwei Dreiecke' : 'ein Dreieck'}. Das Rechteck ist ${Math.max(b, r)} m lang und ${Math.min(b, r)} m breit. Wie gross ist es?`, 'm²:', ganz, 'Rechne Länge mal Breite.', `${b} ⋅ ${r} = ${ganz}. Das Rechteck hat ${ganz} m².`, { art: 'zerlegt', teile, hell: 0 }),
      zk('Das Dreieck', `${u ? 'Ein' : 'Das'} Dreieck hat eine ${b} m lange Grundseite und ist ${t} m hoch. Wie gross ist es?`, 'm²:', d1, 'Es ist halb so gross wie sein Rechteck.', `${b} ⋅ ${t} : 2 = ${d1}. Das Dreieck hat ${d1} m².`, { art: 'zerlegt', teile, hell: 1, auf: true }),
      ...(u ? [zk('Das zweite Dreieck', `Das andere Dreieck hat eine ${b} m lange Grundseite und ist ${u} m hoch. Wie gross ist es?`, 'm²:', d2, 'Es ist halb so gross wie sein Rechteck.', `${b} ⋅ ${u} : 2 = ${d2}. Das zweite Dreieck hat ${d2} m².`, { art: 'zerlegt', teile, hell: 2, auf: true })] : []),
      zk('Zusammenzählen', `Die Teile haben ${[ganz, d1, ...(u ? [d2] : [])].join(', ').replace(/, ([^,]+)$/, ' und $1')} m². Wie gross ist das ganze Grundstück?`, 'm²:', wert, 'Zähle alle Teile zusammen.', `${summe} = ${wert}. Das Grundstück hat ${wert} m².`, { art: 'zerlegt', teile, hell: -1, auf: true }),
    ],
  }
})

/* ═══════ 4. Insel schätzen ═══════ */
/* Ausgesuchte Würfe, pro Schwierigkeit eine Liste. Bei jedem liegt «zwei angeschnittene zählen als ein ganzes» höchstens
   7 % neben der genauen Fläche, die Zahl der angeschnittenen Kästchen ist gerade, und kein Kästchen ist nur haarscharf
   angeschnitten. Nur etwa einer von 200 Würfen passt, darum stehen sie hier fest. flaechen.test.ts prüft sie nach. */
const INSELN: number[][] = [
  [1387, 2957, 2966, 1654, 1741, 5705, 167663, 41078, 529, 57169, 3552, 4207, 3553, 4905, 42231, 6736, 19, 1127, 279, 247, 19748, 15276, 3550, 18025, 2692, 3799],
  [8668, 37268, 10430, 3711, 2217, 9286, 63821, 9819, 2247, 100931, 25079, 3497, 4696, 15290, 6659, 62177, 6288, 1032, 18941, 14509, 20488, 69131, 21006, 42929, 151787, 2951, 28855, 6875, 135307, 118050, 4456, 29965, 929, 109858, 48160, 64923, 17797, 3658, 3438, 83611],
  [32387, 71291, 4335, 54025, 8219, 169614, 242966, 119834, 3026, 19219, 11105, 9316, 9493, 4233, 52558, 129325, 9734, 26631, 73860, 111116, 22208, 29414, 29221, 8521, 116585, 39215, 1871, 33219, 2795, 8746, 218871, 51542, 71098, 25414, 44194, 184414, 264172, 25771, 3733, 6296],
]
/** Eine Insel mit krummem Rand und ihre ganzen und angeschnittenen Kästchen */
function insel(wurf: number): { rand: Z[]; ganz: Z[]; teil: Z[] } {
  const z = zufallVon(wurf), rx = 1.8 + 2.2 * z(), ry = 1.6 + 1.5 * z(), wellen = [2, 3, 4, 5].map((k) => ({ k, a: (0.34 / k) * z(), p: 2 * Math.PI * z() })), dx = z(), dy = z()
  const roh = Array.from({ length: 72 }, (_, i): Z => { const w = (i / 72) * 2 * Math.PI, r = wellen.reduce((n, x) => n + x.a * Math.cos(x.k * w + x.p), 1); return [rx * r * Math.cos(w), ry * r * Math.sin(w)] })
  const mx = Math.min(...roh.map((p) => p[0])), my = Math.min(...roh.map((p) => p[1])), rand = roh.map(([x, y]): Z => [Math.round((x - mx + dx) * 100) / 100, Math.round((y - my + dy) * 100) / 100])
  const b = Math.ceil(Math.max(...rand.map((p) => p[0]))), h = Math.ceil(Math.max(...rand.map((p) => p[1])))
  const ganz: Z[] = [], teil: Z[] = []
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    const n = anteil(rand, x, y)
    if (n >= 0.99999) ganz.push([x, y]); else if (n > 0) teil.push([x, y])
  }
  /* Der Reihe nach rund um die Insel: So rücken in der Erklärung Nachbarn zusammen */
  const m = [0, 1].map((i) => rand.reduce((n, p) => n + p[i], 0) / rand.length), w = (p: Z) => Math.atan2(p[1] + 0.5 - m[1], p[0] + 0.5 - m[0])
  return { rand, ganz, teil: teil.sort((p, q) => w(p) - w(q)) }
}
const inseln: FErzeuger = (s) => INSELN[s - 1].map((wurf, i) => {
  const { rand, ganz, teil } = insel(wurf), g = ganz.length, t = teil.length, kaestchen = g + t / 2, genau = vieleck(rand), pro = s === 3 ? [2, 4, 5, 10][i % 4] : 1
  const wert = kaestchen * pro, unten = Math.ceil(genau * pro * 0.85), oben = Math.floor(genau * pro * 1.15)
  const zaehl = `${g} ganze und ${t} angeschnittene Kästchen: ${g} + ${t} : 2 = ${kaestchen}.`, bild = { art: 'paaren' as const, rand, ganz, teil }
  return {
    frage: s === 1 ? 'Zähle die ganzen und die angeschnittenen Kästchen. Zwei angeschnittene zählen als ein ganzes. Wie viele Kästchen gross ist die Insel ungefähr?' : s === 2 ? 'Wie viele Kästchen gross ist die Insel ungefähr?' : `Ein Kästchen ist ${pro} km² gross. Wie gross ist die Insel ungefähr?`,
    spiel: { art: 'fInsel', rand, ganz, teil, ...(s === 1 ? { farbig: true } : {}), ...(s === 3 ? { pro } : {}), von: s === 1 ? wert : unten, bis: s === 1 ? wert : oben, wert },
    weg: s === 1 ? `${zaehl} Die Insel ist ungefähr ${wert} Kästchen gross.` : s === 2 ? `${zaehl} Alles von ${unten} bis ${oben} ist eine gute Schätzung.` : `${zaehl} Ein Kästchen hat ${pro} km²: ${kaestchen} ⋅ ${pro} = ${wert}. Alles von ${unten} bis ${oben} km² ist eine gute Schätzung.`,
    hinweise: ['Welche Kästchen liegen ganz auf der Insel, welche nur zum Teil?', 'Zähle zuerst die ganzen Kästchen. Dann kommen die angeschnittenen dazu, je zwei als ein ganzes.', `Es sind ${g} ganze Kästchen.`],
    schritte: () => [
      zk('Ganze Kästchen', 'Die blauen Kästchen liegen ganz auf der Insel. Wie viele sind es?', 'Ganze:', g, 'Zähle die blauen Kästchen Reihe für Reihe.', `Es sind ${g} ganze Kästchen.`, { ...bild, still: true }),
      zk('Kästchen paaren', `${t} Kästchen sind angeschnitten. Jedes zählt als halbes. Je zwei rücken zusammen. Wie viele ganze ergibt das?`, 'Ganze:', t / 2, 'Immer zwei halbe ergeben ein ganzes.', `${t} : 2 = ${t / 2}. Es kommen ${t / 2} ganze dazu.`, bild),
      zk('Zusammenzählen', `Es sind ${g} ganze Kästchen, und ${t / 2} kommen dazu. Wie viele sind es zusammen?`, 'Kästchen:', kaestchen, 'Zähle beide Zahlen zusammen.', `${g} + ${t / 2} = ${kaestchen}. Die Insel ist ungefähr ${kaestchen} Kästchen gross.`, { ...bild, da: true }),
      ...(s === 3 ? [zk('Der Massstab', `Die Insel ist ungefähr ${kaestchen} Kästchen gross. Ein Kästchen hat ${pro} km². Wie gross ist die Insel ungefähr?`, 'km²:', wert, 'Rechne Anzahl Kästchen mal Grösse von einem Kästchen.', `${kaestchen} ⋅ ${pro} = ${wert}. Die Insel ist ungefähr ${wert} km² gross.`, { ...bild, da: true })] : []),
    ],
  }
})

export const FLAECHEN5: Record<string, FErzeuger> = { 'flaechen5-trapez': trapez, 'flaechen5-drachen': drachen, 'flaechen5-grund': grund, 'flaechen5-insel': inseln }
