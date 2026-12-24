/* «Flächen und Umfang», Level 4: Parallelogramm und Dreieck (docs/STUFENPLAN-FLAECHEN.md). */
import { von } from './grundStufe1'
import { fehler, gemischt, sammle, zk, type FErzeuger } from './flaechenBau'
import { dreieck, eckenRundherum, fusspunkt, type Z } from './flaechenFigur'
import type { FlaechenSpiel } from './flaechenSpiel'

type Fehler = Extract<FlaechenSpiel, { art: 'fRechnen' }>['fehler']
/** Typische Fehler mit einer Zahl: nie die Lösung selbst und jede Zahl nur einmal */
const einzeln = (wert: number, l: [number, string][]): Fehler => fehler(wert, l).map((f) => ({ werte: [f.wert], text: f.text }))
const cm = (n: number) => `${n} cm`

/* ═══════ 1. Schneiden und schieben ═══════ */
const HALB = 'Das ist nur die Hälfte. So gross wäre ein Dreieck.'
const schieben: FErzeuger = (s) => sammle(8300 + s, (z) => {
  if (s === 3) {
    /* Zwei Seiten a und b, die Höhe auf a ist gegeben, die Höhe auf b gesucht */
    const a = von(z, 4, 15), b = von(z, 4, 18), ha = von(z, 3, 12), hb = (a * ha) / b
    if (a === b || ha >= b || !Number.isInteger(hb) || hb < 2 || hb === ha) return null
    const v = Math.sqrt(b * b - ha * ha)
    if (v > a - 1) return null
    return {
      schluessel: `${a}|${b}|${ha}`,
      frage: `Ein Parallelogramm hat eine ${a} cm und eine ${b} cm lange Seite. Die Höhe auf die ${a} cm lange Seite ist ${ha} cm. Wie lang ist die Höhe auf die ${b} cm lange Seite?`,
      spiel: { art: 'fRechnen', felder: [{ name: 'Höhe', wert: hb, einheit: 'cm' }], tipps: [''], tipp: 'Rechne zuerst die Fläche aus. Nimm dazu die Seite und die Höhe, die zusammengehören.', fehler: einzeln(hb, [[a * ha, 'Das ist die Fläche. Gesucht ist die andere Höhe.'], [ha, 'Diese Höhe gehört zur anderen Seite.'], [(b * ha) / a, 'Welche Seite gehört zur bekannten Höhe? Rechne damit zuerst die Fläche aus.']]) },
      weg: `Fläche: ${a} ⋅ ${ha} = ${a * ha}. Sie bleibt gleich, wenn das Parallelogramm auf der anderen Seite steht: ${a * ha} : ${b} = ${hb}. Die Höhe ist ${hb} cm.`,
      hinweise: ['Was bleibt gleich, wenn du das Parallelogramm auf eine andere Seite stellst?', 'Beide Wege ergeben die gleiche Fläche: Seite mal zugehörige Höhe.', `Die Fläche ist ${a * ha} cm².`],
      schritte: () => [
        zk('Die Fläche', `Die Seite ist ${a} cm lang, die Höhe darauf ist ${ha} cm. Wie gross ist die Fläche?`, 'cm²:', a * ha, 'Rechne Seite mal Höhe.', `${a} ⋅ ${ha} = ${a * ha}. Die Fläche ist ${a * ha} cm².`, { art: 'schieben', g: a, h: ha, v, lab: [cm(a), cm(ha)] }),
        zk('Auf die andere Seite gestellt', `Jetzt steht das Parallelogramm auf der ${b} cm langen Seite. Wie gross ist seine Fläche?`, 'cm²:', a * ha, 'Es wird nur gedreht. Kommt etwas dazu oder weg?', `Immer noch ${a * ha} cm². Drehen ändert die Fläche nicht.`, { art: 'drehen', g: a, h: ha, v, lab: [cm(a), cm(b)] }),
      ],
    }
  }
  const g = von(z, 4, s === 1 ? 9 : 14), h = von(z, 2, s === 1 ? 6 : 9), wert = g * h
  if (s === 1) {
    const v = von(z, 1, 3)
    if (v >= g - 1) return null
    return {
      schluessel: `${g}|${h}|${v}`,
      frage: 'Schiebe das Dreieck so, dass ein Rechteck entsteht. Wie gross ist die Fläche des Parallelogramms?',
      spiel: { art: 'fSchieben', g, h, v, wert, tipp: 'Wie lang und wie breit ist dein Rechteck?', fehler: fehler(wert, [[(g + v) * h, 'Das ist zu lang. Schau, wo dein Rechteck anfängt und wo es aufhört.'], [wert / 2, HALB], [g + h, 'Du hast Grundseite und Höhe zusammengezählt. Gesucht ist die Fläche.'], [2 * (g + h), 'Das ist der Umfang des Rechtecks. Gesucht ist die Fläche.']]) },
      weg: `Das Rechteck ist ${g} cm lang und ${h} cm breit: ${g} ⋅ ${h} = ${wert}. Das Parallelogramm ist gleich gross: ${wert} cm².`,
      hinweise: ['Welches Rechteck ist gleich gross wie das Parallelogramm?', 'Rechne Grundseite mal Höhe.', `Die Grundseite ist ${g} cm lang. Welche Länge steht senkrecht darauf?`],
      schritte: () => schiebeKarten(g, h, v),
    }
  }
  const seite = h + von(z, 1, 3), v = Math.sqrt(seite * seite - h * h)
  if (g === seite || g <= v || h < 3) return null
  return {
    schluessel: `${g}|${h}|${seite}`,
    frage: `Ein Parallelogramm hat eine ${g} cm lange Grundseite. Die schräge Seite ist ${seite} cm lang, die Höhe ist ${h} cm. Wie gross ist die Fläche?`,
    spiel: { art: 'fRechnen', felder: [{ name: 'Fläche', wert, einheit: 'cm²' }], tipps: [''], tipp: 'Welches Rechteck ist gleich gross? Es ist so lang wie die Grundseite.', fehler: einzeln(wert, [[g * seite, 'Du hast die schräge Seite genommen. Die Höhe steht senkrecht auf der Grundseite.'], [2 * (g + seite), 'Das ist der Umfang. Gesucht ist die Fläche.'], [wert / 2, HALB], [seite * h, 'Diese Höhe gehört zur Grundseite, nicht zur schrägen Seite.']]) },
    weg: `Grundseite mal Höhe: ${g} ⋅ ${h} = ${wert}. Die Fläche ist ${wert} cm². Die schräge Seite brauchst du nicht.`,
    hinweise: ['Welches Rechteck ist gleich gross wie das Parallelogramm?', 'Rechne Grundseite mal Höhe.', `Die Grundseite ist ${g} cm lang. Welche Länge steht senkrecht darauf?`],
    schritte: () => schiebeKarten(g, h, v),
  }
})
function schiebeKarten(g: number, h: number, v: number) {
  const lab: [string, string] = [cm(g), cm(h)]
  return [
    zk('Schneiden und schieben', `Links wird ein Dreieck abgeschnitten und rechts angesetzt. Die Grundseite ist ${g} cm lang. Wie lang wird das Rechteck?`, 'cm:', g, 'Links fällt gleich viel weg, wie rechts dazukommt.', `Das Rechteck ist ${g} cm lang, genau wie die Grundseite.`, { art: 'schieben', g, h, v, lab }),
    zk('Die Breite', `Die Höhe des Parallelogramms ist ${h} cm. Wie breit ist das Rechteck?`, 'cm:', h, 'Die Höhe bleibt beim Schieben gleich.', `Das Rechteck ist ${h} cm breit, genau wie die Höhe.`, { art: 'schieben', g, h, v, da: true, lab }),
    zk('Kippen', `Das Parallelogramm wird schräger. Grundseite ${g} cm und Höhe ${h} cm bleiben gleich. Wie gross ist die Fläche danach?`, 'cm²:', g * h, 'Rechne auch hier Grundseite mal Höhe.', `${g} ⋅ ${h} = ${g * h}. Kippen ändert die Fläche nicht.`, { art: 'schieben', g, h, v, kippt: Math.min(g, v + 2.5), lab }),
  ]
}

/* ═══════ 2. Welche Linie ist die Höhe? ═══════ */
const grad = (a: Z, b: Z) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
/** Winkel zwischen zwei Linien, 0 bis 90 */
const zwischen = (p: [Z, Z], q: [Z, Z]) => { const d = Math.abs(grad(...p) - grad(...q)) % 180; return Math.min(d, 180 - d) }
const gedreht = (l: Z[], w: number): Z[] => {
  const c = Math.cos((w * Math.PI) / 180), t = Math.sin((w * Math.PI) / 180), r = l.map(([x, y]): Z => [x * c - y * t, x * t + y * c]), mx = Math.min(...r.map((p) => p[0])), my = Math.min(...r.map((p) => p[1]))
  return r.map(([x, y]): Z => [Math.round((x - mx) * 100) / 100, Math.round((y - my) * 100) / 100])
}
const SEITE = 'Diese Linie ist eine Seite der Figur. Sie steht nicht senkrecht auf der Grundseite.'
const linienFrage = 'Die orange Seite ist die Grundseite. Welche Linie ist die Höhe? Tippe sie an.'
const hoehe: FErzeuger = (s) => sammle(8400 + s, (z) => {
  const hinweise: [string, string, string] = ['Wie weit ist die Figur von der Grundseite bis zur Ecke gegenüber?', 'Die Höhe steht immer senkrecht auf der Grundseite.', s === 3 ? 'Verlängere die Grundseite. Die Höhe darf auch ausserhalb liegen.' : 'Drehe das Bild in Gedanken, bis die Grundseite unten liegt.']
  const g = von(z, 5, 9), h = von(z, 3, 6), spiegel = z() < 0.5, um = (p: Z): Z => (spiegel ? [-p[0], p[1]] : p)
  let ecken: Z[], spitze: Z, linien: { a: Z; b: Z; tipp: string }[], weiter: Z | undefined, w = 0, grund: [Z, Z]
  if (s === 1) {
    const v = von(z, 1, Math.min(4, g - 2))
    spitze = [v, 0]; grund = [[0, h], [g, h]]; ecken = [spitze, [v + g, 0], [g, h], [0, h]]
    linien = [{ a: spitze, b: [v, h], tipp: '' }, { a: spitze, b: [0, h], tipp: SEITE }, { a: spitze, b: [g, h], tipp: 'Diese Linie geht von Ecke zu Ecke. Sie steht schräg auf der Grundseite.' }]
  } else {
    /* v: So weit rechts von A liegt die Spitze. Bei schwer liegt sie links von A, die Höhe also ausserhalb */
    const v = s === 2 ? von(z, 2, g - 2) : -von(z, 1, 3), A: Z = [0, h], B: Z = [g, h], mitte: Z = [g / 2, h]
    spitze = [v, 0]; grund = [A, B]; ecken = [spitze, B, A]
    if (s === 2 && Math.abs(v - g / 2) < 1) return null
    linien = [{ a: spitze, b: [v, h], tipp: '' }, { a: spitze, b: A, tipp: SEITE }]
    if (s === 2) {
      linien.push({ a: spitze, b: mitte, tipp: 'Diese Linie trifft die Mitte der Grundseite, aber nicht im rechten Winkel.' })
      w = (z() < 0.5 ? -1 : 1) * von(z, 18, 60)
      /* Senkrecht auf dem Bildschirm: im ungedrehten Bild um w schräg */
      const x = v + h * Math.tan(((spiegel ? -w : w) * Math.PI) / 180)
      if (x < 0.4 || x > g - 0.4) return null
      linien.push({ a: spitze, b: [x, h], tipp: 'Diese Linie geht gerade nach unten. Die Grundseite liegt hier aber schräg.' })
    } else {
      weiter = [v - 1, h]; w = von(z, -8, 8) * 5
      linien.push({ a: spitze, b: mitte, tipp: 'Diese Linie bleibt im Dreieck, steht aber schräg auf der Grundseite.' }, { a: A, b: fusspunkt(A, spitze, B), tipp: 'Diese Linie steht senkrecht auf einer anderen Seite, nicht auf der Grundseite.' })
    }
    /* Alle Linien sind klar zu unterscheiden */
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < linien.length; j++) if (linien[i].a === spitze && linien[j].a === spitze && zwischen([linien[i].a, linien[i].b], [linien[j].a, linien[j].b]) < 13) return null
    if (s === 3 && Math.hypot(linien[3].a[0] - linien[3].b[0], linien[3].a[1] - linien[3].b[1]) < 1.6) return null
  }
  /* Spiegeln, drehen und alles gemeinsam in die Ecke rücken */
  const alle = gedreht([...ecken, ...grund, ...linien.flatMap((l) => [l.a, l.b]), ...(weiter ? [weiter] : [])].map(um), w), n = ecken.length
  const fertig = linien.map((l, i) => ({ a: alle[n + 2 + 2 * i], b: alle[n + 3 + 2 * i], tipp: l.tipp })), reihe = gemischt(z, fertig.map((_, i) => i))
  const e = alle.slice(0, n), gr: [Z, Z] = [alle[n], alle[n + 1]], ende = weiter ? alle[alle.length - 1] : undefined
  const gerade = ecken.map(um), dx = Math.min(...[...gerade, ...(weiter ? [um(weiter)] : [])].map((p) => p[0])), schieb = (p: Z): Z => { const q = um(p); return [q[0] - dx, q[1]] }
  return {
    schluessel: `${ecken.join()}|${w}|${spiegel}`, frage: linienFrage,
    spiel: { art: 'fLinie', ecken: e, grund: gr, ...(ende ? { weiter: ende } : {}), linien: reihe.map((i) => fertig[i]), richtig: reihe.indexOf(0) },
    weg: s === 3 ? 'Die Höhe geht von der Ecke gegenüber senkrecht zur verlängerten Grundseite. Bei diesem Dreieck liegt sie ausserhalb.' : 'Die Höhe steht senkrecht auf der Grundseite. Sie zeigt den kürzesten Weg bis zur Ecke gegenüber.',
    hinweise,
    schritte: () => [
      zk('Wie hoch ist die Figur?', `So liegt die Grundseite unten. Zähle die Kästchen von der Grundseite ${s === 1 ? 'bis zur oberen Seite' : 'bis zur Spitze'}. Wie hoch ist die Figur?`, 'Kästchen:', h, 'Zähle gerade nach oben, nicht der schrägen Seite entlang.', `Die Figur ist ${h} Kästchen hoch. Das ist der kürzeste Weg.`, { art: 'lot', ecken: ecken.map(schieb), grund: [schieb(grund[0]), schieb(grund[1])], spitze: schieb(spitze), von: schieb(linien[1].b), ...(weiter ? { weiter: schieb(weiter) } : {}), netz: true }),
      zk('Der kürzeste Weg', 'Die Linie schwenkt, bis sie den kürzesten Weg zeigt. Wie viele Grad hat dann der Winkel zur Grundseite?', 'Grad:', 90, 'Senkrecht heisst: ein rechter Winkel, wie die Ecke eines Blatts.', 'Es sind 90 Grad. Die Höhe steht immer senkrecht auf der Grundseite.', { art: 'lot', ecken: e, grund: gr, spitze: fertig[0].a, von: fertig[1].b, ...(ende ? { weiter: ende } : {}) }),
    ],
  }
})

/* ═══════ 3. Das halbe Rechteck ═══════ */
const RECHTECK = 'So gross ist das ganze Rechteck. Das Dreieck füllt nicht das ganze Rechteck.'
const halb: FErzeuger = (s) => sammle(8500 + s, (z) => {
  const g = von(z, 3, s === 1 ? 10 : 16), h = von(z, 2, s === 1 ? 8 : 12), wert = (g * h) / 2
  if (g === h || !Number.isInteger(wert)) return null
  const lab: [string, string] = [cm(g), cm(h)], v = s === 1 ? 0 : Math.round(g * (0.2 + 0.5 * z()))
  const hinweise: [string, string, string] = ['Welches Rechteck passt genau um das Dreieck?', 'Das Dreieck ist halb so gross wie dieses Rechteck.', `Das Rechteck ist ${g * h} cm² gross.`]
  if (s === 3) return {
    schluessel: `${g}|${h}`,
    frage: `Ein Dreieck hat eine Fläche von ${wert} cm². Die Grundseite ist ${g} cm lang. Wie lang ist die Höhe auf diese Seite?`,
    spiel: { art: 'fRechnen', felder: [{ name: 'Höhe', wert: h, einheit: 'cm' }], tipps: [''], tipp: 'Wie gross ist das ganze Rechteck? Das Dreieck ist nur die Hälfte davon.', fehler: einzeln(h, [[h / 2, `${wert} cm² ist nur die Fläche des Dreiecks. Wie gross ist das ganze Rechteck?`], [2 * wert, 'Das ist die Fläche des Rechtecks. Gesucht ist die Höhe.']]) },
    weg: `Das Rechteck ist doppelt so gross: 2 ⋅ ${wert} = ${2 * wert}. ${2 * wert} : ${g} = ${h}. Die Höhe ist ${h} cm.`,
    hinweise,
    schritte: () => [
      zk('Verdoppeln', `Ein zweites, gleiches Dreieck dreht sich dazu. Jedes hat ${wert} cm². Wie gross sind beide zusammen?`, 'cm²:', 2 * wert, 'Es sind zwei gleiche Dreiecke.', `2 ⋅ ${wert} = ${2 * wert}. Zusammen sind es ${2 * wert} cm².`, { art: 'doppelt', g, h, v, lab: [cm(g), '?'] }),
      zk('Die Höhe', `Das Parallelogramm hat ${2 * wert} cm² und eine ${g} cm lange Grundseite. Wie lang ist die Höhe?`, 'cm:', h, `Welche Zahl mal ${g} ergibt ${2 * wert}?`, `${2 * wert} : ${g} = ${h}. Das Dreieck hat die gleiche Höhe.`, { art: 'doppelt', g, h, v, da: true, lab: [cm(g), '?'] }),
    ],
  }
  /* Rechter Winkel unten links, unten rechts oder oben links */
  const lage = von(z, 0, 2), e: Z[] = lage === 0 ? [[0, 0], [g, h], [0, h]] : lage === 1 ? [[g, 0], [g, h], [0, h]] : [[0, 0], [g, 0], [0, h]]
  const labs: [number, string][] = lage === 0 ? [[1, cm(g)], [2, cm(h)]] : lage === 1 ? [[1, cm(g)], [0, cm(h)]] : [[0, cm(g)], [2, cm(h)]]
  return {
    schluessel: `${Math.min(g, h)}|${Math.max(g, h)}`,
    frage: s === 1 ? `Das Dreieck hat einen rechten Winkel. Die Seiten am rechten Winkel sind ${g} cm und ${h} cm lang. Wie gross ist die Fläche des Dreiecks?` : `Ein Dreieck hat eine ${g} cm lange Grundseite. Die Höhe darauf ist ${h} cm. Wie gross ist die Fläche des Dreiecks?`,
    spiel: { art: 'fRechnen', ...(s === 1 ? { skizze: { ecken: e, lab: labs, recht: [2, 1, 0][lage] } } : {}), felder: [{ name: 'Fläche', wert, einheit: 'cm²' }], tipps: [''], tipp: 'Denke an das Rechteck um das Dreieck. Welcher Teil davon ist das Dreieck?', fehler: einzeln(wert, [[g * h, RECHTECK], [g + h, 'Du hast die zwei Längen zusammengezählt. Gesucht ist die Fläche.'], [wert / 2, 'Du hast zu oft halbiert. Das Dreieck ist genau die Hälfte des Rechtecks.']]) },
    weg: `Rechteck: ${g} ⋅ ${h} = ${g * h}. Das Dreieck ist halb so gross: ${g * h} : 2 = ${wert}. Die Fläche ist ${wert} cm².`,
    hinweise,
    schritte: () => [
      zk('Verdoppeln', `Ein zweites, gleiches Dreieck dreht sich dazu. Die neue Figur hat eine ${g} cm lange Grundseite und ist ${h} cm hoch. Wie gross ist ihre Fläche?`, 'cm²:', g * h, 'Rechne Grundseite mal Höhe.', `${g} ⋅ ${h} = ${g * h}. Beide Dreiecke zusammen haben ${g * h} cm².`, { art: 'doppelt', g, h, v, lab }),
      zk('Die Hälfte', `Zwei gleiche Dreiecke haben zusammen ${g * h} cm². Wie gross ist ein Dreieck?`, 'cm²:', wert, 'Teile die Fläche in zwei gleiche Teile.', `${g * h} : 2 = ${wert}. Ein Dreieck hat ${wert} cm².`, { art: 'doppelt', g, h, v, da: true, lab }),
    ],
  }
})

/* ═══════ 4. Ecke verschieben ═══════ */
const FB = 9, FH = 7
const punkte: Z[] = Array.from({ length: (FB + 1) * (FH + 1) }, (_, i): Z => [i % (FB + 1), Math.floor(i / (FB + 1))])
/** Wo C liegt, von A aus gesehen */
function lageVon(a: Z, c: Z): string {
  const x = c[0] - a[0], y = a[1] - c[1], l = [x && `${Math.abs(x)} nach ${x > 0 ? 'rechts' : 'links'}`, y && `${Math.abs(y)} nach ${y > 0 ? 'oben' : 'unten'}`].filter(Boolean)
  return `liegt C von A aus ${l.join(' und ')}`
}
const ecke: FErzeuger = (s) => sammle(8600 + s, (z) => {
  const KAESTCHEN = 'Ein Kästchen hat die Fläche 1.'
  if (s === 3) {
    const dx = von(z, 2, 6), dy = von(z, 1, 4) * (z() < 0.5 ? 1 : -1), A: Z = [von(z, 0, FB - dx), von(z, Math.max(0, -dy), FH - Math.max(0, dy))], B: Z = [A[0] + dx, A[1] + dy], f = von(z, 3, 12)
    /* Als Beispiel dient der Punkt mit dem kleinsten Rechteck rundherum */
    const gut = punkte.filter((c) => dreieck(A, B, c) === f), mass = (p: Z) => { const r = eckenRundherum([A, B, p]); return r ? r.b * r.h : Infinity }, c = [...gut].sort((p, q) => mass(p) - mass(q))[0]
    if (gut.length < 2 || mass(c) > 40) return null
    const r = eckenRundherum([A, B, c])!, weg = r.teile.map(([p, q, t]) => dreieck(p, q, t)), zusammen = weg.reduce((p, q) => p + q, 0)
    return {
      schluessel: `${f}|${[dx, Math.abs(dy)].sort().join()}`,
      frage: `Die Seite AB liegt schräg. Setze C so, dass das Dreieck die Fläche ${f} hat. ${KAESTCHEN}`,
      spiel: { art: 'fEcke', b: FB, h: FH, A, B, flaeche: f, loesung: c.join() },
      weg: `Zum Beispiel ${lageVon(A, c)}: Das Rechteck rundherum hat ${r.b} ⋅ ${r.h} = ${r.b * r.h} Kästchen. Drei Dreiecke gehören nicht dazu: ${r.b * r.h} − ${weg.join(' − ')} = ${f}.`,
      hinweise: ['Was verändert sich, wenn du C weiter weg von AB ziehst?', 'Zeichne in Gedanken ein Rechteck um das Dreieck. Nimm die Ecken weg, die nicht dazugehören.', 'Probiere einen Punkt aus und berechne zuerst das Rechteck rundherum.'],
      schritte: () => [
        zk('Rechteck rundherum', `Hier siehst du ein mögliches Dreieck. Um das Dreieck passt ein Rechteck. Es ist ${r.b} Kästchen lang und ${r.h} Kästchen hoch. Wie gross ist seine Fläche?`, 'Fläche:', r.b * r.h, 'Rechne Länge mal Höhe.', `${r.b} ⋅ ${r.h} = ${r.b * r.h}. Drei Ecken davon gehören nicht zum Dreieck.`, { art: 'rundherum', ecken: [A, B, c] }),
        zk('Ecken wegnehmen', `Die drei Ecken sind halbe Rechtecke. Sie haben die Flächen ${weg.join(', ').replace(/, ([^,]+)$/, ' und $1')}. Wie viel ist das zusammen?`, 'Zusammen:', zusammen, 'Zähle die drei Zahlen zusammen.', `${weg.join(' + ')} = ${zusammen}. So bleibt das Dreieck übrig: ${r.b * r.h} − ${zusammen} = ${f}.`, { art: 'rundherum', ecken: [A, B, c], weg: true }),
      ],
    }
  }
  const quer = s === 1 || z() < 0.6, g = von(z, 3, quer ? 8 : 6), h = von(z, 2, quer ? 6 : 8), f = (g * h) / 2
  if (!Number.isInteger(f)) return null
  /* AB liegt so, dass C mindestens auf einer Seite Platz hat */
  const [lang, tief] = quer ? [FB, FH] : [FH, FB], a = von(z, 0, lang - g), unten = z() < 0.7, t = unten ? von(z, h, tief) : von(z, 0, tief - h), punkt = (p: number, q: number): Z => (quer ? [p, q] : [q, p])
  const A = punkt(a, t), B = punkt(a + g, t), c = punkt(a, unten ? t - h : t + h), v = Math.min(g, 2)
  return {
    schluessel: `${g}|${h}|${quer}`,
    frage: `Die Seite AB ist ${g} lang. Setze C so, dass das Dreieck die Fläche ${f} ${s === 1 ? 'hat' : 'und bei A einen rechten Winkel hat'}. ${KAESTCHEN}`,
    spiel: { art: 'fEcke', b: FB, h: FH, A, B, flaeche: f, ...(s === 2 ? { recht: true } : {}), loesung: c.join() },
    weg: `Das Rechteck ist doppelt so gross: 2 ⋅ ${f} = ${2 * f}. ${2 * f} : ${g} = ${h}. ${s === 1 ? `C liegt also ${h} Kästchen von AB entfernt.` : `Gehe von A aus senkrecht zu AB ${h} Kästchen weit: Dort liegt C.`}`,
    hinweise: ['Was verändert sich, wenn du C weiter weg von AB ziehst?', 'Grundseite mal Höhe ergibt das Doppelte des Dreiecks.', `Das Rechteck mit gleicher Grundseite und Höhe hat die Fläche ${2 * f}.`],
    schritte: () => [
      zk('Verdoppeln', `Das Dreieck soll die Fläche ${f} haben. Ein zweites, gleiches Dreieck dreht sich dazu. Wie gross sind beide zusammen?`, 'Fläche:', 2 * f, 'Es sind zwei gleiche Dreiecke.', `2 ⋅ ${f} = ${2 * f}. So gross sind beide zusammen.`, { art: 'doppelt', g, h, v, lab: [String(g), '?'] }),
      zk('Die Höhe', `Beide zusammen haben die Fläche ${2 * f}. Die Grundseite AB ist ${g} lang. Wie weit ist C von AB entfernt?`, 'Höhe:', h, `Welche Zahl mal ${g} ergibt ${2 * f}?`, `${2 * f} : ${g} = ${h}. C liegt ${h} Kästchen von AB entfernt.`, { art: 'doppelt', g, h, v, da: true, lab: [String(g), '?'] }),
      zk('C wandert', 'Die Ecke C gleitet zur Seite und bleibt gleich weit weg von AB. Wie gross ist die Fläche des Dreiecks danach?', 'Fläche:', f, 'Grundseite und Höhe bleiben gleich. Was heisst das für die Fläche?', `Die Fläche bleibt ${f}. Grundseite und Höhe sind gleich geblieben.`, { art: 'wandert', g, h, v, bis: 0 }),
    ],
  }
})

export const FLAECHEN4: Record<string, FErzeuger> = { 'flaechen4-schieben': schieben, 'flaechen4-hoehe': hoehe, 'flaechen4-halb': halb, 'flaechen4-ecke': ecke }
