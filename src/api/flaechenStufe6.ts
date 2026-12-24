/* «Flächen und Umfang», Level 6: Kreis (docs/STUFENPLAN-FLAECHEN.md). Gerechnet wird mit 3.14, das Ergebnis der π-Taste zählt auch. */
import { von } from './grundStufe1'
import { fehler, sammle, zk, type FErzeuger } from './flaechenBau'
import type { ErkKarte } from './erklaerungKarte'
import { glatt, PI, type FKreis } from './flaechenFigur'
import { kreisZahlen, pizzaFlaeche, type FlaechenSpiel } from './flaechenSpiel'

type Rechnen = Extract<FlaechenSpiel, { art: 'fRechnen' }>
const MIT = ' Rechne mit π\u00a0≈\u00a03.14.'
/** Typische Fehler. Zahlen, die sich fast nicht unterscheiden, wären nicht eindeutig: Dann gilt nur die erste */
const klar = (wert: number, l: [number, string][]) => fehler(wert, l.map(([w, t]) => [glatt(w), t])).filter((f, i, alle) => [wert, ...alle.slice(0, i).map((x) => x.wert)].every((w) => Math.abs(w - f.wert) > w * 0.003))
const einzeln = (wert: number, l: [number, string][]): Rechnen['fehler'] => klar(wert, l).map((f) => ({ werte: [f.wert], text: f.text }))
/** Ein Feld, bei dem auch die π-Taste gilt. «fest»: So viel vom Ergebnis hat nichts mit π zu tun */
const feld = (name: string, wert: number, einheit: string, fest = 0): Rechnen['felder'][number] => ({ name, wert, einheit, genau: fest + ((wert - fest) * Math.PI) / PI })
/** Schritt der Erklärung mit einer Kreis-Zahl: Gerundet und mit der π-Taste gilt sie auch */
const kk = (titel: string, auftrag: string, label: string, n: number, tipp: string, weg: string, k: FKreis, fest = 0): ErkKarte => ({ ...zk(titel, auftrag, label, n, tipp, weg, { art: 'kreis', k }), auch: kreisZahlen(n, fest + ((n - fest) * Math.PI) / PI).map(String) })
const gk = (titel: string, auftrag: string, label: string, n: number, tipp: string, weg: string, k: FKreis) => zk(titel, auftrag, label, n, tipp, weg, { art: 'kreis', k })
const mitte = (x: number) => glatt(x * PI)

/* ═══════ 1. Rad abrollen ═══════ */
const messen = (d: string, was = 'Das Rad ist') => gk('Die Spur messen', `${was} einmal abgerollt. Wie oft passt der Durchmesser ganz auf die Spur?`, 'Mal:', 3, 'Vergleiche den Durchmesser mit der ganzen Spur.', 'Er passt 3-mal, und ein kleines Stück bleibt. Genauer sind es 3.14-mal.', { art: 'rad', d, von: 1, bis: 1, stuecke: 'danach' })
const abrollen = (d: number, e: string) => kk('Umfang berechnen', `Der Umfang ist 3.14-mal so lang wie der Durchmesser. Der Durchmesser ist ${d} ${e}. Wie lang ist der Umfang?`, `${e}:`, mitte(d), 'Rechne Durchmesser mal 3.14.', `${d} ⋅ 3.14 = ${mitte(d)}. Der Umfang ist ${mitte(d)} ${e} lang.`, { art: 'rad', d: `${d} ${e}`, von: 0, bis: 1, stuecke: 'da' })
const rad: FErzeuger = (s) => sammle(9100 + s, (z) => {
  const hinweis1 = 'Wie oft passt der Durchmesser ungefähr auf den Umfang?', hinweis2 = 'Der Umfang ist der Durchmesser mal 3.14.'
  if (s === 1) {
    const d = von(z, 3, 60), wert = mitte(d)
    return {
      schluessel: `${d}`, frage: `Rolle das Rad einmal ab. Sein Durchmesser ist ${d} cm. Wie lang ist die Spur?${MIT}`,
      spiel: { art: 'fRad', d, einheit: 'cm', wert, tipp: 'Die Spur ist etwas länger als 3 Durchmesser. Rechne genau mit 3.14.', fehler: klar(wert, [[2 * wert, 'Du hast den Durchmesser verdoppelt. Er geht schon ganz durch den Kreis.'], [(d * d * PI) / 4, 'Das ist die Fläche des Kreises. Gesucht ist der Weg rundherum.'], [3 * d, 'Du hast mit 3 gerechnet. Es bleibt aber noch ein kleines Stück.'], [wert / 2, 'Das ist nur die Hälfte. Du hast den Radius genommen.']]) },
      weg: `Umfang = Durchmesser mal 3.14: ${d} ⋅ 3.14 = ${wert}. Die Spur ist ${wert} cm lang.`,
      hinweise: [hinweis1, hinweis2, `Rechne ${d} ⋅ 3.14.`], schritte: () => [messen(`${d} cm`), abrollen(d, 'cm')],
    }
  }
  if (s === 2) {
    const r = von(z, 2, 45), d = 2 * r, wert = mitte(d), e = ['cm', 'm'][von(z, 0, 1)]
    return {
      schluessel: `${r}`, frage: `Ein Kreis hat einen Radius von ${r} ${e}. Wie lang ist sein Umfang?${MIT}`,
      spiel: { art: 'fRechnen', felder: [feld('Umfang', wert, e)], tipps: [''], tipp: 'Wie lang ist der Durchmesser? Der Umfang ist etwas mehr als 3-mal so lang.', fehler: einzeln(wert, [[wert / 2, `${r} ${e} ist der Radius. Er geht nur von der Mitte bis zum Rand.`], [r * r * PI, 'Das ist die Fläche des Kreises. Gesucht ist der Weg rundherum.'], [2 * wert, 'Du hast zu oft verdoppelt. Der Durchmesser ist 2-mal der Radius.']]) },
      weg: `Durchmesser: 2 ⋅ ${r} = ${d}. Umfang: ${d} ⋅ 3.14 = ${wert}. Der Umfang ist ${wert} ${e} lang.`,
      hinweise: [hinweis1, hinweis2, `Der Durchmesser ist ${d} ${e}.`],
      schritte: () => [gk('Der Durchmesser', `Der Radius ist ${r} ${e} lang. Er geht von der Mitte bis zum Rand. Wie lang ist der Durchmesser?`, `${e}:`, d, 'Der Durchmesser geht ganz durch den Kreis.', `2 ⋅ ${r} = ${d}. Der Durchmesser ist ${d} ${e} lang.`, { art: 'radius', von: 'Radius', lab: `${r} ${e}`, dann: `${d} ${e}` }), messen(`${d} ${e}`, 'Der Kreis ist wie ein Rad'), abrollen(d, e)],
    }
  }
  const d = 5 * von(z, 4, 15), n = [10, 20, 50, 100][von(z, 0, 3)], eine = mitte(d), alle = glatt(eine * n), wert = glatt(alle / 100)
  return {
    schluessel: `${d}|${n}`, frage: `Ein Rad hat einen Durchmesser von ${d} cm. Es dreht sich ${n}-mal. Wie viele Meter weit rollt es?${MIT}`,
    spiel: { art: 'fRechnen', felder: [feld('Weg', wert, 'm')], tipps: [''], tipp: 'Wie weit kommt das Rad mit einer Umdrehung? Achte auch auf die Einheit.', fehler: einzeln(wert, [[alle, 'So viele Zentimeter sind es. Gesucht sind Meter.'], [eine / 100, 'So weit kommt das Rad mit einer Umdrehung.'], [eine, 'So viele Zentimeter kommt das Rad mit einer Umdrehung weit.'], [wert / 2, 'Das ist nur die Hälfte. Du hast den Radius genommen.'], [2 * wert, 'Du hast den Durchmesser verdoppelt. Er geht schon ganz durch das Rad.']]) },
    weg: `Eine Umdrehung: ${d} ⋅ 3.14 = ${eine} cm. ${n} Umdrehungen: ${n} ⋅ ${eine} = ${alle} cm. Das sind ${wert} m.`,
    hinweise: [hinweis1.replace('auf den Umfang', 'auf die Spur von einer Umdrehung'), 'Bei jeder Umdrehung rollt das Rad so weit, wie sein Umfang lang ist.', `Eine Umdrehung ist ${d} ⋅ 3.14 cm lang.`],
    schritte: () => [messen(`${d} cm`), abrollen(d, 'cm'),
      kk('Viele Umdrehungen', `Mit einer Umdrehung kommt das Rad ${eine} cm weit. Wie viele Zentimeter sind es mit ${n} Umdrehungen?`, 'cm:', alle, 'Jede Umdrehung ist gleich lang.', `${n} ⋅ ${eine} = ${alle}. Das Rad rollt ${alle} cm weit.`, { art: 'rad', d: `${d} cm`, von: 0, bis: 1, stuecke: 'da' }),
      kk('In Meter umrechnen', `Das Rad rollt ${alle} cm weit. Wie viele Meter sind das?`, 'm:', wert, '100 cm sind 1 m.', `${alle} : 100 = ${wert}. Das Rad rollt ${wert} m weit.`, { art: 'rad', d: `${d} cm`, von: 1, bis: 1, stuecke: 'da' })],
  }
})

/* ═══════ 2. Rennbahn ═══════ */
const bahn: FErzeuger = (s) => sammle(9200 + s, (z) => {
  const stuecke = 'Aus welchen Stücken besteht der Weg?', halb = 'Ein halber Kreisbogen ist halb so lang wie der Umfang des ganzen Kreises.'
  if (s === 3) {
    const d = 5 * von(z, 4, 14), l = 10 * von(z, 4, 13), kreis = mitte(d), wert = glatt(2 * l + kreis)
    return {
      schluessel: `${d}|${l}`, frage: `Eine Rennbahn hat zwei gerade Strecken von je ${l} m. An beiden Enden ist ein Halbkreis mit einem Durchmesser von ${d} m. Wie lang ist eine Runde?${MIT}`,
      spiel: { art: 'fRechnen', felder: [feld('Runde', wert, 'm', 2 * l)], tipps: [''], tipp: 'Zähle auf, was zur Runde gehört: zwei gerade Strecken und zwei Kurven.', fehler: einzeln(wert, [[kreis, 'Das sind nur die Kurven. Es fehlen die geraden Strecken.'], [l + kreis, 'Du hast nur eine gerade Strecke gezählt.'], [2 * l + 2 * kreis, 'Du hast zwei ganze Kreise gerechnet. Jede Kurve ist nur ein halber Kreis.'], [2 * l + kreis / 2, 'Du hast nur eine Kurve gezählt.'], [2 * l, 'Das sind nur die geraden Strecken. Es fehlen die Kurven.']]) },
      weg: `Die zwei Kurven sind zusammen ein Kreis: ${d} ⋅ 3.14 = ${kreis}. Die geraden Strecken: 2 ⋅ ${l} = ${2 * l}. Zusammen: ${kreis} + ${2 * l} = ${wert}. Eine Runde ist ${wert} m lang.`,
      hinweise: [stuecke, `${halb} Zähle alle Stücke zusammen, die zum Weg gehören.`, 'Die zwei Kurven ergeben zusammen einen ganzen Kreis.'],
      schritte: () => [
        kk('Die Kurven', `Die zwei Kurven rücken zu einem ganzen Kreis zusammen. Sein Durchmesser ist ${d} m. Wie lang sind beide Kurven zusammen?`, 'm:', kreis, 'Rechne Durchmesser mal 3.14.', `${d} ⋅ 3.14 = ${kreis}. Beide Kurven sind zusammen ${kreis} m lang.`, { art: 'bogen', form: 'bahn', zu: 'ganz', d: `${d} m`, l: `${l} m` }),
        gk('Die geraden Strecken', `Dazwischen liegen zwei gerade Strecken. Jede ist ${l} m lang. Wie lang sind beide zusammen?`, 'm:', 2 * l, 'Es sind zwei gleich lange Strecken.', `2 ⋅ ${l} = ${2 * l}. Beide Strecken sind zusammen ${2 * l} m lang.`, { art: 'bogen', form: 'ganz', zu: 'bahn', d: `${d} m`, l: `${l} m` }),
        kk('Eine Runde', `Die Kurven sind ${kreis} m lang, die geraden Strecken ${2 * l} m. Wie lang ist eine Runde?`, 'm:', wert, 'Zähle beide Längen zusammen.', `${kreis} + ${2 * l} = ${wert}. Eine Runde ist ${wert} m lang.`, { art: 'bogen', form: 'bahn', d: `${d} m`, l: `${l} m` }, 2 * l),
      ],
    }
  }
  const dm = s === 2 && z() < 0.5, e = dm ? 'dm' : 'm', d = s === 1 ? 2 * von(z, 3, 45) : dm ? von(z, 8, 30) : von(z, 3, 24), kreis = mitte(d), bogen = glatt(kreis / 2), wert = s === 1 ? bogen : glatt(bogen + d)
  const schritte = () => [
    kk('Der ganze Kreis', `Zum Bogen gehört ein ganzer Kreis. Sein Durchmesser ist ${d} ${e}. Wie lang ist der Umfang des ganzen Kreises?`, `${e}:`, kreis, 'Rechne Durchmesser mal 3.14.', `${d} ⋅ 3.14 = ${kreis}. Der ganze Kreis hat ${kreis} ${e} Umfang.`, { art: 'bogen', form: 'kurve', zu: 'ganz', d: `${d} ${e}` }),
    kk('Der halbe Kreis', `Der ganze Kreis hat ${kreis} ${e} Umfang. Wie lang ist der halbe Bogen?`, `${e}:`, bogen, 'Teile den Umfang in zwei gleiche Teile.', `${kreis} : 2 = ${bogen}. Der Bogen ist ${bogen} ${e} lang.`, { art: 'bogen', form: 'ganz', zu: 'kurve', d: `${d} ${e}` }),
  ]
  if (s === 1) return {
    schluessel: `${d}`, frage: `Eine Kurve ist ein halber Kreis. Der Durchmesser ist ${d} m. Wie lang ist die Kurve?${MIT}`,
    spiel: { art: 'fRechnen', kreis: { art: 'bogen', form: 'kurve', d: `${d} m` }, felder: [feld('Kurve', wert, 'm')], tipps: [''], tipp: 'Wie lang wäre der ganze Kreis? Die Kurve ist nur ein Teil davon.', fehler: einzeln(wert, [[kreis, 'So lang ist der ganze Kreis. Die Kurve ist nur ein Teil davon.'], [wert / 2, 'Du hast zu oft halbiert. Die Kurve ist ein halber Kreis.'], [wert + d, 'Die gerade Linie gehört nicht zur Kurve.']]) },
    weg: `Der ganze Kreis: ${d} ⋅ 3.14 = ${kreis}. Die Kurve ist die Hälfte: ${kreis} : 2 = ${wert}. Sie ist ${wert} m lang.`,
    hinweise: [stuecke.replace('besteht der Weg', 'besteht ein ganzer Kreis'), halb, `Der ganze Kreis hat einen Umfang von ${kreis} m.`], schritte,
  }
  return {
    schluessel: `${d}`, frage: `${dm ? `Ein Teppich ist ein halber Kreis mit einem Durchmesser von ${d} dm. Rundherum kommt ein Band` : `Ein Blumenbeet ist ein halber Kreis mit einem Durchmesser von ${d} m. Rundherum kommt ein Zaun`}, auch an der geraden Seite. Wie lang ist ${dm ? 'das Band' : 'der Zaun'}?${MIT}`,
    spiel: { art: 'fRechnen', felder: [feld(dm ? 'Band' : 'Zaun', wert, e, d)], tipps: [''], tipp: 'Zähle auf, was zum Rand gehört: der Bogen und die gerade Seite.', fehler: einzeln(wert, [[bogen, `Das ist nur der Bogen. ${dm ? 'Zum Band' : 'Zum Zaun'} gehört auch die gerade Seite.`], [kreis, 'So lang ist der ganze Kreis. Hier ist es nur ein halber Kreis und eine gerade Seite.'], [kreis + d, 'Du hast den ganzen Kreis gerechnet. Der Bogen ist nur die Hälfte davon.'], [bogen + d / 2, 'Die gerade Seite ist so lang wie der ganze Durchmesser.']]) },
    weg: `Der ganze Kreis: ${d} ⋅ 3.14 = ${kreis}. Der Bogen: ${kreis} : 2 = ${bogen}. Mit der geraden Seite: ${bogen} + ${d} = ${wert}. ${dm ? 'Das Band' : 'Der Zaun'} ist ${wert} ${e} lang.`,
    hinweise: [stuecke, `${halb} Zähle alle Stücke zusammen, die zum Weg gehören.`, `Der ganze Kreis hat einen Umfang von ${kreis} ${e}.`],
    schritte: () => [...schritte(), kk('Die gerade Seite', `Der Bogen ist ${bogen} ${e} lang. Dazu kommt die gerade Seite mit ${d} ${e}. Wie lang ist der ganze Rand?`, `${e}:`, wert, 'Zähle Bogen und gerade Seite zusammen.', `${bogen} + ${d} = ${wert}. Der ganze Rand ist ${wert} ${e} lang.`, { art: 'bogen', form: 'kurve', zu: 'beet', d: `${d} ${e}` }, d)],
  }
})

/* ═══════ 3. Kreis zerschneiden ═══════ */
const kreis: FErzeuger = (s) => sammle(9300 + s, (z) => {
  const hinweis1 = 'Welcher Figur gleichen die Stücke, wenn sie nebeneinanderliegen?', hinweis2 = 'Die Fläche ist Radius mal Radius mal 3.14.'
  const r = von(z, 2, s === 3 ? 15 : 30), d = 2 * r, wert = mitte(r * r), halb = mitte(r), cm = `${r} cm`
  const flaeche = (): ErkKarte[] => [
    kk('Der halbe Umfang', `Der Kreis hat den Radius ${r} cm. Seine Stücke legen sich zu einem Streifen. Unten liegt der halbe Umfang: Radius mal 3.14. Wie lang ist er?`, 'cm:', halb, `Rechne ${r} ⋅ 3.14.`, `${r} ⋅ 3.14 = ${halb}. Der Streifen ist fast ${halb} cm lang.`, { art: 'streifen', n: 32, r: cm }),
    kk('Fast ein Rechteck', `Der Streifen ist fast ein Rechteck. Er ist ${halb} cm lang und ${r} cm hoch. Wie gross ist die Fläche?`, 'cm²:', wert, 'Rechne Länge mal Höhe.', `${halb} ⋅ ${r} = ${wert}. So gross ist auch der Kreis: ${wert} cm².`, { art: 'streifen', n: 32, r: cm, halb: `${halb} cm`, da: true }),
  ]
  if (s === 1) return {
    schluessel: `${r}`, frage: `Schneide den Kreis in immer feinere Stücke. Sein Radius ist ${r} cm. Wie gross ist seine Fläche?${MIT}`,
    spiel: { art: 'fSchneiden', r, einheit: 'cm', wert, tipp: 'Der Streifen ist fast ein Rechteck. Wie lang und wie hoch ist er?', fehler: klar(wert, [[mitte(d), 'Das ist der Umfang. Gesucht ist die Fläche.'], [halb, 'Du hast den Radius nur einmal genommen. Denke an das Rechteck aus den Stücken.'], [mitte(d * d), 'Du hast mit dem Durchmesser gerechnet. Das Rechteck ist aber nur so hoch wie der Radius.'], [r * r, 'Radius mal Radius ist erst der Anfang. Es fehlt noch mal 3.14.']]) },
    weg: `Radius mal Radius mal 3.14: ${r} ⋅ ${r} ⋅ 3.14 = ${wert}. Die Fläche ist ${wert} cm².`,
    hinweise: [hinweis1, hinweis2, `Radius mal Radius ergibt ${r * r}.`], schritte: flaeche,
  }
  if (s === 2) return {
    schluessel: `${d}`, frage: `Ein Kreis hat einen Durchmesser von ${d} cm. Wie gross ist seine Fläche?${MIT}`,
    spiel: { art: 'fRechnen', felder: [feld('Fläche', wert, 'cm²')], tipps: [''], tipp: 'Wie lang ist der Radius? Rechne dann Radius mal Radius mal 3.14.', fehler: einzeln(wert, [[mitte(d * d), `${d} cm ist der Durchmesser. Für die Fläche brauchst du den Radius.`], [mitte(d), 'Das ist der Umfang. Gesucht ist die Fläche.'], [halb, 'Du hast den Radius nur einmal genommen. Es braucht Radius mal Radius.'], [r * r, 'Radius mal Radius ist erst der Anfang. Es fehlt noch mal 3.14.']]) },
    weg: `Radius: ${d} : 2 = ${r}. Fläche: ${r} ⋅ ${r} ⋅ 3.14 = ${wert}. Die Fläche ist ${wert} cm².`,
    hinweise: [hinweis1.replace('Welcher Figur', 'Du schneidest einen Kreis in viele Stücke. Welcher Figur'), hinweis2, `Der Radius ist ${r} cm.`],
    schritte: () => [gk('Der Radius', `Der Durchmesser ist ${d} cm lang. Der Radius geht nur von der Mitte bis zum Rand. Wie lang ist er?`, 'cm:', r, 'Der Radius ist halb so lang wie der Durchmesser.', `${d} : 2 = ${r}. Der Radius ist ${r} cm lang.`, { art: 'radius', von: 'Durchmesser', lab: `${d} cm`, dann: cm }), ...flaeche()],
  }
  /* Manchmal ist der Durchmesser gesucht */
  const durch = z() < 0.5, gesucht = durch ? d : r, name = durch ? 'Durchmesser' : 'Radius', zurueck = (x: number) => x * Math.sqrt(PI / Math.PI)
  return {
    schluessel: `${r}|${durch}`, frage: `Ein Kreis hat eine Fläche von ${wert} cm². Wie lang ist sein ${name}?${MIT}`,
    spiel: { art: 'fRechnen', felder: [{ name, wert: gesucht, einheit: 'cm', genau: zurueck(gesucht) }], tipps: [''], tipp: 'Radius mal Radius mal 3.14 ergibt die Fläche. Rechne rückwärts.', fehler: einzeln(gesucht, [[r * r, `Das ist Radius mal Radius. Gesucht ist der ${name}${durch ? '' : ' allein'}.`], [durch ? r : d, durch ? 'Das ist der Radius. Gesucht ist der Durchmesser.' : 'Das ist der Durchmesser. Gesucht ist der Radius.'], [(r * r) / 2, 'Du hast halbiert. Suche eine Zahl, die mal sich selbst genommen wird.'], [r * r * 2, 'Du hast verdoppelt. Suche zuerst eine Zahl, die mal sich selbst genommen wird.']]) },
    weg: `Radius mal Radius: ${wert} : 3.14 = ${r * r}. ${r} ⋅ ${r} = ${r * r}, also ist der Radius ${r} cm lang.${durch ? ` Der Durchmesser ist 2 ⋅ ${r} = ${d} cm lang.` : ''}`,
    hinweise: ['Mit welchen Schritten berechnest du die Fläche eines Kreises? Gehe sie rückwärts.', hinweis2, `Rechne zuerst ${wert} : 3.14.`],
    schritte: () => [
      gk('Rückwärts rechnen', `Radius mal Radius mal 3.14 ergibt die Fläche, hier ${wert} cm². Wie viel ist Radius mal Radius?`, 'Zahl:', r * r, `Welche Zahl mal 3.14 ergibt ${wert}?`, `${wert} : 3.14 = ${r * r}. Radius mal Radius ist ${r * r}.`, { art: 'streifen', n: 32, r: '?', halb: '? ⋅ 3.14' }),
      gk('Der Radius', `Radius mal Radius ist ${r * r}. Welche Zahl mal sich selbst ergibt ${r * r}?`, 'cm:', r, 'Probiere aus: 2 ⋅ 2, 3 ⋅ 3, 4 ⋅ 4 und so weiter.', `${r} ⋅ ${r} = ${r * r}. Der Radius ist ${r} cm lang.`, { art: 'streifen', n: 32, r: '?', halb: '? ⋅ 3.14', da: true }),
      ...(durch ? [gk('Der Durchmesser', `Der Radius ist ${r} cm lang. Wie lang ist der Durchmesser?`, 'cm:', d, 'Der Durchmesser geht ganz durch den Kreis.', `2 ⋅ ${r} = ${d}. Der Durchmesser ist ${d} cm lang.`, { art: 'radius', von: 'Radius', lab: cm, dann: `${d} cm` })] : []),
    ],
  }
})

/* ═══════ 4. Pizza-Vergleich ═══════ */
const ZAHLWORT = ['', 'eine Pizza', 'zwei Pizzas', 'drei Pizzas', 'vier Pizzas']
const pizza: FErzeuger = (s) => sammle(9400 + s, (z) => {
  const welche = 'Welche Kreise brauchst du, und wie lang ist ihr Radius?', vergleiche = 'Berechne beide Flächen und vergleiche sie.', rechne = 'Rechne Radius mal Radius mal 3.14.'
  if (s === 1) {
    const f = [2, 2, 3, 3, 4, 5][von(z, 0, 5)], r = von(z, f === 5 ? 4 : 5, Math.floor(60 / f / 1.5)), R = f * r, wert = f * f, klein = mitte(r * r), gross = mitte(R * R), k: FKreis = { art: 'pizzas', r, R, lab: [`Radius ${r} cm`, `Radius ${R} cm`] }
    return {
      schluessel: `${r}|${R}`, frage: `Die kleine Pizza hat einen Radius von ${r} cm, die grosse einen von ${R} cm. Wie viel mal so gross ist die Fläche der grossen Pizza?`,
      spiel: { art: 'fRechnen', kreis: k, felder: [{ name: 'Fläche', wert, einheit: 'mal so gross' }], tipps: [''], tipp: 'Berechne beide Flächen. Wie oft passt die kleine in die grosse?', fehler: einzeln(wert, [[f, 'So viel mal so lang ist der Radius. Die Pizza wird aber in der Länge und in der Breite grösser.'], [2 * f, 'Du hast verdoppelt. Die Pizza wird in der Länge und in der Breite grösser.'], [R - r, 'Das ist der Unterschied der Radien. Gesucht ist, wie oft die kleine Fläche in die grosse passt.']]) },
      weg: `Kleine Pizza: ${r} ⋅ ${r} ⋅ 3.14 = ${klein}. Grosse Pizza: ${R} ⋅ ${R} ⋅ 3.14 = ${gross}. ${gross} : ${klein} = ${wert}. Sie ist ${wert}-mal so gross.`,
      hinweise: ['Wird die Pizza nur in der Breite grösser oder auch in der Länge? Schau das Bild an.', vergleiche, `Die kleine Pizza hat ${klein} cm².`],
      schritte: () => [
        kk('Die kleine Pizza', `Die kleine Pizza hat einen Radius von ${r} cm. Wie gross ist ihre Fläche? Rechne mit 3.14.`, 'cm²:', klein, rechne, `${r} ⋅ ${r} ⋅ 3.14 = ${klein}. Die kleine Pizza hat ${klein} cm².`, k),
        kk('Die grosse Pizza', `Die grosse Pizza hat einen Radius von ${R} cm. Wie gross ist ihre Fläche? Rechne mit 3.14.`, 'cm²:', gross, rechne, `${R} ⋅ ${R} ⋅ 3.14 = ${gross}. Die grosse Pizza hat ${gross} cm².`, k),
        gk('Vergleichen', `Die kleine hat ${klein} cm², die grosse ${gross} cm². Wie oft passt die kleine Fläche in die grosse?`, 'Mal:', wert, 'Teile die grosse Fläche durch die kleine.', `${gross} : ${klein} = ${wert}. ${f} ⋅ ${f} ist auch ${wert}: Länge und Breite wachsen.`, k),
      ],
    }
  }
  if (s === 2) {
    const n = von(z, 2, 4), klein = 2 * von(z, 7, 16), gleich = n === 4 && z() < 0.35, gross = gleich ? 2 * klein : 2 * von(z, 12, 24), v = (n * klein * klein) / (gross * gross)
    if (gross <= klein || gross > 48 || v < 0.65 || v > 1.5 || (v !== 1 && Math.abs(v - 1) < 0.04)) return null
    const l = [{ n, d: klein }, { n: 1, d: gross }], [a, b] = z() < 0.5 ? l : [l[1], l[0]], [fa, fb] = [a, b].map(pizzaFlaeche)
    const text = (x: { n: number; d: number }) => `${ZAHLWORT[x.n]} mit ${x.n > 1 ? 'je ' : ''}${x.d} cm Durchmesser`, ra = a.d / 2, eine = mitte(ra * ra)
    const karten = (x: { n: number; d: number }, name: string): ErkKarte[] => {
      const r = x.d / 2, e = mitte(r * r), g = pizzaFlaeche(x), k: FKreis = { art: 'pizzas', r: a.d, R: b.d, durch: true, lab: [`A: ${a.n} ⋅ ${a.d} cm`, `B: ${b.n} ⋅ ${b.d} cm`] }
      return [kk(`Angebot ${name}`, `${x.n > 1 ? 'Eine' : 'Die'} Pizza von Angebot ${name} hat ${x.d} cm Durchmesser, also ${r} cm Radius. Wie gross ist sie?`, 'cm²:', e, rechne, `${r} ⋅ ${r} ⋅ 3.14 = ${e}. ${x.n > 1 ? 'Eine' : 'Die'} Pizza hat ${e} cm².`, k), ...(x.n > 1 ? [kk('Alle zusammen', `Angebot ${name} hat ${ZAHLWORT[x.n]}. Jede hat ${e} cm². Wie viel ist das zusammen?`, 'cm²:', g, 'Alle Pizzas sind gleich gross.', `${x.n} ⋅ ${e} = ${g}. Angebot ${name} hat ${g} cm².`, k)] : [])]
    }
    return {
      schluessel: `${n}|${klein}|${gross}`, frage: `Angebot A: ${text(a)}. Angebot B: ${text(b)}. Wie gross sind die Flächen, und wo bekommst du mehr Pizza?${MIT}`,
      spiel: { art: 'fPizza', a, b },
      weg: `A: ${a.n > 1 ? `${a.n} ⋅ ` : ''}${ra} ⋅ ${ra} ⋅ 3.14 = ${fa} cm². B: ${b.n > 1 ? `${b.n} ⋅ ` : ''}${b.d / 2} ⋅ ${b.d / 2} ⋅ 3.14 = ${fb} cm². ${fa === fb ? 'Beide Angebote sind gleich gross.' : `Bei Angebot ${fa > fb ? 'A' : 'B'} bekommst du mehr.`}`,
      hinweise: [welche, vergleiche, `${a.n > 1 ? 'Eine' : 'Die'} Pizza von Angebot A hat ${a.n > 1 ? `${eine} cm²` : `einen Radius von ${ra} cm`}.`],
      schritte: () => [...karten(a, 'A'), ...karten(b, 'B')],
    }
  }
  const R = von(z, 5, 18), r = von(z, 2, R - 1), ganz = mitte(R * R), innen = mitte(r * r), wert = glatt(ganz - innen)
  if (r < R * 0.4) return null
  const k: FKreis = { art: 'pizzas', r, R, innen: true, lab: [`Radius ${R} cm, innen ${r} cm`, ''] }
  return {
    schluessel: `${R}|${r}`, frage: `Eine Pizza hat einen Radius von ${R} cm. Der Belag in der Mitte ist ein Kreis mit einem Radius von ${r} cm. Wie gross ist die Fläche des Randes ohne Belag?${MIT}`,
    spiel: { art: 'fRechnen', felder: [feld('Rand', wert, 'cm²')], tipps: [''], tipp: 'Berechne die ganze Pizza und den Kreis in der Mitte. Was bleibt übrig?', fehler: einzeln(wert, [[ganz, 'Das ist die ganze Pizza. Der Belag in der Mitte gehört nicht zum Rand.'], [innen, 'Das ist nur der Belag in der Mitte. Gesucht ist der Rand.'], [mitte((R - r) ** 2), 'Du hast zuerst die Radien abgezogen. Berechne beide Kreise einzeln.'], [ganz + innen, 'Du hast zusammengezählt. Der Belag gehört aber nicht zum Rand.']]) },
    weg: `Ganze Pizza: ${R} ⋅ ${R} ⋅ 3.14 = ${ganz}. Belag: ${r} ⋅ ${r} ⋅ 3.14 = ${innen}. Rand: ${ganz} − ${innen} = ${wert}. Er ist ${wert} cm² gross.`,
    hinweise: [welche, 'Nimm von der ganzen Pizza den Kreis in der Mitte weg.', `Die ganze Pizza hat ${ganz} cm².`],
    schritte: () => [
      kk('Die ganze Pizza', `Die ganze Pizza hat einen Radius von ${R} cm. Wie gross ist sie? Rechne mit 3.14.`, 'cm²:', ganz, rechne, `${R} ⋅ ${R} ⋅ 3.14 = ${ganz}. Die ganze Pizza hat ${ganz} cm².`, k),
      kk('Der Belag', `Der Belag in der Mitte hat einen Radius von ${r} cm. Wie gross ist er? Rechne mit 3.14.`, 'cm²:', innen, rechne, `${r} ⋅ ${r} ⋅ 3.14 = ${innen}. Der Belag hat ${innen} cm².`, k),
    ],
  }
})

export const FLAECHEN6: Record<string, FErzeuger> = { 'flaechen6-rad': rad, 'flaechen6-bahn': bahn, 'flaechen6-kreis': kreis, 'flaechen6-pizza': pizza }
