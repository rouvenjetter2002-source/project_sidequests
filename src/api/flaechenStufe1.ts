/* «Flächen und Umfang», Level 1: Rand und Fläche entdecken (docs/STUFENPLAN-FLAECHEN.md). */
import { sammle as wuerfle, von } from './grundStufe1'
import { wk, zk, type FErzeuger, type FRoh } from './flaechenBau'
import { alsText, beruehrungen, flaeche, formSchluessel, hatLoch, innen, masse, rechteck, seiten, umfang, verbunden, type FFigur, type FTeppich, type Halb, type Z } from './flaechenFigur'
import { FIGUR_NAMEN, type FZiel } from './flaechenSpiel'

type Zufall = Parameters<typeof von>[0]
/** Würfelt Aufgaben, jede nur einmal. Gedrehte und gespiegelte Figuren zählen als gleich («schluessel») */
function sammle(samen: number, wurf: (z: Zufall, i: number) => (FRoh & { schluessel: string }) | null): FRoh[] {
  const da = new Set<string>()
  return wuerfle<FRoh>(samen, (z, i) => {
    const r = wurf(z, i)
    if (!r || da.has(r.schluessel)) return null
    da.add(r.schluessel)
    const { schluessel, ...roh } = r
    void schluessel
    let k: ReturnType<FRoh['schritte']> | null = null
    return { ...roh, schritte: () => (k ??= r.schritte()) }
  }, 4000)
}
/** Typische Fehler: nie die Lösung selbst und jede Zahl nur einmal */
const fehler = (wert: number, l: [number, string][]) => l.filter(([w], i) => w !== wert && w > 0 && l.findIndex((x) => x[0] === w) === i).map(([w, text]) => ({ wert: w, text }))
const gemischt = <T,>(z: Zufall, l: T[]): T[] => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = von(z, 0, i); [r[i], r[j]] = [r[j], r[i]] } return r }
const plus = (l: number[]) => l.join(' + ')
const summe = (l: number[]) => l.reduce((a, b) => a + b, 0)
const komma = (l: (string | number)[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}` : String(l[0]))

/* ═══════ 1. Ameise am Rand ═══════ */
/** Eine Zeile Kästchen, die über die ganze Breite geht: unten, sonst oben */
const lange = (l: Z[]) => { const m = masse({ ganz: l }); return l.filter(([, y]) => y === m.h - 1).length === m.b ? 'Unten' : 'Oben' }
const rand: FErzeuger = (s) => sammle(7100 + s, (z) => {
  let b: number, h: number, ganz: Z[]
  if (s === 1) { b = von(z, 3, 10); h = von(z, 2, 6); if (h > b) return null; ganz = rechteck(b, h) }
  else if (s === 2) {
    b = von(z, 4, 9); h = von(z, 3, 6)
    const a = von(z, 1, b - 2), c = von(z, 1, h - 1), rechts = von(z, 0, 1) === 1, unten = von(z, 0, 1) === 1
    ganz = rechteck(b, h, (x, y) => (rechts ? x >= b - a : x < a) && (unten ? y >= h - c : y < c))
  } else {
    b = von(z, 4, 9); h = von(z, 3, 6)
    const a = von(z, 1, b - 2), t = von(z, 1, h - 1), l = von(z, 1, b - a - 1), unten = von(z, 0, 2) === 0
    ganz = rechteck(b, h, (x, y) => x >= l && x < l + a && (unten ? y >= h - t : y < t))
  }
  const u = umfang(ganz), n = ganz.length, st = seiten(ganz), rein = innen(st)
  if (n === u || u > 40) return null
  const langeSeite = st.findIndex((x) => x.n === b && x.a[1] === x.b[1] && (lange(ganz) === 'Unten' ? x.b[0] < x.a[0] : x.b[0] > x.a[0]))
  const inn = rein.map((i) => st[i].n), drinnen = summe(inn)
  /* Kästchen, die mit einer Seite oder Ecke am Rand liegen */
  const da = new Set(ganz.map(String)), amRand = ganz.filter(([x, y]) => [-1, 0, 1].some((p) => [-1, 0, 1].some((q) => !da.has(String([x + p, y + q]))))).length
  const wo = lange(ganz)
  return {
    schluessel: formSchluessel({ ganz }),
    frage: 'Die Ameise läuft einmal um die ganze Figur. Jede Kästchenseite ist 1 cm lang. Wie viele Zentimeter läuft sie?',
    spiel: {
      art: 'fZahl', figur: { ganz }, wert: u, name: 'Weg', einheit: 'cm', ameise: true, ...(s === 1 ? { nachfahren: true } : {}),
      fehler: fehler(u, [
        ...(s === 3 ? [[2 * (b + h), 'Die Ameise springt nicht über den Einschnitt. Sie läuft hinein und wieder heraus.'] as [number, string]] : []),
        ...(s === 2 ? [[u - drinnen, 'Auch die Seiten innen an der Ecke gehören zum Rand.'] as [number, string]] : []),
        [n, 'Du hast die Kästchen gezählt. Die Ameise läuft aber aussen am Rand entlang.'],
        ...(s === 1 ? [[b + h, 'Die Ameise ist erst den halben Weg gelaufen. Sie muss zurück zum Start.'] as [number, string]] : []),
        [amRand, 'Zähle nicht die Kästchen am Rand, sondern ihre Seiten. An einer Ecke läuft die Ameise zwei Seiten entlang.'],
      ]),
      tipp: 'Beginne an einer Ecke und zähle noch einmal bis zu dieser Ecke.',
    },
    weg: `Alle Seiten zusammen: ${plus(st.map((x) => x.n))} = ${u}. Die Ameise läuft ${u} cm.`,
    hinweise: ['Wo startet die Ameise, und wo hört sie auf?', 'Zähle jede Kästchenseite am Rand genau einmal. Linien im Innern zählen nicht.', `${wo} läuft die Ameise ${b} cm.`],
    schritte: () => [
      zk('Die erste Seite', `Die Ameise läuft zuerst ${wo.toLowerCase()} entlang. Wie weit ist das?`, 'Zentimeter:', b, 'Zähle die Kästchenseiten, die leuchten.', `Diese Seite ist ${b} cm lang.`, { art: 'seiten', figur: { ganz }, hell: [langeSeite] }),
      s === 1
        ? zk('Die nächste Seite', 'Jetzt läuft die Ameise um die Ecke. Wie lang ist diese Seite?', 'Zentimeter:', h, 'Zähle die Kästchenseiten von oben nach unten.', `Diese Seite ist ${h} cm lang. Gegenüber ist sie gleich lang.`, { art: 'seiten', figur: { ganz }, hell: [1] })
        : s === 2
          ? zk('Die Ecke innen', 'Auch innen an der Ecke läuft die Ameise entlang. Wie lang sind diese zwei Seiten zusammen?', 'Zentimeter:', drinnen, 'Zähle die Kästchenseiten auf beiden Seiten, die leuchten.', `${plus(inn)} = ${drinnen}. Diese zwei Seiten gehören auch zum Rand.`, { art: 'seiten', figur: { ganz }, hell: rein })
          : zk('Der Einschnitt', 'Die Ameise läuft in den Einschnitt hinein, quer hinüber und wieder heraus. Wie weit ist das zusammen?', 'Zentimeter:', drinnen, 'Zähle alle drei Seiten, die leuchten.', `${plus(inn)} = ${drinnen}. Der Einschnitt gehört auch zum Rand.`, { art: 'seiten', figur: { ganz }, hell: rein }),
      zk('Der Rand als Faden', 'Stell dir vor, der Rand ist ein Faden. Wie lang ist der ganze Faden?', 'Zentimeter:', u, 'Zähle alle Stücke zusammen. Beginne an einer Ecke und lass keines aus.', `${plus(st.map((x) => x.n))} = ${u}. So lang ist der Umfang.`, { art: 'faden', figur: { ganz } }),
    ],
  }
})

/* ═══════ 2. Gehege bauen ═══════ */
/** Ein Gehege aus n Kästchen mit diesem Umfang: eine Reihe und eine Spalte, der Rest füllt die Ecke auf */
function gehege(n: number, u: number, maxB: number, maxH: number): Z[] | null {
  for (let h = Math.min(maxH, Math.floor(u / 4)); h >= 1; h--) {
    const b = u / 2 - h
    if (b > maxB || b + h - 1 > n || b * h < n) continue
    const l = rechteck(b, h, (x, y) => x > 0 && y > 0)
    for (let y = 1; y < h; y++) for (let x = 1; x < b; x++) if (l.length < n) l.push([x, y])
    return l
  }
  return null
}
const REGEL = 'Die Kästchen berühren sich mit einer ganzen Seite. Im Gehege ist kein Loch.'
const zusammenSchritte = (n: number) => [
  zk('Zwei Kästchen', 'Zwei Kästchen liegen getrennt. Um jedes kommt ein Zaun. Wie viele Zaunstücke sind das zusammen?', 'Zaunstücke:', 8, 'Ein Kästchen hat vier Seiten. Es sind zwei Kästchen.', '4 + 4 = 8. Jedes Kästchen braucht 4 Zaunstücke.', { art: 'paar', zusammen: false }),
  zk('Zusammengeschoben', 'Jetzt berühren sich die zwei Kästchen. Zwischen ihnen braucht es keinen Zaun. Wie viele Zaunstücke sind es noch?', 'Zaunstücke:', 6, 'Zähle nur die Seiten aussen.', '8 − 2 = 6. Jede Berührung nimmt 2 Zaunstücke weg.', { art: 'paar', zusammen: true }),
  ...(n ? [zk('Alle einzeln', `Stell dir ${n} einzelne Kästchen vor. Wie viele Seiten haben sie zusammen?`, 'Seiten:', 4 * n, `Jedes Kästchen hat 4 Seiten. Rechne ${n} ⋅ 4.`, `${n} ⋅ 4 = ${4 * n}.`, { art: 'einzeln', anzahl: n })] : []),
]
const beruehrt = (n: number, u: number, l: Z[]) => {
  const e = (4 * n - u) / 2
  return zk(`Umfang ${u}`, `Einzeln sind es ${4 * n} Seiten. Der Umfang soll ${u} sein. Jede Berührung nimmt 2 Seiten weg. Wie viele Berührungen braucht es?`, 'Berührungen:', e, `Es müssen ${4 * n - u} Seiten weg. Jede Berührung nimmt 2 davon.`, `${4 * n} − ${u} = ${4 * n - u} und ${4 * n - u} : 2 = ${e}. Hier siehst du ein Beispiel.`, { art: 'einzeln', anzahl: n, zu: l })
}
const gehegeBauen: FErzeuger = (s) => sammle(7200 + s, (z, i) => {
  if (s === 1) {
    const u = 2 * von(z, 5, 16), halb = u / 2, seite = i % 5 < 2 ? undefined : von(z, 2, Math.min(8, halb - 2))
    const h = seite !== undefined ? (halb - seite <= 7 ? halb - seite : seite) : Math.min(6, Math.floor((halb - 1) / 2)), b = halb - h
    if (b > 9 || h > 7 || (seite !== undefined && seite === halb - seite)) return null
    const ziel: FZiel = { umfang: u, rechteck: true, ...(seite !== undefined ? { seite } : {}) }
    return {
      schluessel: `${u}|${seite ?? ''}`,
      frage: `Baue ein Rechteck mit Umfang ${u}.${seite !== undefined ? ` Eine Seite soll ${seite} lang sein.` : ''}`,
      spiel: { art: 'fBauen', b: 9, h: 7, ziele: [ziel], loesung: [alsText({ ganz: rechteck(b, h) })] },
      weg: `${seite !== undefined ? 'Die Seiten sind' : 'Zum Beispiel mit den Seiten'} ${b} und ${h}. ${b} + ${h} + ${b} + ${h} = ${u}.`,
      hinweise: ['Welche Seiten sind beim Rechteck gleich lang?', 'Länge und Breite zusammen sind der halbe Umfang.', `Die Hälfte von ${u} ist ${halb}. ${seite !== undefined ? `Eine Seite ist ${seite}. Wie viel fehlt bis ${halb}?` : `Suche zwei Zahlen, die zusammen ${halb} ergeben.`}`],
      schritte: () => [
        zk('Der halbe Umfang', `Länge und Breite sind zusammen die Hälfte vom Umfang. Wie viel ist die Hälfte von ${u}?`, 'Hälfte:', halb, `Welche Zahl musst du verdoppeln, damit es ${u} gibt?`, `${u} : 2 = ${halb}. Länge und Breite sind zusammen ${halb}.`, { art: 'halb', b, h }),
        zk('Die andere Seite', `Zwei Seiten sind zusammen ${halb} lang. Eine Seite ist ${seite ?? h} lang. Wie lang ist die andere?`, 'Andere Seite:', halb - (seite ?? h), `Wie viel fehlt von ${seite ?? h} bis ${halb}?`, `${halb} − ${seite ?? h} = ${halb - (seite ?? h)}.`, { art: 'halb', b, h }),
      ],
    }
  }
  if (s === 2) {
    const n = von(z, 4, 10), u = 2 * von(z, 4, n + 1), l = gehege(n, u, 8, 6)
    if (!l) return null
    const e = beruehrungen(l)
    return {
      schluessel: `${n}|${u}`,
      frage: `Baue ein Gehege aus ${n} Kästchen. Der Umfang soll ${u} sein. ${REGEL}`,
      spiel: { art: 'fBauen', b: 8, h: 6, ziele: [{ umfang: u, anzahl: n }], loesung: [alsText({ ganz: l })] },
      weg: `${n} einzelne Kästchen haben zusammen ${4 * n} Seiten. ${e} Berührungen nehmen ${2 * e} Seiten weg: ${4 * n} − ${2 * e} = ${u}.`,
      hinweise: ['Wo zwei Kästchen aneinanderliegen: Braucht es dort einen Zaun?', 'Je mehr Seiten sich berühren, desto kürzer wird der Zaun.', `${n} einzelne Kästchen haben zusammen ${4 * n} Seiten. Jede Berührung nimmt 2 davon weg.`],
      schritte: () => [...zusammenSchritte(n), beruehrt(n, u, l)],
    }
  }
  const n = von(z, 6, 10), u1 = 2 * von(z, 5, n), u2 = 2 * von(z, u1 / 2 + 1, n + 1), l1 = gehege(n, u1, 6, 6), l2 = gehege(n, u2, 6, 6)
  if (!l1 || !l2) return null
  const [e1, e2] = [l1, l2].map(beruehrungen)
  return {
    schluessel: `${n}|${u1}|${u2}`,
    frage: `Baue zwei Gehege aus je ${n} Kästchen: eines mit Umfang ${u1} und eines mit Umfang ${u2}. ${REGEL}`,
    spiel: { art: 'fBauen', b: 6, h: 6, ziele: [{ umfang: u1, anzahl: n }, { umfang: u2, anzahl: n }], loesung: [l1, l2].map((ganz) => alsText({ ganz })) },
    weg: `${n} einzelne Kästchen haben zusammen ${4 * n} Seiten. Mit ${e1} Berührungen gilt ${4 * n} − ${2 * e1} = ${u1}. Mit ${e2} Berührungen gilt ${4 * n} − ${2 * e2} = ${u2}.`,
    hinweise: ['Wo zwei Kästchen aneinanderliegen: Braucht es dort einen Zaun?', 'Je mehr Seiten sich berühren, desto kürzer wird der Zaun.', `${n} einzelne Kästchen haben zusammen ${4 * n} Seiten. Jede Berührung nimmt 2 davon weg.`],
    schritte: () => [...zusammenSchritte(n).slice(1), beruehrt(n, u1, l1), beruehrt(n, u2, l2)],
  }
})

/* ═══════ 3. Unter dem Teppich ═══════ */
const reihe = (l: Z[], y: number) => l.filter((p) => p[1] === y)
/** Gleich lange Reihen gehören zusammen, von unten nach oben */
function gruppen(l: Z[]): { zellen: Z[]; reihen: number; je: number }[] {
  const m = masse({ ganz: l }), r: { zellen: Z[]; reihen: number; je: number }[] = []
  for (let y = m.y + m.h - 1; y >= m.y; y--) {
    const x = reihe(l, y), g = r[r.length - 1]
    if (g && g.je === x.length) { g.zellen.push(...x); g.reihen++ } else r.push({ zellen: x, reihen: 1, je: x.length })
  }
  return r
}
const reihenWort = (n: number, je: number) => `${n} ${n === 1 ? 'Reihe' : 'Reihen'} mit ${je} Plättchen`
/** Böden mit schrägen Rändern */
function schraeg(z: Zufall): FFigur | null {
  const art = von(z, 0, 3), ganz: Z[] = [], halb: Halb[] = []
  if (art === 0) {
    /* Rechteck, bei dem zwei oder vier Ecken schräg abgeschnitten sind */
    const b = von(z, 3, 7), h = von(z, 2, 5), vier = von(z, 0, 1) === 1 && h > 2
    const ecken: [number, number, Halb['e']][] = [[0, 0, 2], [b - 1, 0, 3], ...(vier ? [[b - 1, h - 1, 0], [0, h - 1, 1]] as [number, number, Halb['e']][] : [])]
    ganz.push(...rechteck(b, h, (x, y) => ecken.some((e) => e[0] === x && e[1] === y)))
    halb.push(...ecken.map(([x, y, e]): Halb => ({ x, y, e })))
  } else if (art === 1) {
    /* Trapez: jede Reihe wird nach oben um zwei halbe schmaler */
    const h = von(z, 2, 3), oben = von(z, 1, 4)
    for (let y = 0; y < h; y++) { const v = h - 1 - y; halb.push({ x: v, y, e: 2 }); for (let i = 0; i < oben + 2 * y; i++) ganz.push([v + 1 + i, y]); halb.push({ x: v + 1 + oben + 2 * y, y, e: 3 }) }
  } else if (art === 2) {
    /* Parallelogramm */
    const h = von(z, 2, 4), je = von(z, 2, 4)
    for (let y = 0; y < h; y++) { const v = h - 1 - y; halb.push({ x: v, y, e: 2 }); for (let i = 0; i < je; i++) ganz.push([v + 1 + i, y]); halb.push({ x: v + 1 + je, y, e: 0 }) }
  } else {
    /* Haus: Rechteck mit Dach */
    const dach = von(z, 1, 3), b = 2 * dach, h = von(z, 1, 4)
    if (b < 4) return null
    for (let y = 0; y < dach; y++) { halb.push({ x: dach - 1 - y, y, e: 2 }, { x: dach + y, y, e: 3 }); for (let x = dach - y; x < dach + y; x++) ganz.push([x, y]) }
    ganz.push(...rechteck(b, h).map(([x, y]): Z => [x, y + dach]))
  }
  return { ganz, halb }
}
const boden: FErzeuger = (s) => sammle(7300 + s, (z) => {
  if (s === 3) {
    const figur = schraeg(z)
    if (!figur) return null
    const g = figur.ganz.length, h = figur.halb!.length, wert = g + h / 2
    if (wert > 34) return null
    return {
      schluessel: formSchluessel(figur),
      frage: 'Einige Plättchen sind schräg halbiert. Wie vielen ganzen Plättchen entspricht der Boden?',
      spiel: { art: 'fZahl', figur, wert, name: 'Boden', einheit: 'Plättchen', fehler: fehler(wert, [[g + h, 'Ein halbes Plättchen ist nicht so gross wie ein ganzes.'], [g, 'Die halben Plättchen gehören auch zum Boden.']]), tipp: 'Zähle Reihe für Reihe.' },
      weg: `Es sind ${g} ganze Plättchen. ${h} halbe ergeben ${h / 2} ${h === 2 ? 'ganzes' : 'ganze'}. Zusammen: ${g} + ${h / 2} = ${wert}.`,
      hinweise: ['Was ergeben zwei halbe Plättchen zusammen?', 'Zähle zuerst die ganzen Plättchen. Setze dann je zwei halbe zusammen.', `Es sind ${g} ganze Plättchen.`],
      schritte: () => [
        zk('Die ganzen Plättchen', 'Zähle zuerst nur die ganzen Plättchen. Wie viele sind es?', 'Ganze:', g, 'Zähle Reihe für Reihe. Lass die halben weg.', `Es sind ${g} ganze Plättchen.`, { art: 'reihen', figur, hell: figur.ganz }),
        zk('Die halben Plättchen', `Es gibt ${h} halbe Plättchen. Je zwei halbe ergeben ein ganzes. Wie viele ganze entstehen so?`, 'Ganze aus halben:', h / 2, `Nimm immer zwei halbe zusammen, bis alle ${h} verteilt sind.`, `${h} : 2 = ${h / 2}.`, { art: 'halbe', figur }),
      ],
    }
  }
  let ganz: Z[], teppich: FTeppich | undefined
  const b = s === 1 ? von(z, 3, 8) : von(z, 4, 10), h = s === 1 ? von(z, 3, 6) : von(z, 3, 7)
  if (s === 1) {
    const a = von(z, 1, b - 2), c = von(z, 1, h - 1), rechts = von(z, 0, 1) === 1, unten = von(z, 0, 1) === 1
    ganz = rechteck(b, h, (x, y) => (rechts ? x >= b - a : x < a) && (unten ? y >= h - c : y < c))
  } else {
    if (h > b) return null
    ganz = rechteck(b, h)
    const tb = von(z, 2, b - 2), th = von(z, 1, h - 2)
    teppich = { x: von(z, 1, b - tb - 1), y: von(z, 1, h - th - 1), b: tb, h: th }
  }
  const n = ganz.length, u = umfang(ganz), g = gruppen(ganz)
  if (n > 60 || n === u || g.some((x) => x.je < 2)) return null
  const teile = g.map((x) => x.zellen.length), unten = g[0].je
  return {
    schluessel: teppich ? `${b}|${h}` : formSchluessel({ ganz }),
    frage: teppich ? 'Ein Teppich verdeckt einen Teil des Bodens. Wie viele Plättchen hat der ganze Boden?' : 'Wie viele Plättchen hat der Boden?',
    spiel: {
      art: 'fZahl', figur: { ganz }, wert: n, name: 'Boden', einheit: 'Plättchen', ...(teppich ? { teppich } : {}),
      fehler: fehler(n, [
        teppich ? [n - teppich.b * teppich.h, 'Unter dem Teppich liegen auch Plättchen. Sie gehören zum Boden.'] : [b * h, 'An einer Ecke fehlen Plättchen. Zähle nur, was wirklich da ist.'],
        [u, 'Du bist um den Boden herumgegangen. Gesucht sind die Plättchen auf dem Boden.'],
      ]),
      tipp: 'Zähle Reihe für Reihe.',
    },
    weg: teppich ? `Der Boden hat ${h} Reihen mit je ${b} Plättchen: ${h} ⋅ ${b} = ${n}.` : `Von unten nach oben: ${komma(g.map((x) => reihenWort(x.reihen, x.je)))}. Zusammen: ${plus(teile)} = ${n}.`,
    hinweise: ['Wie viele Plättchen liegen in einer Reihe?', teppich ? 'Zähle eine Reihe und überlege, wie viele Reihen es gibt.' : 'Zähle Reihe für Reihe. Nicht alle Reihen sind gleich lang.', `In der untersten Reihe liegen ${unten} Plättchen.`],
    schritte: () => (teppich
      ? [
        zk('Eine Reihe', 'Schau auf die unterste Reihe. Wie viele Plättchen liegen dort?', 'Plättchen:', b, 'Zähle die Plättchen, die leuchten.', `In jeder Reihe liegen ${b} Plättchen.`, { art: 'reihen', figur: { ganz }, hell: reihe(ganz, h - 1), teppich }),
        zk('Wie viele Reihen?', 'Die Reihen gehen unter dem Teppich weiter. Zähle am linken Rand: Wie viele Reihen gibt es?', 'Reihen:', h, 'Zähle die Plättchen am linken Rand von oben nach unten.', `Es sind ${h} Reihen, auch dort, wo der Teppich liegt.`, { art: 'reihen', figur: { ganz }, hell: ganz.filter((p) => p[0] === 0), teppich, hebt: true }),
      ]
      : [
        ...g.map((x, i) => zk(i ? 'Die anderen Reihen' : 'Von unten beginnen', x.reihen === 1 ? 'Eine Reihe leuchtet. Wie viele Plättchen sind das?' : `${x.reihen} gleich lange Reihen leuchten. Wie viele Plättchen sind das?`, 'Plättchen:', x.zellen.length, x.reihen === 1 ? 'Zähle die Plättchen in dieser Reihe.' : `In einer Reihe liegen ${x.je}. Es sind ${x.reihen} Reihen.`, x.reihen === 1 ? `Das sind ${x.je} Plättchen.` : `${x.reihen} ⋅ ${x.je} = ${x.zellen.length}.`, { art: 'reihen', figur: { ganz }, hell: x.zellen })),
      ]),
  }
})

/* ═══════ 4. Gleich viel Platz ═══════ */
/** Eine zufällige Figur aus n Kästchen in einem Feld von b mal h */
function wachse(z: Zufall, n: number, b: number, h: number): Z[] | null {
  const l: Z[] = [[von(z, 0, b - 1), von(z, 0, h - 1)]]
  for (let v = 0; l.length < n && v < 400; v++) {
    const [x, y] = l[von(z, 0, l.length - 1)], [a, c] = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as Z[])[von(z, 0, 3)], p: Z = [x + a, y + c]
    if (p[0] >= 0 && p[1] >= 0 && p[0] < b && p[1] < h && !l.some((q) => q[0] === p[0] && q[1] === p[1])) l.push(p)
  }
  if (l.length < n || hatLoch(l)) return null
  const m = masse({ ganz: l })
  return l.map(([x, y]): Z => [x - m.x, y - m.y])
}
const suche = <T,>(f: () => T | null, versuche = 60): T | null => { for (let i = 0; i < versuche; i++) { const r = f(); if (r) return r } return null }
const HINWEIS_LANG = 'Kann eine lange, schmale Figur gleich gross sein wie eine kurze, breite?'
const HINWEIS_ZAEHLEN = 'Zähle bei jeder Figur die Kästchen.'
const kaestchen = (n: number) => `${n} Kästchen`

const gleich: FErzeuger = (s) => sammle(7400 + s, (z, i) => {
  if (s === 1) {
    const n = von(z, 6, 10), muster = wachse(z, n, 4, 4)
    if (!muster) return null
    const m = masse({ ganz: muster }), u = umfang(muster), schon = new Set([formSchluessel({ ganz: muster })])
    const neu = (f: () => Z[] | null) => { const r = suche(() => { const l = f(); return l && !schon.has(formSchluessel({ ganz: l })) ? l : null }); if (r) schon.add(formSchluessel({ ganz: r })); return r }
    const r = neu(() => { const l = wachse(z, n, 5, 4); if (!l) return null; const q = masse({ ganz: l }); return (q.b === m.b && q.h === m.h) || (q.b === m.h && q.h === m.b) ? null : l })
    const f1 = r && neu(() => { const l = wachse(z, n + (von(z, 0, 1) ? 1 : -1) * von(z, 1, 2), 5, 4); return l && umfang(l) === u ? l : null })
    const f2 = f1 && neu(() => { const l = wachse(z, n - von(z, 1, 2), m.b, m.h); if (!l || umfang(l) === u) return null; const q = masse({ ganz: l }); return q.b === m.b && q.h === m.h ? l : null })
    const f3 = f2 && neu(() => { const raus = von(z, 0, n - 1), l = muster.filter((_, k) => k !== raus), d = von(z, 0, 1) ? [...muster, [von(z, 0, m.b), von(z, 0, m.h)] as Z] : l; return new Set(d.map(String)).size === d.length && d.length !== n && d.length > 4 && umfang(d) !== u && (verbunden(d) && !hatLoch(d)) ? d : null })
    if (!r || !f1 || !f2 || !f3) return null
    const figuren = [{ f: { ganz: f1 }, text: 'Der Rand ist gleich lang. Aber hat sie auch gleich viele Kästchen?' }, { f: { ganz: f2 }, text: 'Sie ist gleich breit und gleich hoch. Zähle trotzdem die Kästchen.' }, { f: { ganz: f3 }, text: 'Die Form ist ähnlich. Zähle die Kästchen in beiden Figuren.' }]
    const richtig = i % 4
    figuren.splice(richtig, 0, { f: { ganz: r }, text: `Beide Figuren haben ${kaestchen(n)}.` })
    const nr = figuren.findIndex((x) => x.f.ganz === f2), daneben = f2.length
    return {
      schluessel: [muster, r].map((ganz) => formSchluessel({ ganz })).join('|'),
      frage: 'Welche Figur ist gleich gross wie das Muster?',
      wahl: { muster: { ganz: muster }, figuren, richtig, tipp: `Das Muster hat ${kaestchen(n)}. Zähle bei deiner Figur noch einmal nach.` },
      weg: `Beide Figuren haben ${kaestchen(n)}.`,
      hinweise: [HINWEIS_LANG, `${HINWEIS_ZAEHLEN} Die Form spielt keine Rolle.`, `Das Muster hat ${kaestchen(n)}.`],
      schritte: () => [
        zk('Das Muster', 'Wie viele Kästchen hat das Muster?', 'Kästchen:', n, 'Zähle Reihe für Reihe.', `Das Muster hat ${kaestchen(n)}. In Reihen mit 5 siehst du es auf einen Blick.`, { art: 'umlegen', figuren: [{ ganz: muster }], namen: ['Muster'], neu: [0] }),
        zk('Gleich breit und gleich hoch', `Figur ${nr + 1} ist gleich breit und gleich hoch wie das Muster. Wie viele Kästchen hat sie?`, 'Kästchen:', daneben, 'Zähle Reihe für Reihe.', `Figur ${nr + 1} hat nur ${kaestchen(daneben)}. Breite und Höhe allein sagen also noch nichts.`, { art: 'umlegen', figuren: [{ ganz: muster }, { ganz: f2 }], namen: ['Muster', `Figur ${nr + 1}`], neu: [1], schon: [0] }),
      ],
    }
  }
  if (s === 2) {
    const n = von(z, 6, 9), lang = von(z, 5, 6)
    /* Die kleinste Fläche sieht lang aus, die grösste ist kurz und breit */
    const klein = [...rechteck(lang, 1), ...rechteck(n - lang, 1).map(([x]): Z => [x + (n - lang > 1 ? von(z, 0, 1) : von(z, 0, lang - 1)), 1])]
    const gross = von(z, 1, 3) + n + 1, br = gross > 11 ? 4 : von(z, 3, 4), kompakt = rechteck(br, Math.ceil(gross / br)).slice(-gross)
    if (new Set(klein.map(String)).size !== n || klein.some((p) => p[0] >= lang)) return null
    const mitten = gemischt(z, Array.from({ length: gross - n - 1 }, (_, k) => n + 1 + k))
    if (mitten.length < 2) return null
    const a = suche(() => wachse(z, mitten[0], 5, 4)), b = suche(() => wachse(z, mitten[1], 5, 4))
    if (!a || !b || !verbunden(kompakt)) return null
    const karten = gemischt(z, [klein, a, b, kompakt].map((ganz): FFigur => ({ ganz })))
    const reihenfolge = [0, 1, 2, 3].sort((p, q) => flaeche(karten[p]) - flaeche(karten[q])), k = reihenfolge[0], g = reihenfolge[3]
    return {
      schluessel: karten.map(formSchluessel).sort().join('|'),
      frage: 'Ordne die Figuren nach ihrer Fläche. Beginne mit der kleinsten.',
      spiel: { art: 'fOrdnen', karten, reihenfolge, tipp: 'Eine lange Figur kann eine kleine Fläche haben. Zähle die Kästchen.' },
      weg: `Von der kleinsten zur grössten Fläche: ${komma(reihenfolge.map((x) => flaeche(karten[x])))} Kästchen.`,
      hinweise: [HINWEIS_LANG, HINWEIS_ZAEHLEN, `Figur A hat ${kaestchen(flaeche(karten[0]))}.`],
      schritte: () => [
        zk('Eine lange Figur', `Figur ${FIGUR_NAMEN[k]} sieht lang aus. Wie viele Kästchen hat sie?`, 'Kästchen:', n, 'Zähle jedes Kästchen genau einmal.', `Figur ${FIGUR_NAMEN[k]} hat ${kaestchen(n)}.`, { art: 'umlegen', figuren: [karten[k]], namen: [`Figur ${FIGUR_NAMEN[k]}`], neu: [0] }),
        zk('Eine kurze Figur', `Figur ${FIGUR_NAMEN[g]} ist viel kürzer. Wie viele Kästchen hat sie?`, 'Kästchen:', gross, 'Zähle Reihe für Reihe.', `Figur ${FIGUR_NAMEN[g]} hat ${kaestchen(gross)}. Sie ist kürzer, aber ihre Fläche ist grösser.`, { art: 'umlegen', figuren: [karten[k], karten[g]], namen: [k, g].map((x) => `Figur ${FIGUR_NAMEN[x]}`), neu: [1], schon: [0] }),
      ],
    }
  }
  /* Figur A ist fertig, Figur B wird ergänzt */
  const roh = schraeg(z), ma = roh && masse(roh)
  if (!roh || !ma || ma.b > 6 || ma.h > 4) return null
  const wa = flaeche(roh), kern = wachse(z, von(z, 4, 6), 4, 3)
  if (!kern || wa > 13) return null
  const mk = masse({ ganz: kern }), hb = von(z, 1, 2), B = 6, H = 4
  /* Halbe Kästchen setzen sich oben auf die Figur */
  const frei = rechteck(mk.b, 1).filter(([x]) => kern.some((p) => p[0] === x && p[1] === 0)).slice(0, hb)
  if (frei.length < hb || mk.h + 1 > H) return null
  const zu: FFigur = { ganz: kern.map(([x, y]): Z => [x + 1, y + 1]), halb: frei.map(([x]): Halb => ({ x: x + 1, y: 0, e: 3 })) }
  const wb = flaeche(zu), fehlt = wa - wb
  if (fehlt < 1.5 || fehlt > 4.5) return null
  const belegt = new Set([...zu.ganz, ...zu.halb!.map((q): Z => [q.x, q.y])].map(String))
  const platz = rechteck(B, H).filter((p) => !belegt.has(String(p))).sort((p, q) => Math.abs(p[0] - mk.b - 1) - Math.abs(q[0] - mk.b - 1) || q[1] - p[1])
  const g = Math.floor(fehlt), loesung: FFigur = { ganz: platz.slice(0, g), halb: fehlt % 1 ? [{ x: platz[g][0], y: platz[g][1], e: 3 }] : [] }
  const wert = (f: FFigur) => `${f.ganz.length} ganze und ${f.halb!.length} ${f.halb!.length === 1 ? 'halbes' : 'halbe'}`
  const stufen = (n: number, y: number[]) => [...new Set([n, ...y, n + 0.5, n + 1.5])].filter((x) => x > 0).slice(0, 4).sort((p, q) => p - q).map(String)
  return {
    schluessel: `${formSchluessel(roh)}|${formSchluessel(zu)}`,
    frage: 'Ergänze Figur B, bis sie gleich gross ist wie Figur A.',
    spiel: { art: 'fErgaenzen', a: roh, zu, b: B, h: H, loesung: alsText(loesung) },
    weg: `Figur A hat ${wert(roh)}, das entspricht ${kaestchen(wa)}. Figur B hat ${wert(zu)}, das entspricht ${wb}. Es ${fehlt === 1 ? 'fehlt' : 'fehlen'} ${fehlt}.`,
    hinweise: [HINWEIS_LANG, `${HINWEIS_ZAEHLEN} Zwei halbe ergeben ein ganzes.`, `Figur A hat ${roh.ganz.length} ganze Kästchen. Dazu kommen die halben.`],
    schritte: () => [
      wk('Figur A', 'Zwei halbe Kästchen ergeben ein ganzes. Wie gross ist Figur A?', stufen(wa, [roh.ganz.length, roh.ganz.length + roh.halb!.length, wa + 0.5]), String(wa), 'Zähle zuerst die ganzen Kästchen. Setze dann je zwei halbe zusammen.', `Figur A hat ${wert(roh)}. Das entspricht ${kaestchen(wa)}.`, { art: 'umlegen', figuren: [roh], namen: ['Figur A'], neu: [0] }),
      wk('Figur B', 'Wie gross ist Figur B?', stufen(wb, [zu.ganz.length, zu.ganz.length + zu.halb!.length, wb + 1]), String(wb), 'Zähle zuerst die ganzen Kästchen. Ein halbes zählt 0.5.', `Figur B hat ${wert(zu)}. Das entspricht ${wb}.`, { art: 'umlegen', figuren: [roh, zu], namen: ['Figur A', 'Figur B'], neu: [1], schon: [0] }),
      wk('Wie viel fehlt?', `Figur A ist ${wa} gross, Figur B ist ${wb} gross. Wie viel fehlt bei Figur B?`, stufen(fehlt, [fehlt - 0.5, fehlt + 0.5, fehlt + 1]), String(fehlt), `Rechne von ${wb} bis ${wa}.`, `${wa} − ${wb} = ${fehlt}. So viel musst du dazulegen.`, { art: 'umlegen', figuren: [roh, zu], namen: ['Figur A', 'Figur B'], neu: [], schon: [0, 1] }),
    ],
  }
})


export const FLAECHEN1: Record<string, FErzeuger> = { 'flaechen1-rand': rand, 'flaechen1-gehege': gehegeBauen, 'flaechen1-boden': boden, 'flaechen1-gleich': gleich }
