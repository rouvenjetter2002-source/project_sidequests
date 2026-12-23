/* «Flächen und Umfang», Level 2: Rechteck und Quadrat berechnen (docs/STUFENPLAN-FLAECHEN.md). */
import { von } from './grundStufe1'
import { gemischt, sammle, zk, type FErzeuger, type Zufall } from './flaechenBau'
import type { FlaechenSpiel, FWunsch } from './flaechenSpiel'
import type { ErkKarte } from './erklaerungKarte'

const waehle = <T,>(z: Zufall, l: readonly T[]): T => l[von(z, 0, l.length - 1)]
type Fehler = Extract<FlaechenSpiel, { art: 'fRechnen' }>['fehler']
/** Typische Fehler mit einer Zahl: nie die Lösung selbst und jede Zahl nur einmal */
const einzeln = (wert: number, l: [number, string][]): Fehler => l.filter(([w], i) => w !== wert && w > 0 && Number.isInteger(w) && l.findIndex((x) => x[0] === w) === i).map(([w, text]) => ({ werte: [w], text }))

/* ═══════ 1. Rand oder innen? ═══════ */
/** Karte und der Satz, der beim dritten Hinweis dazu hilft */
const RAND: [string, string][] = [
  ['Einen Zaun um das Beet bauen', 'Der Zaun steht am Rand des Beets.'],
  ['Eine Lichterkette rund um das Fenster hängen', 'Die Lichterkette folgt dem Rahmen des Fensters.'],
  ['Einmal um den Sportplatz laufen', 'Du läufst dem Rand des Sportplatzes entlang.'],
  ['Ein Band an den Rand der Tischdecke nähen', 'Das Band liegt nur am Rand der Tischdecke.'],
  ['Ein Absperrband rund um die Baustelle spannen', 'Das Band geht einmal um die Baustelle herum.'],
  ['Randsteine rund um den Platz setzen', 'Die Randsteine liegen am Rand des Platzes.'],
  ['Die Linie rund um das Spielfeld malen', 'Die Linie geht einmal um das Spielfeld herum.'],
  ['Eine Hecke rund um den Garten pflanzen', 'Die Hecke wächst am Rand des Gartens.'],
  ['Leisten am Rand des Zimmerbodens anbringen', 'Die Leisten liegen dort, wo der Boden an die Wand stösst.'],
  ['Holzleisten für einen Bilderrahmen kaufen', 'Die Leisten gehen einmal um das Bild herum.'],
]
const INNEN: [string, string][] = [
  ['Rasen säen', 'Der Rasen wächst überall im Garten.'],
  ['Eine Wand streichen', 'Die Farbe kommt auf die ganze Wand.'],
  ['Das Zimmer mit Teppich auslegen', 'Der Teppich bedeckt den ganzen Boden.'],
  ['Das Dach mit Ziegeln decken', 'Die Ziegel liegen auf dem ganzen Dach.'],
  ['Eine Fensterscheibe putzen', 'Du putzt die ganze Scheibe.'],
  ['Einen Platz mit Platten belegen', 'Die Platten bedecken den ganzen Platz.'],
  ['Ein Blatt Papier ganz ausmalen', 'Die Farbe kommt auf das ganze Blatt.'],
  ['Eine Tischplatte lackieren', 'Der Lack kommt auf die ganze Tischplatte.'],
  ['Ein Gemüsefeld mit Folie abdecken', 'Die Folie bedeckt das ganze Feld.'],
  ['Eine Pinnwand mit Stoff bespannen', 'Der Stoff bedeckt die ganze Pinnwand.'],
]
const BEIDES: [string, string][] = [
  ['Im Zimmer den Boden legen und rundherum Leisten anbringen', 'Der Boden füllt das Zimmer, die Leisten liegen am Rand.'],
  ['Ein Bild bemalen und einrahmen', 'Die Farbe kommt auf das Bild, der Rahmen aussen herum.'],
  ['Ein Beet mit Folie abdecken und einzäunen', 'Die Folie bedeckt das Beet, der Zaun steht am Rand.'],
  ['Einen Teppich weben und rundherum Fransen annähen', 'Der Teppich ist innen, die Fransen sind am Rand.'],
  ['Eine Tischplatte lackieren und rundherum ein Band aufkleben', 'Der Lack kommt auf die Platte, das Band an den Rand.'],
  ['Ein Spielfeld mit Rasen bedecken und die Linie rundherum malen', 'Der Rasen ist innen, die Linie ist am Rand.'],
  ['Den Rasen mähen und rundherum eine Hecke pflanzen', 'Der Rasen ist innen, die Hecke wächst am Rand.'],
]
/** Rechteckige Dinge mit Länge und Breite. Umfang und Fläche passen darum zusammen */
const DINGE: [string, number, number, string][] = [
  ['Tischtuch', 2, 1, 'm'], ['Garten', 8, 6, 'm'], ['Zimmer', 5, 4, 'm'], ['Teppich', 3, 2, 'm'], ['Beet', 6, 3, 'm'], ['Pausenplatz', 20, 10, 'm'], ['Terrasse', 4, 4, 'm'],
  ['Sandkasten', 3, 3, 'm'], ['Heft', 20, 15, 'cm'], ['Foto', 15, 10, 'cm'], ['Postkarte', 14, 10, 'cm'], ['Briefmarke', 4, 3, 'cm'], ['Handy', 15, 7, 'cm'], ['Buch', 25, 20, 'cm'],
]
/** Zwei Karten, die jede Erklärung braucht: Zaun und Rasen am gleichen Beet */
function beetSchritte(b: number, h: number): ErkKarte[] {
  return [
    zk('Der Zaun am Rand', `Ein Beet ist ${b} m lang und ${h} m breit. Rundherum kommt ein Zaun. Wie viele Meter Zaun braucht es?`, 'Meter:', 2 * (b + h), 'Gehe einmal ganz um das Beet herum. Zähle alle vier Seiten.', `${b} + ${h} + ${b} + ${h} = ${2 * (b + h)}. Der Zaun zeigt den Umfang: ${2 * (b + h)} m.`, { art: 'feld', b, h, reihen: 0, zaun: 'danach', lab: [`${b} m`, `${h} m`] }),
    zk('Der Rasen innen', 'Jetzt kommt Rasen auf das ganze Beet. Jedes Quadrat ist 1 m² gross. Wie viele Quadrate sind es?', 'Quadrate:', b * h, `In einer Reihe liegen ${b} Quadrate. Zähle, wie viele Reihen es sind.`, `${h} ⋅ ${b} = ${b * h}. Der Rasen zeigt die Fläche: ${b * h} m².`, { art: 'feld', b, h, reihen: 0, bis: h, lab: [`${b} m`, `${h} m`] }),
  ]
}
const strecken = (b: number, h: number) => zk('Gleicher Zaun, anderes Beet', `Das Beet wird 1 m länger und 1 m schmaler. Der Zaun bleibt gleich lang. Wie viele Quadrate Rasen sind es jetzt?`, 'Quadrate:', (b + 1) * (h - 1), `Das Beet ist jetzt ${b + 1} m lang und ${h - 1} m breit.`, `${h - 1} ⋅ ${b + 1} = ${(b + 1) * (h - 1)}. Der Umfang ist gleich, die Fläche nicht.`, { art: 'feld', b, h, reihen: h, zaun: 'da', zu: [b + 1, h - 1] })
const sortieren: FErzeuger = (s) => sammle(7500 + s, (z) => {
  let karten: { text: string; korb: number; hilfe: string }[]
  if (s === 2) {
    const l = gemischt(z, [...DINGE]).slice(0, 4), art = (o: (typeof DINGE)[number], innen: boolean) => {
      const [name, b, h, e] = o
      return { text: `${name}: ${innen ? b * h : 2 * (b + h)} ${e}${innen ? '²' : ''}`, korb: innen ? 1 : 0, hilfe: innen ? `Bei «${name}: ${b * h} ${e}²» wurden Quadrate gezählt.` : `Bei «${name}: ${2 * (b + h)} ${e}» wurde eine Strecke gemessen.` }
    }
    /* Zum ersten Ding gibt es beide Angaben, damit nur die Einheit hilft */
    const erst = von(z, 0, 1) === 1
    karten = [art(l[0], false), art(l[0], true), art(l[1], erst), art(l[2], !erst), art(l[3], von(z, 0, 1) === 1)]
  } else {
    const nimm = (l: [string, string][], n: number, korb: number) => gemischt(z, [...l]).slice(0, n).map(([text, hilfe]) => ({ text, korb, hilfe }))
    if (s === 1) { const r = von(z, 1, 3); karten = [...nimm(RAND, r, 0), ...nimm(INNEN, 4 - r, 1)] }
    else { const n = von(z, 1, 2); karten = [...nimm(BEIDES, n, 2), ...nimm(RAND, n === 1 ? 2 : von(z, 1, 2), 0), ...nimm(INNEN, 2, 1)].slice(0, 5) }
    if (s === 3 && !karten.some((k) => k.korb === 1)) return null
  }
  karten = gemischt(z, karten)
  const koerbe = ['Umfang', 'Fläche', ...(s === 3 ? ['beides'] : [])]
  const tipp = (k: number) => (s === 2 ? 'Schau auf die Einheit. Mit einem Meter misst man eine Strecke, mit einem Quadratmeter zählt man Quadrate.' : k === 2 ? 'Lies sie noch einmal genau. Werden dort zwei Dinge gemacht?' : 'Geht es dort um den Rand oder um das Innere?')
  const b = von(z, 4, 7), h = von(z, 3, b - 1)
  return {
    schluessel: karten.map((k) => k.text).sort().join('|'),
    frage: s === 2 ? 'Welche Angabe ist ein Umfang, welche ist eine Fläche? Sortiere die Karten.' : 'Was musst du wissen: den Umfang oder die Fläche? Sortiere die Karten.',
    spiel: { art: 'wSortieren', karten: karten.map((k) => ({ text: k.text })), koerbe, richtig: karten.map((k) => k.korb), tipps: karten.map((k) => tipp(k.korb)) },
    weg: s === 2 ? 'Mit m und cm misst man den Umfang, mit m² und cm² die Fläche.' : `Beim Umfang geht es um den Rand, bei der Fläche um das Innere.${s === 3 ? ' Bei «beides» braucht es den Rand und das Innere.' : ''}`,
    hinweise: [s === 2 ? 'Welche Einheit steht hinter der Zahl?' : 'Stell dir vor, du machst es selbst. Wo arbeitest du?', s === 2 ? 'Der Umfang ist eine Länge. Die Fläche misst man mit Quadraten.' : 'Der Umfang ist der Weg rundherum. Die Fläche ist alles, was innen liegt.', karten[0].hilfe],
    schritte: () => [...beetSchritte(b, h), strecken(b, h)],
  }
})

/* ═══════ 2. Rechteck nach Wunsch ═══════ */
const B = 10, H = 8
const rechteckText = (b: number, h: number) => (b <= B && h <= H ? `0,0,${b},${h}` : `0,0,${h},${b}`)
const passt = (b: number, h: number) => (b <= B && h <= H) || (h <= B && b <= H)
const haelfte = (u: number, b: number, h: number) => zk('Der halbe Umfang', `Länge und Breite sind zusammen die Hälfte vom Umfang. Wie viel ist die Hälfte von ${u}?`, 'Hälfte:', u / 2, `Welche Zahl musst du verdoppeln, damit es ${u} gibt?`, `${u} : 2 = ${u / 2}. Länge und Breite sind zusammen ${u / 2}.`, { art: 'paare', b, h, ohne: 'immer' })
const wunsch: FErzeuger = (s) => sammle(7600 + s, (z) => {
  if (s === 1) {
    const a = von(z, 2, 8), c = von(z, 2, 10), f = a * c
    if (!passt(a, c) || f === 2 * (a + c) || f < 6) return null
    return {
      schluessel: `${f}|${a}`,
      frage: `Zeichne ein Rechteck mit der Fläche ${f}. Eine Seite soll ${a} lang sein.`,
      spiel: { art: 'fZiehen', b: B, h: H, ziele: [{ flaeche: f, seite: a }], loesung: [rechteckText(c, a)] },
      weg: `Eine Seite ist ${a} lang, die andere ${c}: ${a} ⋅ ${c} = ${f}.`,
      hinweise: ['Was ist gesucht: der Weg rundherum oder die Kästchen innen?', 'Länge mal Breite ergibt die Fläche.', `In einer Reihe liegen ${a} Kästchen.`],
      schritte: () => [
        zk('Zwei Reihen', `Eine Seite ist ${a} lang. In jeder Reihe liegen also ${a} Kästchen. Wie viele Kästchen sind es in zwei Reihen?`, 'Kästchen:', 2 * a, `Rechne 2 ⋅ ${a}.`, `2 ⋅ ${a} = ${2 * a}. Jede Reihe bringt ${a} Kästchen dazu.`, { art: 'feld', b: a, h: c, reihen: 1, bis: 2, offen: true }),
        zk('Alle Reihen', `Es sollen ${f} Kästchen werden. Wie viele Reihen mit ${a} Kästchen braucht es?`, 'Reihen:', c, `Wie oft passt ${a} in ${f}?`, `${f} : ${a} = ${c}. So lang ist die andere Seite.`, { art: 'feld', b: a, h: c, reihen: 1, bis: c, offen: true }),
      ],
    }
  }
  if (s === 2) {
    /* Kleine und mittlere Umfänge mit mindestens zwei Rechtecken; manchmal ist eine Seite schon verlangt */
    const halb = von(z, 5, 16), u = 2 * halb, alle = Array.from({ length: Math.floor(halb / 2) }, (_, i) => [halb - i - 1, i + 1] as const).filter(([b, h]) => passt(b, h))
    const seite = von(z, 0, 2) ? von(z, 1, 8) : undefined
    const mit = seite === undefined ? alle[alle.length - 1] : alle.find((r) => r[0] === seite || r[1] === seite)
    if (alle.length < 2 || !mit) return null
    const ander = alle.filter((r) => r !== mit), zwei = ander[ander.length - 1], ziele: FWunsch[] = [{ umfang: u }, { umfang: u }]
    if (seite !== undefined) ziele[0].seite = seite
    const bei = seite ?? mit[1]
    return {
      schluessel: `${u}|${seite ?? ''}`,
      frage: `Zeichne zwei verschiedene Rechtecke mit dem Umfang ${u}.${seite !== undefined ? ` Beim ersten soll eine Seite ${seite} lang sein.` : ''}`,
      spiel: { art: 'fZiehen', b: B, h: H, ziele, loesung: [rechteckText(...mit), rechteckText(...zwei)] },
      weg: `Länge und Breite sind zusammen ${halb}, zum Beispiel ${mit[0]} und ${mit[1]} oder ${zwei[0]} und ${zwei[1]}.`,
      hinweise: ['Was ist gesucht: der Weg rundherum oder die Kästchen innen?', 'Länge und Breite zusammen sind der halbe Umfang.', `Die Hälfte von ${u} ist ${halb}.`],
      schritte: () => [
        haelfte(u, mit[0], mit[1]),
        zk('Das erste Rechteck', `Länge und Breite sind zusammen ${halb}. Eine Seite ist ${bei} lang. Wie lang ist die andere?`, 'Andere Seite:', halb - bei, `Wie viel fehlt von ${bei} bis ${halb}?`, `${halb} − ${bei} = ${halb - bei}.`, { art: 'paare', b: mit[0], h: mit[1], weg: bei === mit[0] ? 'lang' : 'kurz' }),
        zk('Das zweite Rechteck', `Jetzt ist eine Seite ${zwei[1]} lang. Wie lang ist die andere? Der Umfang bleibt ${u}.`, 'Andere Seite:', zwei[0], `Beide Seiten sind zusammen wieder ${halb}.`, `${halb} − ${zwei[1]} = ${zwei[0]}. Andere Seiten, gleicher Umfang.`, { art: 'feld', b: mit[0], h: mit[1], reihen: mit[1], zaun: 'da', zu: [zwei[0], zwei[1]] }),
      ],
    }
  }
  const b = von(z, 2, 10), h = von(z, 1, 8), u = 2 * (b + h), f = b * h
  if (h > b || u === f || b + h < 5) return null
  /* Ein Versuch daneben: gleicher Umfang, andere Fläche */
  const [vb, vh] = h > 1 ? [b + 1, h - 1] : [b - 1, h + 1]
  return {
    schluessel: `${u}|${f}`,
    frage: `Zeichne ein Rechteck mit dem Umfang ${u} und der Fläche ${f}.`,
    spiel: { art: 'fZiehen', b: B, h: H, ziele: [{ umfang: u, flaeche: f }], loesung: [rechteckText(b, h)] },
    weg: `Länge und Breite sind zusammen ${b + h}. Mit ${b} und ${h} stimmt auch die Fläche: ${b} ⋅ ${h} = ${f}.`,
    hinweise: ['Womit beginnst du: mit dem Umfang oder mit der Fläche?', 'Länge und Breite zusammen sind der halbe Umfang.', `Länge und Breite sind zusammen ${b + h}.`],
    schritte: () => [
      haelfte(u, vb, vh),
      zk('Ein Versuch', `${vb} und ${vh} sind zusammen ${b + h}. Der Umfang stimmt also. Wie gross ist die Fläche?`, 'Fläche:', vb * vh, `Rechne ${vb} ⋅ ${vh}.`, `${vb} ⋅ ${vh} = ${vb * vh}. Gesucht ist ${f}, also braucht es andere Seiten.`, { art: 'feld', b: vb, h: vh, reihen: 0, bis: vh }),
    ],
  }
})

/* ═══════ 3. Zimmer ausmessen ═══════ */
interface Ort { ein: string; er: string }
const M = (n: string): Ort => ({ ein: `Ein ${n}`, er: 'er' }), F = (n: string): Ort => ({ ein: `Eine ${n}`, er: 'sie' }), N = (n: string): Ort => ({ ein: `Ein ${n}`, er: 'es' })
const KLEIN = [N('Zimmer'), M('Garten'), F('Terrasse'), N('Beet')], GROSS = [M('Garten'), M('Pausenplatz'), N('Spielfeld'), M('Saal')]
const zimmer: FErzeuger = (s) => sammle(7700 + s, (z) => {
  const a = s === 1 ? von(z, 3, 10) : s === 2 ? von(z, 11, 20) : von(z, 2, 9) + 0.5, c = s === 1 ? von(z, 2, 8) : s === 2 ? von(z, 4, 12) : von(z, 2, 9)
  const b = Math.max(a, c), h = Math.min(a, c), u = 2 * (b + h), f = b * h, ort = waehle(z, s === 2 ? GROSS : KLEIN)
  if (b === h || u === f) return null
  const ganze = Math.floor(a)
  return {
    schluessel: `${b}|${h}`,
    frage: `${ort.ein} ist ${b} m lang und ${h} m breit. Berechne den Umfang und die Fläche.`,
    spiel: {
      art: 'fRechnen', ...(s === 1 ? { plan: { b, h, tb: `${b} m`, th: `${h} m` } } : {}),
      felder: [{ name: 'Umfang', wert: u, einheit: 'm' }, { name: 'Fläche', wert: f, einheit: 'm²' }],
      fehler: [
        { werte: [f, u], text: 'Du hast Umfang und Fläche vertauscht. Der Umfang ist der Weg rundherum.' },
        { werte: [b + h, null], text: 'Schau den Umfang an: Das ist erst der halbe Weg. Ein Rechteck hat vier Seiten.' },
        ...(s === 3 ? [{ werte: [null, ganze * c + 0.5], text: 'Schau die Fläche an: Der halbe Meter gilt auf der ganzen Seite, nicht nur einmal.' }] : []),
      ],
      tipps: ['Schau den Umfang noch einmal an.', 'Schau die Fläche noch einmal an.'],
      tipp: 'Rechne den Umfang und die Fläche einzeln. Beginne mit dem Umfang.',
    },
    weg: `Umfang: ${b} + ${h} + ${b} + ${h} = ${u}, also ${u} m. Fläche: ${b} ⋅ ${h} = ${f}, also ${f} m².`,
    hinweise: ['Was misst du rundherum, und was misst du innen?', 'Umfang: alle vier Seiten zusammenzählen. Fläche: Länge mal Breite.', `Eine lange und eine kurze Seite sind zusammen ${b + h} m.`],
    schritte: () => [
      zk('Eine lange und eine kurze Seite', `Eine lange Seite misst ${b} m, eine kurze ${h} m. Wie lang sind sie zusammen?`, 'Meter:', b + h, `Rechne ${b} + ${h}.`, `${b} + ${h} = ${b + h}. Dieses Paar gibt es zweimal.`, { art: 'paare', b, h }),
      zk('Einmal rundherum', `Zwei gleiche Paare ergeben den ganzen Weg. Ein Paar ist ${b + h} m lang. Wie gross ist der Umfang?`, 'Meter:', u, `Nimm ${b + h} zweimal.`, `2 ⋅ ${b + h} = ${u}. Der Umfang ist ${u} m.`, { art: 'paare', b, h, reihe: true }),
      zk('Eine Reihe', `Jetzt kommen Quadrate auf den Boden. Jedes ist 1 m² gross. Eine Reihe ist ${c} m lang und 1 m breit. Wie viele Quadrate sind das?`, 'Quadrate:', c, 'Auf jeden Meter passt ein Quadrat.', `In einer Reihe liegen ${c} Quadrate.`, { art: 'feld', b: c, h: a, reihen: 0, bis: 1, lab: [`${c} m`, `${a} m`] }),
      zk('Alle Reihen', s === 3 ? `Es gibt ${ganze} ganze Reihen mit ${c} Quadraten und eine halbe Reihe. Wie viele Quadratmeter sind das?` : `In einer Reihe liegen ${c} Quadrate. Es gibt ${a} Reihen. Wie viele Quadratmeter sind das?`, 'Quadratmeter:', f, s === 3 ? `Eine halbe Reihe ist halb so viel wie ${c}. Zähle sie zu den ganzen Reihen dazu.` : `Rechne ${a} ⋅ ${c}.`, `${a} ⋅ ${c} = ${f}. Die Fläche ist ${f} m².`, { art: 'feld', b: c, h: a, reihen: 1, bis: a, lab: [`${c} m`, `${a} m`] }),
    ],
  }
})

/* ═══════ 4. Der Plan ist zerrissen ═══════ */
const plan: FErzeuger = (s) => sammle(7800 + s, (z, i) => {
  if (s === 1) {
    const b = von(z, 3, 12), h = von(z, 2, 9), f = b * h, ort = waehle(z, [N('Zimmer'), M('Garten'), N('Beet'), M('Keller')])
    if (h >= b || f === 2 * (b + h)) return null
    const das = `${ort.er === 'es' ? 'Das' : 'Der'} ${ort.ein.slice(4)}`
    return {
      schluessel: `${b}|${h}`,
      frage: `Der Plan ist zerrissen. ${das} hat eine Fläche von ${f} m² und ist ${h} m breit. Wie lang ist ${ort.er}?`,
      spiel: { art: 'fRechnen', plan: { b, h, th: `${h} m`, innen: `${f} m²`, riss: true }, felder: [{ name: 'Länge', wert: b, einheit: 'm' }], fehler: einzeln(b, [[f - h, 'Du hast abgezogen. Die Fläche entsteht aber durch Malrechnen.'], [f / 2 - h, 'So rechnest du beim Umfang. Hier ist aber die Fläche gegeben.']]), tipps: [''], tipp: 'Prüfe deine Zahl: Ergibt Länge mal Breite die Fläche?' },
      weg: `${f} : ${h} = ${b}. Probe: ${b} ⋅ ${h} = ${f}.`,
      hinweise: ['Was ist gegeben, und was ist gesucht?', 'Länge mal Breite ergibt die Fläche. Rechne rückwärts.', `${h} mal wie viel ergibt ${f}?`],
      schritte: () => [
        zk('Zwei Streifen', `Ein Streifen ist ${h} m lang und 1 m breit. Er hat ${h} m². Wie viele Quadratmeter haben zwei Streifen?`, 'Quadratmeter:', 2 * h, `Rechne 2 ⋅ ${h}.`, `2 ⋅ ${h} = ${2 * h}. Jeder Streifen bringt ${h} m² dazu.`, { art: 'feld', b: h, h: b, reihen: 1, bis: 2, offen: true }),
        zk('Bis der Plan voll ist', `Der ganze Plan hat ${f} m². Wie viele Streifen mit ${h} m² braucht es?`, 'Streifen:', b, `Wie oft passt ${h} in ${f}?`, `${f} : ${h} = ${b}. Jeder Streifen ist 1 m breit, also ist die Länge ${b} m.`, { art: 'feld', b: h, h: b, reihen: 1, bis: b, offen: true }),
      ],
    }
  }
  if (s === 2) {
    const b = von(z, 5, 20), h = von(z, 2, 12), u = 2 * (b + h), ort = waehle(z, GROSS)
    if (h >= b) return null
    return {
      schluessel: `${b}|${h}`,
      frage: `${ort.ein} hat einen Umfang von ${u} m und ist ${b} m lang. Wie breit ist ${ort.er}?`,
      spiel: { art: 'fRechnen', felder: [{ name: 'Breite', wert: h, einheit: 'm' }], fehler: einzeln(h, [[u - b, 'Du hast erst eine Seite abgezogen. Zum Umfang gehören vier Seiten.'], [2 * h, 'So lang sind beide kurzen Seiten zusammen. Gesucht ist nur eine.']]), tipps: [''], tipp: 'Prüfe deine Zahl: Ergeben alle vier Seiten zusammen den Umfang?' },
      weg: `${u} : 2 = ${b + h} und ${b + h} − ${b} = ${h}. Probe: ${b} + ${h} + ${b} + ${h} = ${u}.`,
      hinweise: ['Was ist gegeben, und was ist gesucht?', 'Länge und Breite zusammen sind der halbe Umfang.', `Die Hälfte von ${u} ist ${b + h}.`],
      schritte: () => [
        haelfte(u, b, h),
        zk('Die bekannte Seite wegnehmen', `Eine lange und eine kurze Seite sind zusammen ${b + h} m. Die lange ist ${b} m. Wie lang ist die kurze?`, 'Meter:', h, `Wie viel fehlt von ${b} bis ${b + h}?`, `${b + h} − ${b} = ${h}.`, { art: 'paare', b, h, weg: 'lang' }),
      ],
    }
  }
  const art = i % 3, ort = waehle(z, [['quadratischer Platz', 'sein', 'er'], ['quadratischer Garten', 'sein', 'er'], ['quadratisches Zimmer', 'sein', 'es'], ['quadratisches Beet', 'sein', 'es']] as const)
  if (art < 2) {
    const a = von(z, 3, 12), u = 4 * a, f = a * a
    if (a === 4) return null
    if (art === 0) return {
      schluessel: `u${a}`,
      frage: `Ein ${ort[0]} hat einen Umfang von ${u} m. Wie gross ist ${ort[1]}e Fläche?`,
      spiel: { art: 'fRechnen', felder: [{ name: 'Fläche', wert: f, einheit: 'm²' }], fehler: einzeln(f, [[a, 'So lang ist eine Seite. Gesucht ist die Fläche.'], [2 * a, 'Das sind erst zwei Seiten zusammen. Gesucht ist die Fläche.']]), tipps: [''], tipp: 'Rechne zuerst aus, wie lang eine Seite ist.' },
      weg: `Eine Seite: ${u} : 4 = ${a}. Fläche: ${a} ⋅ ${a} = ${f}, also ${f} m².`,
      hinweise: ['Was ist gegeben, und was ist gesucht?', 'Beim Quadrat sind alle vier Seiten gleich lang.', 'Teile den Umfang durch 4.'],
      schritte: () => [
        zk('Eine Seite', `Ein Quadrat hat vier gleich lange Seiten. Zusammen sind sie ${u} m lang. Wie lang ist eine Seite?`, 'Meter:', a, `Teile ${u} in vier gleiche Teile.`, `${u} : 4 = ${a}. Eine Seite ist ${a} m lang.`, { art: 'paare', b: a, h: a, ohne: 'zuerst' }),
        zk('Eine Reihe', `Das Quadrat ist ${a} m lang. Wie viele Quadrate mit 1 m² liegen in einer Reihe?`, 'Quadrate:', a, 'Auf jeden Meter passt ein Quadrat.', `In einer Reihe liegen ${a} Quadrate. Es gibt auch ${a} Reihen.`, { art: 'feld', b: a, h: a, reihen: 0, bis: 1, lab: [`${a} m`, `${a} m`] }),
      ],
    }
    return {
      schluessel: `f${a}`,
      frage: `Ein ${ort[0]} hat eine Fläche von ${f} m². Wie gross ist ${ort[1]} Umfang?`,
      spiel: { art: 'fRechnen', felder: [{ name: 'Umfang', wert: u, einheit: 'm' }], fehler: einzeln(u, [[a, 'So lang ist eine Seite. Gesucht ist der Umfang.'], [2 * a, 'Das ist erst der halbe Weg. Ein Quadrat hat vier Seiten.'], [f / 4, 'So rechnest du, wenn der Umfang gegeben ist. Hier ist die Fläche gegeben.']]), tipps: [''], tipp: 'Rechne zuerst aus, wie lang eine Seite ist.' },
      weg: `Eine Seite ist ${a} m lang, denn ${a} ⋅ ${a} = ${f}. Umfang: 4 ⋅ ${a} = ${u}, also ${u} m.`,
      hinweise: ['Was ist gegeben, und was ist gesucht?', 'Beim Quadrat sind alle vier Seiten gleich lang.', `Welche Zahl mal sich selbst ergibt ${f}?`],
      schritte: () => [
        zk('Eine Seite', `Im Quadrat gibt es gleich viele Reihen wie Kästchen in einer Reihe. Zusammen sind es ${f} Kästchen. Wie viele liegen in einer Reihe?`, 'Kästchen:', a, `Suche eine Zahl, die mit sich selbst malgenommen ${f} ergibt.`, `${a} ⋅ ${a} = ${f}. Eine Seite ist ${a} m lang.`, { art: 'feld', b: a, h: a, reihen: 0, bis: a, offen: true }),
        zk('Zwei Seiten', `Eine Seite ist ${a} m lang. Wie lang sind zwei Seiten zusammen?`, 'Meter:', 2 * a, `Rechne 2 ⋅ ${a}.`, `2 ⋅ ${a} = ${2 * a}. Das ist der halbe Umfang.`, { art: 'paare', b: a, h: a }),
      ],
    }
  }
  const b = von(z, 4, 12), h = von(z, 2, 9), u = 2 * (b + h), f = b * h, o = waehle(z, KLEIN)
  if (h >= b || u === f) return null
  const sein = o.er === 'sie' ? 'ihr' : 'sein'
  return {
    schluessel: `r${b}|${h}`,
    frage: `${o.ein} hat eine Fläche von ${f} m² und ist ${h} m breit. Wie gross ist ${sein} Umfang?`,
    spiel: { art: 'fRechnen', felder: [{ name: 'Umfang', wert: u, einheit: 'm' }], fehler: einzeln(u, [[b, 'So lang ist die andere Seite. Gesucht ist der Umfang.'], [b + h, 'Das ist erst der halbe Weg. Ein Rechteck hat vier Seiten.']]), tipps: [''], tipp: 'Rechne zuerst aus, wie lang die andere Seite ist.' },
    weg: `Die Länge: ${f} : ${h} = ${b}. Umfang: ${b} + ${h} + ${b} + ${h} = ${u}, also ${u} m.`,
    hinweise: ['Was ist gegeben, und was ist gesucht?', 'Rechne zuerst die Länge aus. Länge mal Breite ergibt die Fläche.', `${h} mal wie viel ergibt ${f}?`],
    schritte: () => [
      zk('Die Länge', `Ein Streifen ist ${h} m lang und 1 m breit. Wie viele solche Streifen braucht es für ${f} m²?`, 'Streifen:', b, `Wie oft passt ${h} in ${f}?`, `${f} : ${h} = ${b}. Die Länge ist ${b} m.`, { art: 'feld', b: h, h: b, reihen: 1, bis: b, offen: true }),
      zk('Eine lange und eine kurze Seite', `Die Seiten sind ${b} m und ${h} m lang. Wie lang sind sie zusammen?`, 'Meter:', b + h, `Rechne ${b} + ${h}.`, `${b} + ${h} = ${b + h}. Dieses Paar gibt es zweimal.`, { art: 'paare', b, h }),
    ],
  }
})

export const FLAECHEN2: Record<string, FErzeuger> = { 'flaechen2-sortieren': sortieren, 'flaechen2-wunsch': wunsch, 'flaechen2-zimmer': zimmer, 'flaechen2-plan': plan }
