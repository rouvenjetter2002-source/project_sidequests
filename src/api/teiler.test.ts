import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { eingabeStimmt, erklaerungFuer } from './erklaerungAufgabe'
import { genauGleich, wirktGleich } from './gleicheAufgabe'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart, spielText } from './grundSpiel'
import { api } from './index'
import { lernzielVon, LERNZIELE_TEILER } from './lernziele'
import { teilerAuswahl, TEILER_NAMEN, TEILER_VORLAGEN } from './teilerAufgaben'
import { plaettchenPlaetze, type TeilerSpiel } from './teilerSpiel'

const alle = aufgabenPool.filter((a) => a.themaId === 'm14')
const von = (v: string) => alle.filter((a) => a.vorlage === v).map((a) => ({ a, g: a.schwierigkeit }))
const art = <A extends TeilerSpiel['art']>(s: unknown, _: A) => s as Extract<TeilerSpiel, { art: A }>
const zahlen = (t: string) => (t.match(/\d+/g) ?? []).map(Number)
/** Unabhängig vom Generator: Teiler durch Ausprobieren */
const teiler = (n: number) => { const l: number[] = []; for (let i = 1; i <= n; i++) if (Number.isInteger(n / i)) l.push(i); return l }
const rechtecke = (n: number) => { let r = 0; for (let i = 1; i <= n; i++) for (let j = i; j <= n; j++) if (i * j === n) r++; return r }
const ohne = (id: string, t: string, w: number) => expect(zahlen(t), `${id} ${t}`).not.toContain(w)
/** Alle Rechnungen «a ⋅ b = c», «a + b = c» und «a = b ⋅ c + d» in einem Text */
function falsch(t: string): string | null {
  for (const m of t.matchAll(/(\d+) ([⋅+]) (\d+) = (\d+)/g)) if ((m[2] === '⋅' ? +m[1] * +m[3] : +m[1] + +m[3]) !== +m[4]) return m[0]
  for (const m of t.matchAll(/(\d+) = (\d+) ⋅ (\d+) \+ (\d+)/g)) if (+m[1] !== +m[2] * +m[3] + +m[4]) return m[0]
  return null
}

describe('Teilbarkeit und Primzahlen: Aufbau', () => {
  it('Level 1: 2 Lernziele mit je 2 Aufgabentypen, 400 bis 600 Aufgaben', () => {
    expect(TEILER_VORLAGEN).toHaveLength(4); expect(LERNZIELE_TEILER).toHaveLength(2)
    expect(alle.length).toBeGreaterThanOrEqual(400); expect(alle.length).toBeLessThanOrEqual(600)
    for (const v of TEILER_VORLAGEN) {
      expect(TEILER_NAMEN[v], v).toBeTruthy(); expect(lernzielVon(v)?.stufe, v).toBe(1)
      for (const s of [1, 2, 3]) expect(new Set(von(v).filter((x) => x.g === s).map((x) => wirktGleich(x.a))).size, `${v} ${s}`).toBeGreaterThanOrEqual(12)
    }
  })
  it('jede Lösung wird als richtig erkannt, der Start nie', () => {
    for (const a of alle) {
      const s = a.spiel!, l = spielLoesung(s)
      expect(spielBereit(s, l), a.id).toBe(true); expect(pruefeSpiel(s, l).richtig, a.id).toBe(true)
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false); expect(pruefeSpiel(s, spielStart(s)).richtig, a.id).toBe(false)
      expect(spielText(s, l), a.id).not.toMatch(/undefined|NaN/)
    }
  })
  it('jede Runde hat 10 verschiedene Aufgaben zu beiden Lernzielen, auch pro Aufgabentyp', async () => {
    for (let i = 0; i < 12; i++) { const r = await api.startRunde('1', 'mathe', 'm14', undefined, 1); expect(new Set(r!.aufgaben.map(genauGleich)).size).toBe(10); expect(new Set(r!.aufgaben.map((a) => lernzielVon(a.vorlage)?.id)).size).toBe(2) }
    for (const v of TEILER_VORLAGEN) { const r = await api.startRunde('1', 'mathe', 'm14', v); expect(new Set(r!.aufgaben.map(genauGleich)).size, v).toBe(10) }
  })
  it('Rechnungen in allen Texten stimmen', () => {
    expect(falsch('3 ⋅ 4 = 13')).not.toBeNull(); expect(falsch('14 = 3 ⋅ 4 + 1')).not.toBeNull()
    for (const a of alle) {
      const e = erklaerungFuer(a)!
      for (const t of [a.frage, ...a.hinweise, a.antworten[0].feedback ?? '', ...e.karten.flatMap((k) => [k.auftrag, k.tipp, k.loesung])]) expect(falsch(t), `${a.id} ${t}`).toBeNull()
    }
  })
  it('kein Tipp nennt die gesuchte Zahl', () => {
    for (const a of alle) {
      const s = a.spiel as TeilerSpiel
      if (s.art !== 'tZahlen') continue
      s.felder.forEach((f, i) => {
        for (const x of f.fehler) { const ein = spielLoesung(s); if (s.felder.length > 1) continue; ein[i] = String(x.wert); expect(pruefeSpiel(s, ein).rueck, a.id).toBe(x.text) }
        for (const t of [s.tipp, ...f.fehler.map((x) => x.text), ...a.hinweise]) if (!zahlen(a.frage).includes(f.wert)) ohne(a.id, t, f.wert)
      })
    }
  })
  it('Fragen mit vier Antworten: alle verschieden, eine richtig', () => {
    const l = teilerAuswahl()
    expect(l.length).toBeGreaterThan(200)
    for (const a of l) { expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4); expect(a.spiel).toBeUndefined() }
  })
})

describe('Teilbarkeit und Primzahlen, Level 1: Lösungen nachrechnen', () => {
  it('Vielfache fangen', () => {
    for (const { a, g } of von('teiler1-fangen')) {
      const z = zahlen(a.frage), k = z[0]
      if (g === 3) { let w = z[1] + 1; while (w % k) w++; expect(spielLoesung(a.spiel!), a.frage).toEqual([String(w)]); continue }
      const s = art(a.spiel, 'tTippen'), gut = s.zahlen.filter((x) => Number.isInteger(x / k))
      expect(spielText(s, spielLoesung(s)), a.frage).toBe(gut.join(', ')); expect(gut.length).toBeGreaterThanOrEqual(2); expect(new Set(s.zahlen).size).toBe(s.zahlen.length)
      if (g === 1) expect(s.zahlen).toHaveLength(6)
      else expect([s.zahlen[0], s.zahlen[29], s.zahlen.length]).toEqual([z[1], z[2], 30])
      const ein = spielLoesung(s); ein[ein.indexOf('x')] = ''
      expect(pruefeSpiel(s, ein).rueck).toContain('noch mehr')
      const zuViel = spielLoesung(s), i = zuViel.indexOf(''); zuViel[i] = 'x'
      expect(pruefeSpiel(s, zuViel).rueck).toContain(`${s.zahlen[i]} kommt`)
    }
  })
  it('Blinklicht: Sekunde für Sekunde nachgezählt', () => {
    for (const { a, g } of von('teiler1-blinken')) {
      const [k, , n] = zahlen(a.frage), mal: number[] = []
      for (let t = 1; t <= 400; t++) if (t % k === 0) mal.push(t)
      const soll = g === 1 ? mal[n - 1] : g === 2 ? Math.max(...mal.filter((t) => t < n)) : mal.filter((t) => t <= n).length
      expect(spielLoesung(a.spiel!), a.frage).toEqual([String(soll)])
    }
  })
  it('Rechtecke legen', () => {
    for (const { a, g } of von('teiler1-rechtecke')) {
      const z = zahlen(a.frage)
      if (g === 1) expect(spielLoesung(a.spiel!), a.frage).toEqual([String(z[0] / z[1])])
      if (g === 2) { const l = spielLoesung(a.spiel!); expect(l.filter(Boolean), a.frage).toHaveLength(rechtecke(z[0])); expect(pruefeSpiel(a.spiel!, l.map((x, i) => (i ? x : ''))).richtig).toBe(false) }
      if (g === 3) {
        const l = Array.from({ length: z[1] - z[0] + 1 }, (_, i) => z[0] + i), m = Math.max(...l.map(rechtecke)), s = art(a.spiel, 'tZahlen')
        expect(l.filter((n) => rechtecke(n) === m), a.frage).toEqual([s.felder[0].wert])
        for (const n of l) if (n !== s.felder[0].wert) { const r = pruefeSpiel(s, [String(n)]).rueck; expect(r, a.frage).toContain(rechtecke(n) === 1 ? 'nur eine einzige' : `${rechtecke(n)} Rechtecke`) }
      }
    }
  })
  it('Teiler-Regenbogen', () => {
    for (const { a, g } of von('teiler1-regenbogen')) {
      if (g === 2) {
        const s = art(a.spiel, 'tPaare'), n = zahlen(a.frage)[0], l = spielLoesung(s)
        expect(spielText(s, l), a.frage).toBe(teiler(n).join(', '))
        expect(pruefeSpiel(s, l.flatMap((_, i) => (i % 2 ? [] : [l[i + 1], l[i]])).reverse()).richtig, a.id).toBe(true)
        expect(pruefeSpiel(s, [...l, l[1], l[0]]).rueck, a.id).toContain('zweimal'); expect(pruefeSpiel(s, l.slice(2)).richtig).toBe(false)
        expect(pruefeSpiel(s, [...l.slice(0, -2), '0', '5']).rueck).toContain('0 ist kein Teiler')
        continue
      }
      const s = art(a.spiel, 'tZahlen'), da = s.bogen!.filter((x) => x !== null), n = g === 1 ? zahlen(a.frage)[0] : s.felder[1].wert
      expect([...da, ...s.felder.map((f) => f.wert)].sort((x, y) => x - y), a.id).toEqual(teiler(n))
      if (g === 3) { const [x, y] = spielLoesung(s); expect(pruefeSpiel(s, [y, x]).rueck).toContain('Grösse nach'); expect(pruefeSpiel(s, [x, '1']).rueck).toContain('Eine Zahl stimmt') }
      /* Eindeutig: Keine andere Zahl bis 300 hat genau diese sichtbaren Teiler vorne */
      if (g === 3) expect(Array.from({ length: 300 }, (_, i) => i + 1).filter((m) => teiler(m).length === s.bogen!.length && teiler(m).slice(0, da.length).join() === da.join()), a.id).toEqual([n])
    }
  })
  it('Erklärungen: jede Karte ist lösbar, am Schluss kommt die Aufgabe und eine neue', () => {
    for (const a of alle) {
      const k = erklaerungFuer(a)!.karten, eigen = k.findIndex((x) => x.titel === 'Deine Aufgabe')
      expect(eigen, a.id).toBeGreaterThanOrEqual(2); expect(k[k.length - 1].neu, a.id).toBe(true)
      for (const x of k.slice(0, eigen)) {
        expect(eingabeStimmt(x, x.richtig), `${a.id} ${x.titel}`).toBe(true); expect(x.auftrag + x.tipp + x.loesung).not.toMatch(/undefined|NaN|Infinity/)
        if (x.wahl) { expect(x.wahl).toContain(x.richtig); expect(new Set(x.wahl).size).toBe(x.wahl.length) }
        else if (!zahlen(x.auftrag).includes(Number(x.richtig))) ohne(a.id, x.tipp.replace(/\d+er-Reihe/g, ''), Number(x.richtig))
      }
    }
  })
  it('Plättchen: kein Platz doppelt, volle Rechtecke haben keinen Rest', () => {
    for (let n = 12; n <= 48; n++) for (let r = 0; r <= 10; r++) {
      const p = plaettchenPlaetze(n, r)
      expect(p).toHaveLength(n); expect(new Set(p.map((x) => `${x.x}|${x.y}`)).size).toBe(n); expect(p.filter((x) => x.rest)).toHaveLength(r ? n % r : 0)
    }
  })
})
