import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { eingabeStimmt, erklaerungFuer } from './erklaerungAufgabe'
import { flaechenAuswahl, FLAECHEN_NAMEN, FLAECHEN_VORLAGEN } from './flaechenAufgaben'
import { alsText, aussen, ausText, ecken, flaeche, hatLoch, masse, rechteck, seiten, schnittBei, stuecke, umfang, verbunden, dreieck, eckenRundherum, anteil, type FFigur, type Z } from './flaechenFigur'
import type { FlaechenSpiel, FWunsch } from './flaechenSpiel'
import { BEHAUPTUNGEN } from './flaechenStufe7'
import { genauGleich } from './gleicheAufgabe'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart, spielText } from './grundSpiel'
import { lernzielVon, LERNZIELE_FLAECHEN } from './lernziele'
import { api } from './index'

const alle = aufgabenPool.filter((a) => a.themaId === 'm7')
const mit = <A extends FlaechenSpiel['art']>(art: A) => alle.filter((a) => a.spiel?.art === art).map((a) => ({ a, s: a.spiel as Extract<FlaechenSpiel, { art: A }> }))
/** Umfang ganz anders gerechnet: jede Kante zählt, die nur einmal vorkommt */
function kanten(l: Z[]): number {
  const m = new Map<string, number>()
  for (const [x, y] of l) for (const t of [`w${x},${y}`, `w${x},${y + 1}`, `s${x},${y}`, `s${x + 1},${y}`]) m.set(t, (m.get(t) ?? 0) + 1)
  return [...m.values()].filter((n) => n === 1).length
}
/** Rechnungen in Texten nachrechnen */
function falsch(t: string): string | null {
  for (const m of t.replace(/(\d)'(?=\d{3})/g, '$1').matchAll(/((?:\d+(?:\.\d+)?)(?: [+−⋅:] \d+(?:\.\d+)?)+) = (\d+(?:\.\d+)?)/g)) {
    const w = Function(`return (${m[1].replace(/−/g, '-').replace(/⋅/g, '*').replace(/:/g, '/')})`)() as number
    if (Math.abs(w - Number(m[2])) > 1e-9) return m[0]
  }
  return null
}

describe('Flächen und Umfang: Aufbau', () => {
  for (const stufe of [1, 2, 3, 4, 5, 6, 7]) it(`Level ${stufe}: 2 Lernziele mit je 2 Aufgabentypen, 400 bis 600 Aufgaben`, () => {
    const vorlagen = FLAECHEN_VORLAGEN.filter((v) => v.startsWith(`flaechen${stufe}`)), l = alle.filter((a) => vorlagen.includes(a.vorlage!))
    expect(vorlagen).toHaveLength(4)
    expect(LERNZIELE_FLAECHEN.filter((z) => z.stufe === stufe)).toHaveLength(2)
    expect(l.length).toBeGreaterThanOrEqual(400); expect(l.length).toBeLessThanOrEqual(600)
    for (const v of vorlagen) {
      expect(FLAECHEN_NAMEN[v], v).toBeTruthy(); expect(lernzielVon(v)?.stufe, v).toBe(stufe)
      for (const s of [1, 2, 3]) expect(new Set(alle.filter((a) => a.vorlage === v && a.schwierigkeit === s).map(genauGleich)).size, `${v} ${s}`).toBeGreaterThanOrEqual(20)
    }
  })
  it('jede Lösung wird als richtig erkannt, der Start nie', () => {
    for (const a of alle.filter((x) => x.spiel)) {
      const s = a.spiel!, l = spielLoesung(s)
      expect(spielBereit(s, l), a.id).toBe(true); expect(pruefeSpiel(s, l).richtig, a.id).toBe(true)
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false); expect(pruefeSpiel(s, spielStart(s)).richtig, a.id).toBe(false)
      expect(spielText(s, l), a.id).not.toMatch(s.art === 'wSortieren' ? /undefined|NaN|\?/ : /undefined|NaN|–|\?/)
    }
  })
  it('jede Runde hat 10 verschiedene Aufgaben, auch pro Aufgabentyp', async () => {
    for (const stufe of [1, 2, 3, 4, 5, 6, 7] as const) for (let i = 0; i < 6; i++) { const r = await api.startRunde('1', 'mathe', 'm7', undefined, stufe); expect(r!.aufgaben).toHaveLength(10); expect(new Set(r!.aufgaben.map(genauGleich)).size).toBe(10); expect(new Set(r!.aufgaben.map((a) => lernzielVon(a.vorlage)?.id)).size).toBe(2) }
    for (const v of FLAECHEN_VORLAGEN) { const r = await api.startRunde('1', 'mathe', 'm7', v); expect(new Set(r!.aufgaben.map(genauGleich)).size, v).toBe(10) }
  })
})

describe('Flächen und Umfang: Lösungen nachrechnen', () => {
  it('Beispiele aus der freigegebenen Beschreibung', () => {
    expect(umfang(rechteck(5, 3))).toBe(16)
    expect(umfang(rechteck(5, 4, (x, y) => x > 2 && y < 2))).toBe(18)
    expect(umfang(rechteck(5, 3, (x, y) => x === 2 && y < 2))).toBe(20)
    expect(hatLoch(rechteck(3, 3, (x, y) => x === 1 && y === 1))).toBe(true)
    expect(verbunden([[0, 0], [1, 1]])).toBe(false)
  })
  it('Zahlen: Umfang und Fläche aus der Figur neu bestimmt', () => {
    for (const { a, s } of mit('fZahl')) {
      expect(s.wert, a.id).toBe(s.einheit === 'cm' ? kanten(s.figur.ganz) : s.figur.ganz.length + (s.figur.halb?.length ?? 0) / 2)
      expect(Number.isInteger(s.wert), a.id).toBe(true)
      for (const f of s.fehler) { expect(f.wert, a.id).not.toBe(s.wert); expect(f.text, a.id).not.toMatch(new RegExp(`(^|\\D)${s.wert}(\\D|$)`)) }
      if (s.einheit === 'cm') expect(seiten(s.figur.ganz).reduce((x, y) => x + y.n, 0), a.id).toBe(s.wert)
      if (s.teppich) { const m = masse(s.figur), t = s.teppich; expect(t.x > 0 && t.y > 0 && t.x + t.b < m.b && t.y + t.h < m.h, a.id).toBe(true) }
    }
  })
  it('Gehege: Die Lösung passt aufs Gitter, typische Fehler bekommen den passenden Tipp', () => {
    for (const { a, s } of mit('fBauen')) s.ziele.forEach((z, i) => {
      const l = ausText(s.loesung[i]).ganz, m = masse({ ganz: l })
      expect(kanten(l), a.id).toBe(z.umfang); expect(m.b <= s.b && m.h <= s.h, a.id).toBe(true); expect(new Set(l.map(String)).size, a.id).toBe(l.length)
      if (z.anzahl) expect(l.length, a.id).toBe(z.anzahl)
      if (z.rechteck) expect(m.b * m.h, a.id).toBe(l.length)
    })
    const s: FlaechenSpiel = { art: 'fBauen', b: 8, h: 6, ziele: [{ umfang: 10, anzahl: 5 }], loesung: [''] }
    const p = (l: Z[]) => pruefeSpiel(s, [alsText({ ganz: l })])
    expect(p([[0, 0], [1, 0], [0, 1], [1, 1], [2, 0]]).richtig).toBe(true)
    expect(p(rechteck(5, 1)).rueck).toMatch(/zu lang/)
    expect(p([[0, 0], [1, 1], [1, 0], [3, 3], [2, 2]]).rueck).toMatch(/Ecke/)
    expect(p([[0, 0], [5, 5], [1, 0], [2, 0], [3, 0]]).rueck).toMatch(/mehreren Teilen/)
    expect(p(rechteck(4, 1)).rueck).toMatch(/sollen 5/)
    const r: FlaechenSpiel = { art: 'fBauen', b: 9, h: 7, ziele: [{ umfang: 12, rechteck: true }], loesung: [''] }
    expect(pruefeSpiel(r, [alsText({ ganz: rechteck(4, 3) })]).rueck).toMatch(/12 Kästchen. Gesucht ist aber der Umfang/)
    for (const [b, h] of [[4, 2], [3, 3], [5, 1], [2, 4]]) expect(pruefeSpiel(r, [alsText({ ganz: rechteck(b, h) })]).richtig).toBe(true)
  })
  it('Vergleichen: genau ein Bild ist gleich gross, geordnet wird nach der Fläche', () => {
    for (const { a, s } of mit('fOrdnen')) { const w = s.reihenfolge.map((i) => flaeche(s.karten[i])); expect(w.every((x, i) => !i || x > w[i - 1]), a.id).toBe(true) }
    for (const a of alle.filter((x) => !x.spiel)) {
      /* Kästchen im Bild zählen (das erste Rechteck ist der Grund) */
      const n = (t: string) => (t.match(/<rect/g) ?? []).length - 1, soll = n(a.bild!.svg!)
      expect(a.antworten.map((x) => n(x.svg!) === soll), a.id).toEqual(a.antworten.map((_, i) => i === a.richtig))
      expect(new Set(a.antworten.map((x) => x.svg)).size, a.id).toBe(4)
    }
  })
  it('Ergänzen: Die Lösung überdeckt nichts und macht B gleich gross wie A', () => {
    for (const { a, s } of mit('fErgaenzen')) {
      const l = ausText(s.loesung), z = (f: FFigur) => [...f.ganz, ...(f.halb ?? []).map((q): Z => [q.x, q.y])].map(String), belegt = [...z(l), ...z(s.zu)]
      expect(flaeche(l) + flaeche(s.zu), a.id).toBe(flaeche(s.a)); expect(new Set(belegt).size, a.id).toBe(belegt.length)
      for (const f of [l, s.zu]) for (const p of z(f)) { const [x, y] = p.split(',').map(Number); expect(x < s.b && y < s.h, a.id).toBe(true) }
      expect(pruefeSpiel(s, ['5,3']).richtig, a.id).toBe(false)
    }
  })
})

describe('Flächen und Umfang, Level 2: Lösungen nachrechnen', () => {
  /** Alle Zahlen einer Frage */
  const zahlen = (t: string) => (t.match(/\d+(\.\d+)?/g) ?? []).map(Number)
  it('Rechteck nach Wunsch: Die Frage, die Wünsche und die Lösung passen zusammen', () => {
    for (const { a, s } of mit('fZiehen')) {
      const l = s.loesung.map((t) => t.split(',').map(Number)), z = zahlen(a.frage)
      for (const [x, y, b, h] of l) expect(x + b <= s.b && y + h <= s.h, a.id).toBe(true)
      const u = l.map(([, , b, h]) => kanten(rechteck(b, h))), f = l.map(([, , b, h]) => rechteck(b, h).length)
      if (a.schwierigkeit === 1) { expect(f[0], a.id).toBe(z[0]); expect(l[0].slice(2), a.id).toContain(z[1]) }
      if (a.schwierigkeit === 2) { expect(u, a.id).toEqual([z[0], z[0]]); if (z[1]) expect(l[0].slice(2), a.id).toContain(z[1]); expect([...l[0].slice(2)].sort().join(), a.id).not.toBe([...l[1].slice(2)].sort().join()) }
      if (a.schwierigkeit === 3) expect([u[0], f[0]], a.id).toEqual(z)
    }
  })
  it('Rechteck nach Wunsch: Jedes passende Rechteck zählt, typische Fehler bekommen den passenden Tipp', () => {
    const p = (ziele: FWunsch[], ...ein: string[]) => pruefeSpiel({ art: 'fZiehen', b: 10, h: 8, ziele, loesung: ein }, ein)
    expect(p([{ flaeche: 12, seite: 3 }], '4,2,3,4').richtig).toBe(true); expect(p([{ flaeche: 12, seite: 3 }], '0,0,4,3').richtig).toBe(true)
    expect(p([{ flaeche: 12, seite: 3 }], '0,0,6,2').rueck).toMatch(/Seite soll aber 3 lang/)
    expect(p([{ flaeche: 12, seite: 3 }], '0,0,3,3').rueck).toMatch(/Umfang 12. Gesucht ist aber die Fläche/)
    expect(p([{ umfang: 16 }, { umfang: 16 }], '0,0,5,3', '0,0,3,5').rueck).toMatch(/nur gedreht/)
    expect(p([{ umfang: 16 }, { umfang: 16 }], '0,0,5,3', '2,0,5,3').rueck).toMatch(/sind gleich/)
    expect(p([{ umfang: 16 }, { umfang: 16 }], '0,0,5,3', '0,0,8,2').rueck).toMatch(/Fläche 16. Gesucht ist aber der Umfang/)
    expect(p([{ umfang: 16 }, { umfang: 16 }], '0,0,5,3', '0,0,4,4').richtig).toBe(true)
    expect(p([{ umfang: 20, flaeche: 21 }], '0,0,6,4').rueck).toMatch(/^Der Umfang passt schon/)
    expect(p([{ umfang: 20, flaeche: 24 }], '0,0,8,3').rueck).toMatch(/^Die Fläche passt schon/)
  })
  it('Zimmer und Plan: Umfang, Fläche und Seiten aus der Frage neu berechnet', () => {
    for (const { a, s } of mit('fRechnen').filter((x) => x.a.stufe === 2)) {
      const z = zahlen(a.frage), wert = s.felder.map((f) => f.wert), name = s.felder.map((f) => f.name).join()
      const soll = name === 'Umfang,Fläche' ? [z[0] + z[0] + z[1] + z[1], z[0] * z[1]] : name === 'Länge' ? [z[0] / z[1]] : name === 'Breite' ? [(z[0] - 2 * z[1]) / 2]
        : name === 'Fläche' ? [(z[0] / 4) ** 2] : z.length === 1 ? [4 * Math.sqrt(z[0])] : [2 * (z[0] / z[1] + z[1])]
      expect(wert, `${a.id} ${a.frage}`).toEqual(soll)
      for (const f of s.felder) expect(f.einheit, a.id).toBe(f.name === 'Fläche' ? 'm²' : 'm')
      /* Kein Fehler ist die Lösung, und kein Tipp nennt sie */
      for (const f of s.fehler) { expect(pruefeSpiel(s, f.werte.map((x) => String(x ?? 1))).richtig, a.id).toBe(false); for (const w of wert) expect(f.text, a.id).not.toMatch(new RegExp(`(^|\\D)${w}(\\D|$)`)) }
    }
  })
  it('Zahlen: Punkt und Komma zählen beide, vertauscht und halb richtig bekommen den passenden Tipp', () => {
    const { s } = mit('fRechnen').find(({ s: x }) => x.felder.length === 2 && x.felder.some((f) => !Number.isInteger(f.wert)))!
    const [u, f] = s.felder.map((x) => String(x.wert))
    expect(pruefeSpiel(s, [u.replace('.', ','), f.replace('.', ',')]).richtig).toBe(true)
    expect(pruefeSpiel(s, [f, u]).rueck).toMatch(/vertauscht/); expect(pruefeSpiel(s, [u, '1']).rueck).toMatch(/^Der Umfang stimmt\./); expect(pruefeSpiel(s, ['1', f]).rueck).toMatch(/^Die Fläche stimmt\./)
    expect(spielBereit(s, [u, '.'])).toBe(false)
  })
  it('Rand oder innen: Bei Angaben mit Zahl passt die Einheit zum Korb', () => {
    for (const a of alle) {
      const s = a.spiel
      if (s?.art !== 'wSortieren') continue
      expect(new Set(s.karten.map((k) => k.text)).size, a.id).toBe(s.karten.length); if (a.stufe === 7) expect(new Set(s.richtig).size, a.id).toBeGreaterThan(1); else expect(new Set(s.richtig).size, a.id).toBe(s.koerbe.length)
      if (a.stufe === 2 && a.schwierigkeit === 2) s.karten.forEach((k, i) => expect(s.koerbe[s.richtig[i]], a.id).toBe(k.text!.endsWith('²') ? 'Fläche' : 'Umfang'))
    }
  })
})

describe('Flächen und Umfang, Level 3: Lösungen nachrechnen', () => {
  const zahlen = (t: string) => (t.match(/\d+(\.\d+)?/g) ?? []).map(Number)
  const ohneLoesung = (a: { id: string }, text: string, wert: number) => expect(text, a.id).not.toMatch(new RegExp(`(^|\\D)${wert}(\\D|$)`))
  it('Schnitt setzen: Fläche neu gezählt, jeder passende Schnitt gilt, die Längen stimmen', () => {
    for (const { a, s } of mit('fSchnitt')) {
      expect(s.wert, a.id).toBe(s.figur.length); expect(stuecke(s.figur, s.loesung).length, a.id).toBe(a.schwierigkeit === 2 ? 3 : 2)
      const l = seiten(s.figur)
      for (const [i, t] of s.lab) expect(t, a.id).toBe(`${l[i].n} cm`)
      for (const f of s.fehler) { ohneLoesung(a, f.text, s.wert); expect(pruefeSpiel(s, [s.loesung, String(f.wert)]).rueck, a.id).toBe(f.text) }
      /* Die Längen im Bild genügen: Umriss aussen ist immer beschriftet */
      expect(s.lab.map(([i]) => i), a.id).toContain(aussen(ecken(s.figur), 'unten'))
      expect(pruefeSpiel(s, ['', String(s.wert)]).richtig, a.id).toBe(false)
    }
    const l = rechteck(8, 5, (x, y) => x >= 5 && y < 2), s: FlaechenSpiel = { art: 'fSchnitt', figur: l, lab: [], netz: true, loesung: '', wert: 34, tipp: 't', fehler: [] }
    expect(schnittBei(l, 'h', 2, 1)).toBe('h,2,0,5'); expect(schnittBei(l, 'v', 5, 3)).toBe('v,5,2,5'); expect(schnittBei(l, 'h', 2, 6)).toBeNull()
    for (const c of ['h,2,0,5', 'v,5,2,5', 'h,2,0,5;v,5,2,5']) expect(pruefeSpiel(s, [c, '34']).richtig, c).toBe(true)
    expect(pruefeSpiel(s, ['h,3,0,8', '34']).rueck).toMatch(/Ecke zu viel/); expect(pruefeSpiel(s, ['h,2,0,5', '49']).marken).toEqual(['richtig', 'fast'])
  })
  it('Rahmen, Wege und Treppen: aus den Zahlen der Frage neu gerechnet', () => {
    for (const { a, s } of mit('fRechnen').filter((x) => x.a.stufe === 3)) {
      const z = zahlen(a.frage), w = s.felder[0].wert
      if (a.vorlage === 'flaechen3-rahmen') {
        if (a.schwierigkeit === 1) { expect(w, a.id).toBe(z[0] * z[1] - z[2] * z[3]); expect(z[0] - z[2], a.id).toBe(z[1] - z[3]) }
        /* Der Weg in Streifen: oben und unten ganz, links und rechts dazwischen */
        if (a.schwierigkeit === 2) expect(w, a.id).toBe(2 * z[2] * (z[0] + 2 * z[2]) + 2 * z[2] * z[1])
        if (a.schwierigkeit === 3) expect(4 * w * z[0] + 4 * w * w, a.id).toBe(z[1])
      } else {
        const e = s.skizze!.ecken, laenge = e.reduce((n, p, i) => n + Math.abs(p[0] - e[(i + 1) % e.length][0]) + Math.abs(p[1] - e[(i + 1) % e.length][1]), 0)
        expect([Math.max(...e.map((p) => p[0])), Math.max(...e.map((p) => p[1]))], a.id).toEqual([z[0], z[1]])
        if (a.schwierigkeit! < 3) expect(w, a.id).toBe(laenge)
        else { expect(2 * (z[0] + z[1]) + 2 * w, a.id).toBe(z[2]); expect(w < z[1], a.id).toBe(true); expect(e[2][1] / z[1], a.id).toBeCloseTo(0.45) }
      }
      for (const f of s.fehler) { ohneLoesung(a, f.text, w); expect(pruefeSpiel(s, [String(f.werte[0])]).rueck, a.id).toBe(f.text) }
    }
  })
  it('Schere: Umfang und Fläche vorher und nachher neu gezählt', () => {
    const wort = (d: number) => (d < 0 ? 'kleiner' : d > 0 ? 'grösser' : 'gleich'), arten = new Set<string>()
    for (const { a, s } of mit('fSchere')) {
      expect(s.umfang, a.id).toBe(wort(kanten(s.nachher) - kanten(s.vorher))); expect(s.flaeche, a.id).toBe(wort(s.nachher.length - s.vorher.length))
      expect(verbunden(s.nachher) && !hatLoch(s.nachher), a.id).toBe(true); arten.add(`${a.schwierigkeit} ${s.umfang} ${s.flaeche}`)
    }
    expect([...arten].sort()).toEqual(['1 gleich kleiner', '1 kleiner kleiner', '2 grösser grösser', '2 grösser kleiner'])
  })
  it('Kästchen wegnehmen: Jedes passende Kästchen zählt, jedes andere bekommt einen Tipp', () => {
    for (const { a, s } of mit('fTippen')) for (const p of s.figur) {
      const rest = s.figur.filter((q) => q !== p), gut = verbunden(rest) && !hatLoch(rest) && kanten(rest) - kanten(s.figur) === s.plus, r = pruefeSpiel(s, [p.join()])
      expect(r.richtig, `${a.id} ${p}`).toBe(gut); expect(!!r.rueck, a.id).toBe(!gut)
    }
  })
})

describe('Flächen und Umfang, Level 4: Lösungen nachrechnen', () => {
  const zahlen = (t: string) => (t.match(/\d+(\.\d+)?/g) ?? []).map(Number)
  const ohneLoesung = (a: { id: string }, text: string, wert: number) => expect(text, a.id).not.toMatch(new RegExp(`(^|\\D)${wert}(\\D|$)`))
  /** Fläche eines Vielecks aus seinen Ecken */
  const vieleck = (e: Z[]) => Math.abs(e.reduce((n, p, i) => n + p[0] * e[(i + 1) % e.length][1] - p[1] * e[(i + 1) % e.length][0], 0)) / 2
  it('Schneiden und schieben: Fläche aus den Ecken, nur der eine Platz ergibt ein Rechteck', () => {
    for (const { a, s } of mit('fSchieben')) {
      expect(s.wert, a.id).toBe(vieleck([[s.v, 0], [s.v + s.g, 0], [s.g, s.h], [0, s.h]])); expect(s.v < s.g, a.id).toBe(true)
      for (const o of ['0,0', `${s.g - 1},0`, `${s.g},1`]) expect(pruefeSpiel(s, [o, String(s.wert)]).rueck, a.id).toMatch(/kein Rechteck/)
      for (const f of s.fehler) { ohneLoesung(a, f.text, s.wert); expect(pruefeSpiel(s, [`${s.g},0`, String(f.wert)]).rueck, a.id).toBe(f.text) }
    }
  })
  it('Parallelogramm und Dreieck: aus den Zahlen der Frage neu gerechnet', () => {
    for (const { a, s } of mit('fRechnen').filter((x) => x.a.stufe === 4)) {
      const z = zahlen(a.frage), w = s.felder[0].wert
      if (a.vorlage === 'flaechen4-schieben') {
        if (a.schwierigkeit === 2) { expect(w, a.id).toBe(z[0] * z[2]); expect(z[1] > z[2], a.id).toBe(true) }
        /* Beide Höhen gehören zum gleichen Parallelogramm: Die Höhe ist nie länger als die andere Seite */
        else { const [s1, s2, wieder, h, zuletzt] = z; expect([wieder, zuletzt], a.id).toEqual([s1, s2]); expect(w * s2, a.id).toBe(s1 * h); expect(h < s2 && w < s1, a.id).toBe(true) }
      } else if (a.schwierigkeit === 3) expect((w * z[1]) / 2, a.id).toBe(z[0])
      else expect(w * 2, a.id).toBe(z[0] * z[1])
      if (s.skizze) { expect(vieleck(s.skizze.ecken), a.id).toBe(w); const e = s.skizze.ecken, i = s.skizze.recht!, [p, q, r] = [e[i], e[(i + 1) % 3], e[(i + 2) % 3]]; expect(Math.abs((q[0] - p[0]) * (r[0] - p[0]) + (q[1] - p[1]) * (r[1] - p[1])), a.id).toBe(0) }
      for (const f of s.fehler) { ohneLoesung(a, f.text, w); expect(pruefeSpiel(s, [String(f.werte[0])]).rueck, a.id).toBe(f.text) }
    }
  })
  it('Welche Linie ist die Höhe? Genau eine Linie von der Ecke gegenüber steht senkrecht auf der Grundseite', () => {
    const wo = new Map<number, number>()
    for (const { a, s } of mit('fLinie')) {
      const [p, q] = s.grund, g: Z = [q[0] - p[0], q[1] - p[1]]
      const recht = s.linien.map((l) => Math.abs((l.b[0] - l.a[0]) * g[0] + (l.b[1] - l.a[1]) * g[1]) / Math.hypot(...g) / Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]) < 0.01)
      expect(recht, a.id).toEqual(s.linien.map((_, i) => i === s.richtig)); expect(s.linien, a.id).toHaveLength(a.schwierigkeit === 1 ? 3 : 4)
      /* Leicht liegt die Grundseite unten, mittel immer schräg, schwer liegt die Höhe ausserhalb */
      if (a.schwierigkeit === 1) expect(p[1], a.id).toBe(q[1])
      if (a.schwierigkeit === 2) expect(Math.abs(g[1]) > 1, a.id).toBe(true)
      const f = s.linien[s.richtig].b, t = ((f[0] - p[0]) * g[0] + (f[1] - p[1]) * g[1]) / (g[0] ** 2 + g[1] ** 2)
      expect(t < 0, a.id).toBe(a.schwierigkeit === 3); expect(!!s.weiter, a.id).toBe(a.schwierigkeit === 3)
      s.linien.forEach((l, i) => { if (i !== s.richtig) { expect(l.tipp, a.id).toBeTruthy(); expect(pruefeSpiel(s, [String(i)]).rueck, a.id).toBe(l.tipp) } })
      if (a.schwierigkeit === 2) { const l = s.linien.find((x) => /gerade nach unten/.test(x.tipp))!; expect(Math.abs(l.b[0] - l.a[0]), a.id).toBeLessThan(0.03) }
      wo.set(s.richtig, (wo.get(s.richtig) ?? 0) + 1)
    }
    expect(wo.size).toBe(4)
  })
  it('Ecke verschieben: Jeder passende Punkt zählt, jeder andere bekommt den passenden Tipp', () => {
    for (const { a, s } of mit('fEcke')) {
      let gut = 0
      for (let x = 0; x <= s.b; x++) for (let y = 0; y <= s.h; y++) {
        const c: Z = [x, y], f = vieleck([s.A, s.B, c]), rechts = (s.B[0] - s.A[0]) * (x - s.A[0]) + (s.B[1] - s.A[1]) * (y - s.A[1]) === 0, r = pruefeSpiel(s, [c.join()]), soll = f === s.flaeche && (!s.recht || rechts)
        expect(r.richtig, `${a.id} ${c}`).toBe(soll); if (soll) gut++; else expect(r.rueck, a.id).toMatch(!f ? /kein Dreieck/ : f === s.flaeche ? /rechter Winkel/ : f > s.flaeche ? /zu gross/ : /zu klein|halb so gross/)
      }
      expect(gut, a.id).toBeGreaterThanOrEqual(s.recht ? 1 : 2)
      const z = zahlen(a.frage)
      if (a.schwierigkeit! < 3) expect([Math.hypot(s.B[0] - s.A[0], s.B[1] - s.A[1]), s.flaeche], a.id).toEqual(z.slice(0, 2)); else { expect(s.flaeche, a.id).toBe(z[0]); expect(s.A[0] !== s.B[0] && s.A[1] !== s.B[1], a.id).toBe(true) }
      expect(!!s.recht, a.id).toBe(a.schwierigkeit === 2)
    }
  })
  it('Rechteck rundherum: 12 − 4 − 1.5 − 1.5 = 5', () => {
    const r = eckenRundherum([[0, 3], [4, 1], [1, 0]])!
    expect(r.b * r.h).toBe(12); expect(r.teile.map(([a, b, c]) => dreieck(a, b, c)).sort()).toEqual([1.5, 1.5, 4])
  })
})

describe('Flächen und Umfang, Level 5: Lösungen nachrechnen', () => {
  const zahlen = (t: string) => (t.match(/\d+(\.\d+)?/g) ?? []).map(Number)
  const ohneLoesung = (a: { id: string }, text: string, wert: number) => expect(text, a.id).not.toMatch(new RegExp(`(^|\\D)${wert}(\\D|$)`))
  const vieleck = (e: Z[]) => Math.abs(e.reduce((n, p, i) => n + p[0] * e[(i + 1) % e.length][1] - p[1] * e[(i + 1) % e.length][0], 0)) / 2
  it('Trapez verdoppeln: Fläche aus den Ecken, nur der eine Platz ergibt ein Parallelogramm', () => {
    for (const { a, s } of mit('fTrapez')) {
      expect(s.wert, a.id).toBe(vieleck([[0, s.h], [s.a, s.h], [s.v + s.c, 0], [s.v, 0]])); expect(s.c < s.a, a.id).toBe(true)
      expect(pruefeSpiel(s, ['', String(s.wert)]).rueck, a.id).toMatch(/Schiebe zuerst/)
      for (const o of ['1,0', '-1,0', '0,1', '2,1']) expect(pruefeSpiel(s, [o, String(s.wert)]).rueck, a.id).toMatch(/kein Parallelogramm/)
      for (const f of s.fehler) { ohneLoesung(a, f.text, s.wert); expect(pruefeSpiel(s, ['0,0', String(f.wert)]).rueck, a.id).toBe(f.text) }
    }
  })
  it('Trapez und Drachen: aus den Zahlen der Frage neu gerechnet', () => {
    for (const { a, s } of mit('fRechnen').filter((x) => x.a.stufe === 5)) {
      const z = zahlen(a.frage), w = s.felder[0].wert
      if (a.vorlage === 'flaechen5-trapez') { if (a.schwierigkeit === 2) expect(w, a.id).toBe(((z[0] + z[1]) / 2) * z[2]); else expect(((w + z[2]) / 2) * z[1], a.id).toBe(z[0]) }
      else if (a.schwierigkeit === 3) expect((w * z[1]) / 2, a.id).toBe(z[0])
      else expect(w * 2, a.id).toBe(z[0] * z[1])
      expect(!!s.skizze, a.id).toBe(a.vorlage === 'flaechen5-drachen' && a.schwierigkeit === 1)
      if (s.skizze) { const e = s.skizze.ecken, l = e.map((p, i) => Math.hypot(p[0] - e[(i + 1) % 4][0], p[1] - e[(i + 1) % 4][1])); expect(vieleck(e), a.id).toBe(w); expect(new Set(l.map((x) => x.toFixed(6))).size, a.id).toBe(1); s.skizze.staebe!.forEach((x, i) => expect(x.t, a.id).toBe(`${z[i]} dm`)) }
      for (const f of s.fehler) { ohneLoesung(a, f.text, w); expect(pruefeSpiel(s, [String(f.werte[0])]).rueck, a.id).toBe(f.text) }
    }
  })
  it('Grundstück vermessen: Fläche aus den Ecken, alle Ecken auf Gitterpunkten', () => {
    for (const { a, s } of mit('fGrund')) {
      expect(s.wert, a.id).toBe(vieleck(s.ecken)); expect(s.ecken.flat().every((x) => Number.isInteger(x) && x >= 0 && x <= 8), a.id).toBe(true)
      expect(!!s.teile, a.id).toBe(a.schwierigkeit === 1); expect(!!s.ziehen, a.id).toBe(a.schwierigkeit !== 1)
      if (a.schwierigkeit === 3) expect(s.ecken, a.id).toHaveLength(3)
      for (const f of s.fehler) { ohneLoesung(a, f.text, s.wert); expect(pruefeSpiel(s, [String(f.wert)]).rueck, a.id).toBe(f.text) }
    }
  })
  it('Insel schätzen: Halbe zählen liegt nahe bei der genauen Fläche, die typischen Fehler nicht', () => {
    for (const { a, s } of mit('fInsel')) {
      const genau = vieleck(s.rand), g = s.ganz.length, t = s.teil.length, pro = s.pro ?? 1, k = g + t / 2
      expect(t % 2, a.id).toBe(0); expect(s.wert, a.id).toBe(k * pro); expect(Math.abs(k - genau) / genau, a.id).toBeLessThanOrEqual(0.07)
      expect([...s.ganz, ...s.teil].reduce((n, [x, y]) => n + anteil(s.rand, x, y), 0), a.id).toBeCloseTo(genau, 6)
      for (const [x, y] of s.ganz) expect(anteil(s.rand, x, y), a.id).toBeCloseTo(1, 4)
      for (const [x, y] of s.teil) { const n = anteil(s.rand, x, y); expect(n >= 0.03 && n <= 0.97, a.id).toBe(true) }
      expect(Math.max(...s.rand.map((p) => p[0])) <= 9 && Math.max(...s.rand.map((p) => p[1])) <= 7, a.id).toBe(true)
      if (s.farbig) {
        for (const ein of [[g, t, g], [g, t, g + t], [g + 1, t, k], [g, t + 1, k], [t, g, k]]) { const p = pruefeSpiel(s, ein.map(String)); expect(p.richtig, a.id).toBe(false); ohneLoesung(a, p.rueck, k) }
        continue
      }
      expect([s.von, s.bis], a.id).toEqual([Math.ceil(genau * pro * 0.85), Math.floor(genau * pro * 1.15)])
      for (const [w, ok] of [[s.von, true], [s.bis, true], [s.wert, true], [s.von - 1, false], [s.bis + 1, false], [g * pro, false], [(g + t) * pro, false]] as const) expect(pruefeSpiel(s, [String(w)]).richtig, `${a.id} ${w}`).toBe(ok)
      if (s.pro) expect(pruefeSpiel(s, [String(k)]).rueck, a.id).toMatch(k < s.von ? /Wie gross ist ein Kästchen/ : /./)
    }
  })
})

describe('Flächen und Umfang, Level 6: Lösungen nachrechnen', () => {
  const zahlen = (t: string) => (t.replace(/ Rechne mit .*$/, '').match(/\d+(\.\d+)?/g) ?? []).map(Number)
  const nah = (a: { id: string }, w: number, soll: number) => expect(Math.abs(w - soll), a.id).toBeLessThan(1e-6)
  const ohneLoesung = (a: { id: string }, text: string, wert: number) => expect(text, a.id).not.toMatch(new RegExp(`(^|[^\\d.])${String(wert).replace('.', '\\.')}(?![\\d]|\\.\\d)`))
  /** Gerundet auf eine und zwei Stellen, mit 3.14 oder mit der π-Taste */
  const auch = (w: number, taste: number) => [w, Number(w.toFixed(1)), Number(taste.toFixed(1)), Number(taste.toFixed(2))]
  it('Rad abrollen und Kreis zerschneiden, leicht: Umfang und Fläche, zuerst wird abgerollt oder geschnitten', () => {
    for (const { a, s } of [...mit('fRad'), ...mit('fSchneiden')]) {
      const [x] = zahlen(a.frage), faktor = s.art === 'fRad' ? x : x * x, fertig = spielLoesung(s)[0]
      nah(a, s.wert, faktor * 3.14)
      for (const w of auch(s.wert, faktor * Math.PI)) for (const t of [String(w), String(w).replace('.', ',')]) expect(pruefeSpiel(s, [fertig, t]).richtig, `${a.id} ${t}`).toBe(true)
      expect(pruefeSpiel(s, [s.art === 'fRad' ? '60' : '16', String(s.wert)]).rueck, a.id).toMatch(/zuerst/)
      for (const f of s.fehler) { ohneLoesung(a, f.text, s.wert); expect(pruefeSpiel(s, [fertig, String(f.wert)]).rueck, `${a.id} ${f.wert}`).toBe(f.text) }
    }
  })
  it('Zahlen eintippen: aus den Zahlen der Frage neu gerechnet, auch mit der π-Taste', () => {
    for (const { a, s } of mit('fRechnen').filter((x) => x.a.stufe === 6)) {
      const z = zahlen(a.frage), f = s.felder[0], art = `${a.vorlage!.slice(10)}${a.schwierigkeit}`
      const rechne: Record<string, (p: number) => number> = {
        rad2: (p) => 2 * z[0] * p, rad3: (p) => (z[0] * p * z[1]) / 100, bahn1: (p) => (z[0] * p) / 2, bahn2: (p) => (z[0] * p) / 2 + z[0], bahn3: (p) => 2 * z[0] + z[1] * p,
        kreis2: (p) => (z[0] / 2) ** 2 * p, kreis3: (p) => Math.sqrt(z[0] / p) * (f.name === 'Radius' ? 1 : 2), pizza1: () => (z[1] / z[0]) ** 2, pizza3: (p) => (z[0] ** 2 - z[1] ** 2) * p,
      }
      nah(a, f.wert, rechne[art](3.14))
      for (const w of auch(f.wert, rechne[art](Math.PI))) expect(pruefeSpiel(s, [String(w)]).richtig, `${a.id} ${w}`).toBe(true)
      for (const x of s.fehler) { ohneLoesung(a, x.text, f.wert); const p = pruefeSpiel(s, [String(x.werte[0])]); expect(p.richtig, `${a.id} ${x.werte[0]}`).toBe(false); expect(p.rueck, `${a.id} ${x.werte[0]}`).toBe(x.text) }
      expect(!!s.kreis, a.id).toBe(a.schwierigkeit === 1)
    }
  })
  it('Pizza-Vergleich: beide Flächen und das grössere Angebot, manchmal sind beide gleich gross', () => {
    const wo = new Map<string, number>(), wort: Record<string, number> = { eine: 1, zwei: 2, drei: 3, vier: 4 }
    for (const { a, s } of mit('fPizza')) {
      const l = [...a.frage.matchAll(/: (eine|zwei|drei|vier) Pizzas? mit (?:je )?(\d+)/g)].map((m) => ({ n: wort[m[1]], d: Number(m[2]) })), [fa, fb] = l.map((x) => (x.n * x.d ** 2 * 3.14) / 4), mehr = Math.abs(fa - fb) < 1e-6 ? 'gleich' : fa > fb ? 'A' : 'B', gut = spielLoesung(s)
      expect(l, a.id).toEqual([s.a, s.b]); nah(a, Number(gut[0]), fa); nah(a, Number(gut[1]), fb); expect(gut[2], a.id).toBe(mehr); wo.set(mehr, (wo.get(mehr) ?? 0) + 1)
      const taste = [fa, fb].map((x) => ((x * Math.PI) / 3.14).toFixed(1))
      expect(pruefeSpiel(s, [...taste, mehr]).richtig, a.id).toBe(true)
      expect(pruefeSpiel(s, [gut[0], gut[1], mehr === 'A' ? 'B' : 'A']).richtig, a.id).toBe(false)
      for (const [ein, soll] of [[[String((s.a.n * s.a.d ** 2 * 3.14).toFixed(2)), gut[1], mehr], /Durchmesser/], [[gut[0], String((s.b.d * 3.14).toFixed(2)), mehr], /Umfang/], ...(s.a.n > 1 ? [[[String(Number((fa / s.a.n).toFixed(4))), gut[1], mehr], /erst eine Pizza/]] : [])] as [string[], RegExp][]) { const p = pruefeSpiel(s, ein); expect(p.richtig, a.id).toBe(false); expect(p.rueck, `${a.id} ${ein}`).toMatch(soll) }
    }
    expect(Math.min(...['A', 'B', 'gleich'].map((x) => wo.get(x) ?? 0))).toBeGreaterThan(3)
  })
})

describe('Flächen und Umfang: Erklärungen und Quiz', () => {
  it('jeder Weg endet mit der Aufgabe selbst, dann kommt eine andere', () => {
    for (const a of alle) {
      const k = erklaerungFuer(a)!.karten
      expect(k.length, a.id).toBeGreaterThanOrEqual(4); expect(k.length, a.id).toBeLessThanOrEqual(7)
      expect(k[k.length - 2].auftrag, a.id).toBe(a.frage); expect(k[k.length - 2].spiel, a.id).toBe(a.spiel); expect(k[k.length - 1].neu, a.id).toBe(true)
      expect(JSON.stringify(k[k.length - 1]), a.id).not.toBe(JSON.stringify({ ...k[k.length - 2], titel: 'Neue Aufgabe', neu: true }))
      for (const x of k) {
        expect(eingabeStimmt(x, x.richtig), `${a.id} ${x.titel}`).toBe(true)
        if (x.wahl) { expect(x.wahl, `${a.id} ${x.titel}`).toContain(x.richtig); expect(new Set(x.wahl).size, a.id).toBe(4) }
        for (const t of [x.auftrag, x.tipp, x.lob]) { expect(t, a.id).not.toMatch(/ß|undefined|NaN| {2}/); expect(falsch(t), `${a.id} ${t}`).toBeNull() }
        if (x.art === 'zahl') expect(x.tipp, `${a.id} ${x.titel}`).not.toMatch(new RegExp(`= ${x.richtig}\\b`))
      }
      expect(falsch(a.antworten[a.richtig].feedback), a.id).toBeNull()
    }
  })
  it('Quizfragen: vier verschiedene Antworten', () => {
    const l = flaechenAuswahl()
    expect(l.length).toBeGreaterThanOrEqual(100)
    for (const a of l) expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
  })
})

describe('Flächen und Umfang, Level 7: Lösungen nachrechnen', () => {
  const zahlen = (t: string) => (t.replace(/ Rechne mit .*$/, '').match(/\d+(\.\d+)?/g) ?? []).map(Number)
  const l7 = alle.filter((a) => a.stufe === 7)
  /** Das grösste Gehege durch Ausprobieren: «kurz» Seiten der einen und «lang» Seiten der anderen Richtung brauchen Zaun */
  const groesstes = (zaun: number, kurz: number, lang: number) => { let beste = 0; for (let w = 1; w * kurz < zaun; w++) { const l = (zaun - w * kurz) / lang; if (Number.isInteger(l) && l > 0) beste = Math.max(beste, w * l) } return beste }
  it('Das grösste Gehege: alle möglichen Gehege ausprobiert', () => {
    for (const a of l7.filter((x) => x.vorlage === 'flaechen7-gehege')) {
      const s = a.spiel!, [zaun] = zahlen(a.frage), innen = /drei Zäune/.test(a.frage) ? 3 : /zwei Zäune/.test(a.frage) ? 2 : 1
      const soll = a.schwierigkeit === 1 ? groesstes(zaun, 2, 2) : a.schwierigkeit === 2 ? groesstes(zaun, 2, 1) : groesstes(zaun, innen + 2, 2), gibt = (w: number) => pruefeSpiel(s, s.art === 'fGehege' ? ['1', String(w)] : [String(w)])
      expect(gibt(soll).richtig, a.id).toBe(true); expect(gibt(soll + 1).richtig, a.id).toBe(false); expect(gibt(soll + 1).rueck, a.id).not.toContain(String(soll))
      if (s.art !== 'fGehege' && s.art !== 'fRechnen') throw new Error(a.id)
      const falsche = s.art === 'fGehege' ? s.fehler.map((f) => [f.wert, f.text] as const) : s.fehler.map((f) => [f.werte[0]!, f.text] as const)
      for (const [w, text] of falsche) { expect(gibt(w).richtig, `${a.id} ${w}`).toBe(false); expect(gibt(w).rueck).toBe(text); if (/grösseres/.test(text)) expect(w, a.id).toBeLessThan(soll) }
    }
  })
  it('Alles doppelt: aus den Zahlen der Frage neu gerechnet', () => {
    const mal: Record<string, number> = { verdoppelt: 2, verdreifacht: 3, vervierfacht: 4, 'verfünffacht': 5 }
    for (const a of l7.filter((x) => x.vorlage === 'flaechen7-doppelt')) {
      const s = a.spiel!, z = zahlen(a.frage)
      if (s.art !== 'fRechnen') throw new Error(a.id)
      const f = mal[/ver\w*(?:ü\w+)?t(?=\.)/.exec(a.frage)?.[0] ?? ''], [l, b] = z
      const soll = a.schwierigkeit === 1 ? [(2 * (f * l + f * b)) / (2 * (l + b)), (f * l * f * b) / (l * b)] : a.schwierigkeit === 2 ? ((x: number, y: number) => [2 * (x + y), x * y])(a.frage.includes('Nur die Länge') ? f * l : l, a.frage.includes('Nur die Breite') ? f * b : b) : [4 * Math.sqrt(z[0] * z[1])]
      expect(s.felder.map((x) => x.wert), a.id).toEqual(soll)
      for (const x of s.fehler) { const p = pruefeSpiel(s, x.werte.map((w, i) => String(w ?? soll[i] + 1))); expect(p.richtig, a.id).toBe(false); expect(p.rueck.length, a.id).toBeGreaterThan(5) }
    }
  })
  it('Beispiele und Gegenbeispiele: Jedes passende Rechteck zählt, jedes andere nicht', () => {
    for (const { a, s } of mit('fBeispiel')) {
      const r = s.regel, z = zahlen(a.frage)
      if (a.schwierigkeit === 2) { expect([r.ist, r.zahl], a.id).toEqual(z); expect(r.was, a.id).toBe(/cm Umfang hat/.test(a.frage) ? 'umfang' : 'flaeche') }
      else { const [l, b] = z, f = /doppelt so lang/.test(a.frage) ? 2 : 3; expect([r.ist, r.zahl], a.id).toEqual(r.was === 'umfang' ? [f * 2 * (l + b), f * f * l * b] : [f * f * l * b, f * 2 * (l + b)]); expect(a.frage).toContain(`${f * f}-mal so gross`) }
      let ja = 0, nein = 0
      for (let b = 1; b <= 200; b++) {
        const l = r.was === 'umfang' ? r.ist / 2 - b : r.ist / b
        if (l <= 0 || !Number.isInteger(l)) continue
        const w = r.was === 'umfang' ? l * b : 2 * (l + b), stimmt = r.dann === '>' ? w > r.zahl : r.dann === '<' ? w < r.zahl : w === r.zahl
        if (stimmt) ja++; else nein++
        const ein = s.ziele.length === 1 ? [String(l), String(b)] : [...s.loesung.slice(0, 2), String(l), String(b)]
        expect(pruefeSpiel(s, ein).richtig, `${a.id} ${l} ${b}`).toBe(!stimmt)
        if (s.ziele.length === 2) expect(pruefeSpiel(s, [String(l), String(b), ...s.loesung.slice(2)]).richtig, `${a.id} ${l} ${b}`).toBe(stimmt)
        expect(pruefeSpiel(s, [...ein.slice(0, -1), String(b + 0.5)]).richtig, a.id).toBe(false)
      }
      expect(Math.min(ja, nein), a.id).toBeGreaterThan(0)
    }
  })
  it('Immer, manchmal, nie: mit vielen Beispielen geprüft, jede Karte hat ihren Korb', () => {
    const paare: [number, number][] = Array.from({ length: 144 }, (_, i) => [1 + (i % 12), 1 + Math.floor(i / 12)]), U = ([l, b]: number[]) => 2 * (l + b), F = ([l, b]: number[]) => l * b
    const zu2 = paare.flatMap((p) => paare.map((q) => [p, q] as const))
    const proben: [RegExp, boolean[]][] = [
      [/Rechtecke mit gleichem Umfang haben/, zu2.filter(([p, q]) => U(p) === U(q)).map(([p, q]) => F(p) === F(q))], [/gleich grosser Fläche haben den/, zu2.filter(([p, q]) => F(p) === F(q)).map(([p, q]) => U(p) === U(q))],
      [/längeren Umfang/, zu2.filter(([p, q]) => U(p) > U(q)).map(([p, q]) => F(p) > F(q))], [/hat das Quadrat/, paare.map((p) => (U(p) / 4) ** 2 >= F(p))], [/beide Seiten/, paare.map((p) => 4 * F(p) === 2 * F(p))],
      [/^Zwei Dreiecke/, zu2.filter(([p, q]) => F(p) === F(q)).map(([p, q]) => p[0] === q[0])], [/^Ein Dreieck/, paare.map((p) => F(p) / 2 === F(p))], [/den Radius/, paare.map(([r]) => 4 * r * r === 2 * r * r)], [/^Ein Parallelogramm/, paare.map((p) => F(p) === F(p))], [/Gegenseite/, paare.map(([g, h]) => ((g / 2) * h) / 2 === (g * h) / 4)],
      [/bleibt der Umfang/, [umfang(rechteck(5, 4, (x, y) => x > 2 && y < 2)) === 18, umfang(rechteck(6, 3, (x, y) => x > 4 && y < 1)) === 18]], [/bleibt die Fläche/, [false, false]],
    ]
    expect(BEHAUPTUNGEN).toHaveLength(proben.length)
    for (const [was, l] of proben) { const b = BEHAUPTUNGEN.filter((x) => was.test(x.text)); expect(b, String(was)).toHaveLength(1); expect(b[0].korb, b[0].text).toBe(l.every(Boolean) ? 0 : l.some(Boolean) ? 1 : 2) }
  })
  it('Schattenflächen: gefärbte Fläche aus den Ecken neu bestimmt', () => {
    for (const a of l7.filter((x) => x.vorlage === 'flaechen7-schatten')) {
      const s = a.spiel!
      if (s.art !== 'fRechnen' || s.zusammen?.art !== 'schatten') throw new Error(a.id)
      const q = s.zusammen, z = zahlen(a.frage), p: Z = [q.x ?? 0, q.y ?? 0], w = s.felder[0].wert, frei = (pi: number) => (q.form === 'viertel' ? q.b * q.b - (q.b / 2) ** 2 * pi : q.b * q.h - (q.h * q.h * pi) / 2)
      expect(z[0], a.id).toBe(q.b)
      const soll = q.form === 'dreieck' ? dreieck([0, q.h], [q.b, q.h], p) : q.form === 'punkt' ? (q.seitlich ? dreieck([0, 0], [0, q.h], p) + dreieck([q.b, 0], [q.b, q.h], p) : dreieck([0, 0], [q.b, 0], p) + dreieck([0, q.h], [q.b, q.h], p)) : frei(3.14)
      expect(Math.abs(w - soll), a.id).toBeLessThan(1e-6)
      if (a.schwierigkeit === 3) expect(pruefeSpiel(s, [frei(Math.PI).toFixed(1)]).richtig, a.id).toBe(true)
      for (const x of s.fehler) expect(pruefeSpiel(s, [String(x.werte[0])]).rueck, a.id).toBe(x.text)
    }
  })
})
