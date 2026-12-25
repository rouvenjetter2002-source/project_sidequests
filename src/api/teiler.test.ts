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
/** Alle Zahlen eines Textes, auch mit Apostroph */
const zahlen = (t: string) => (t.replace(/(\d)'(?=\d{3})/g, '$1').match(/\d+/g) ?? []).map(Number)
/** Unabhängig vom Generator: Teiler durch Ausprobieren */
const teiler = (n: number) => { const l: number[] = []; for (let i = 1; i <= n; i++) if (Number.isInteger(n / i)) l.push(i); return l }
const rechtecke = (n: number) => { let r = 0; for (let i = 1; i <= n; i++) for (let j = i; j <= n; j++) if (i * j === n) r++; return r }
const ohne = (id: string, t: string, w: number) => expect(zahlen(t), `${id} ${t}`).not.toContain(w)
/** Alle Rechnungen «a ⋅ b = c», «a + b = c» und «a = b ⋅ c + d» in einem Text */
function falsch(text: string): string | null {
  const t = text.replace(/(\d)'(?=\d{3})/g, '$1')
  for (const m of t.matchAll(/(?<![⋅+−÷] |\d)(\d+) ([⋅+−÷]) (\d+) = (\d+)/g)) if ((m[2] === '⋅' ? +m[1] * +m[3] : m[2] === '÷' ? +m[1] / +m[3] : m[2] === '−' ? +m[1] - +m[3] : +m[1] + +m[3]) !== +m[4]) return m[0]
  for (const m of t.matchAll(/(\d+) = (\d+) ⋅ (\d+) \+ (\d+)/g)) if (+m[1] !== +m[2] * +m[3] + +m[4]) return m[0]
  return null
}

describe('Teilbarkeit und Primzahlen: Aufbau', () => {
  it.each([1, 2, 3, 4, 5, 6, 7])('Level %i: 2 Lernziele mit je 2 Aufgabentypen, 400 bis 600 Aufgaben (Level 7: ab 350)', (stufe) => {
    const typen = TEILER_VORLAGEN.filter((v) => lernzielVon(v)?.stufe === stufe), da = alle.filter((a) => typen.includes(a.vorlage ?? ''))
    expect(typen).toHaveLength(4); expect(LERNZIELE_TEILER.filter((l) => l.stufe === stufe)).toHaveLength(2)
    expect(da.length).toBeGreaterThanOrEqual(stufe === 7 ? 350 : 400); expect(da.length).toBeLessThanOrEqual(600)
    for (const v of typen) {
      expect(TEILER_NAMEN[v], v).toBeTruthy(); expect(typen.every((x) => x.startsWith(`teiler${stufe}-`))).toBe(true)
      for (const s of [1, 2, 3]) expect(new Set(von(v).filter((x) => x.g === s).map((x) => wirktGleich(x.a))).size, `${v} ${s}`).toBeGreaterThanOrEqual(12)
    }
  })
  it('jede Lösung wird als richtig erkannt, der Start nie', () => {
    for (const a of alle.filter((x) => x.spiel)) {
      const s = a.spiel!, l = spielLoesung(s)
      expect(spielBereit(s, l), a.id).toBe(true); expect(pruefeSpiel(s, l).richtig, a.id).toBe(true)
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false); expect(pruefeSpiel(s, spielStart(s)).richtig, a.id).toBe(false)
      expect(spielText(s, l), a.id).not.toMatch(/undefined|NaN/)
    }
  })
  it('jede Runde hat 10 verschiedene Aufgaben zu beiden Lernzielen, auch pro Aufgabentyp', async () => {
    for (let i = 0; i < 12; i++) { const r = await api.startRunde('1', 'mathe', 'm14', undefined, (i % 4 + 1) as 1 | 2 | 3 | 4); expect(new Set(r!.aufgaben.map(genauGleich)).size).toBe(10); expect(new Set(r!.aufgaben.map((a) => lernzielVon(a.vorlage)?.id)).size).toBe(2) }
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
      const s = a.spiel as TeilerSpiel | undefined
      if (s?.art !== 'tZahlen') continue
      s.felder.forEach((f, i) => {
        for (const x of f.fehler) { const ein = spielLoesung(s); if (s.felder.length > 1) continue; ein[i] = String(x.wert); expect(pruefeSpiel(s, ein).rueck, a.id).toBe(x.text) }
        for (const t of [s.tipp, ...f.fehler.map((x) => x.text), ...a.hinweise]) if (!zahlen(a.frage).includes(f.wert) && !(f.wert < 10 && a.frage.includes(String(f.wert)))) ohne(a.id, t, f.wert)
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

describe('Teilbarkeit und Primzahlen, Level 2: Lösungen nachrechnen', () => {
  /** Teilbar durch Ausprobieren aller Vielfachen */
  const geht = (n: number, d: number) => { let v = 0; while (v < n) v += d; return v === n }
  /** Gewählte Karten und eigene Tipps prüfen */
  const wahl = (a: (typeof alle)[number], stimmt: (n: number) => boolean, wert: (t: string) => number = (t) => zahlen(t)[0]) => {
    const s = art(a.spiel, 'tWaehlen'), l = spielLoesung(s)
    expect(s.karten.filter((k) => k.gut).map((k) => k.text), a.frage).toEqual(s.karten.filter((k) => stimmt(wert(k.text))).map((k) => k.text))
    expect(new Set(s.karten.map((k) => k.text)).size, a.id).toBe(s.karten.length); expect(l.includes('x'), a.id).toBe(true)
    s.karten.forEach((k, i) => { if (k.gut) return; expect(k.tipp, a.id).toMatch(/[.?]$/); const ein = l.map((x, j) => (j === i ? 'x' : x)); expect(pruefeSpiel(s, ein).rueck).toBe(k.tipp) })
  }
  it('Sortiermaschine', () => {
    for (const { a, g } of von('teiler2-sortieren')) {
      if (g === 1) {
        const s = art(a.spiel, 'tKisten'), l = spielLoesung(s)
        s.zahlen.forEach((n, i) => expect(l[i], a.id).toBe(geht(n, 2) && geht(n, 5) ? '2' : geht(n, 2) ? '0' : geht(n, 5) ? '1' : '?'))
        expect(l.slice().sort().join('')).toBe('001122')
        s.zahlen.forEach((_, i) => ['0', '1', '2'].filter((k) => k !== l[i]).forEach((k) => { const r = pruefeSpiel(s, l.map((x, j) => (j === i ? k : x))); expect(r.richtig).toBe(false); expect(r.rueck).toContain(`${s.zahlen[i]} endet auf`) }))
      }
      if (g === 2) { const n = zahlen(a.frage)[0]; wahl(a, (d) => geht(n, d)) }
      if (g === 3) { const [n = 0, d = 1] = zahlen(a.frage); let r = n; while (r >= d) r -= d; expect(spielLoesung(a.spiel!), a.frage).toEqual([String(r)]) }
    }
  })
  it('Verschmierte Ziffer: alle zehn Ziffern ausprobiert, alle Karten durchgelegt', () => {
    for (const { a, g } of von('teiler2-fleck')) {
      const z = zahlen(a.frage)
      if (g !== 3) {
        const vorne = Number(a.frage.split('□')[0].replace("'", '')), t = a.frage
        const stimmt = (x: number) => {
          const n = vorne * 10 + x
          if (t.includes('weder')) return !geht(n, 2) && !geht(n, 5)
          const d = Number(/durch (\d+) teilbar/.exec(t)![1])
          return geht(n, d) && !(t.includes('nicht durch 10') && geht(n, 10)) && !(t.includes('ungerade') && geht(n, 2)) && !(t.includes('grösser als') && n <= zahlen(t.split('grösser als')[1])[0])
        }
        wahl(a, stimmt)
      } else {
        const s = art(a.spiel, 'tZiffern'), d = z[z.length - 1], l: number[] = []
        for (let n = 100; n < 1000; n++) { const c = String(n).split('').map(Number); if (new Set(c).size === 3 && c.every((x) => s.karten.includes(x)) && geht(n, d)) l.push(n) }
        const w = a.frage.includes('grösste') ? Math.max(...l) : Math.min(...l)
        expect(spielLoesung(s).join(''), a.frage).toBe(String(w)); expect(z.slice(0, 4)).toEqual(s.karten)
        for (const n of l) if (n !== w) expect(pruefeSpiel(s, String(n).split('')).rueck, a.id).toContain('Es gibt aber eine')
        for (const n of l) if (n !== w) ohne(a.id, pruefeSpiel(s, String(n).split('')).rueck, w)
      }
    }
  })
  it('Abschneiden', () => {
    for (const { a, g } of von('teiler2-schneiden')) {
      if (g === 1) {
        const s = art(a.spiel, 'tSchere'), n = zahlen(a.frage)[0]
        expect(s.zahl).toBe(n); expect(spielLoesung(s), a.frage).toEqual(['2', geht(n, 4) ? 'ja' : 'nein'])
        for (const k of ['1', '3']) expect(pruefeSpiel(s, [k, 'ja']).richtig).toBe(false)
      } else wahl(a, a.frage.includes('nicht durch 50') ? (n) => geht(n, 25) && !geht(n, 50) : (n) => geht(n, zahlen(a.frage)[0]))
    }
    const l = von('teiler2-schneiden').filter((x) => x.g === 1).map((x) => spielLoesung(x.a.spiel!)[1])
    expect(l.filter((x) => x === 'ja').length).toBeGreaterThan(10); expect(l.filter((x) => x === 'nein').length).toBeGreaterThan(10)
  })
  it('Schaltjahr: mit dem Kalender des Computers verglichen, Jahre ohne Apostroph', () => {
    const schalt = (y: number) => new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1
    for (const { a, g } of von('teiler2-schaltjahr')) {
      expect(a.frage + a.antworten[0].text + a.antworten[0].feedback + a.hinweise.join(), a.id).not.toMatch(/\d'\d/)
      if (g !== 2) { wahl(a, schalt); continue }
      const y = zahlen(a.frage).pop()!, dir = a.frage.includes('nach') ? 1 : -1
      let w = y + dir; while (!schalt(w)) w += dir
      expect(spielLoesung(a.spiel!), a.frage).toEqual([String(w)]); expect(w > 2000 && w < 2100).toBe(true)
    }
  })
})

describe('Teilbarkeit und Primzahlen, Level 3: Lösungen nachrechnen', () => {
  const geht = (n: number, d: number) => { let v = 0; while (v < n) v += d; return v === n }
  const wahl = (a: (typeof alle)[number], stimmt: (n: number) => boolean) => {
    const s = art(a.spiel, 'tWaehlen'), l = spielLoesung(s)
    expect(s.karten.filter((k) => k.gut).map((k) => k.text), a.frage).toEqual(s.karten.filter((k) => stimmt(Number(k.text))).map((k) => k.text))
    expect(new Set(s.karten.map((k) => k.text)).size, a.id).toBe(s.karten.length); expect(l.includes('x') && l.includes(''), a.id).toBe(true)
    s.karten.forEach((k, i) => { if (k.gut) return; expect(k.tipp, a.id).toMatch(/[.?]$/); expect(pruefeSpiel(s, l.map((x, j) => (j === i ? 'x' : x))).rueck).toBe(k.tipp) })
  }
  /** Behauptungen in Tipps: «n hat die Quersumme q», «n ist durch a teilbar, aber nicht durch b», «n ist gerade» */
  const tippStimmt = (t: string) => {
    const x = t.replace(/(\d)'(?=\d{3})/g, '$1')
    for (const m of x.matchAll(/(\d+) hat die Quersumme (\d+)/g)) expect(m[1].split('').reduce((q, z) => q + +z, 0), t).toBe(+m[2])
    for (const m of x.matchAll(/^(\d+) ist durch (\d+) teilbar, aber nicht durch (\d+)/g)) expect(geht(+m[1], +m[2]) && !geht(+m[1], +m[3]), t).toBe(true)
    for (const m of x.matchAll(/^(\d+) ist (un)?gerade/g)) expect(geht(+m[1], 2), t).toBe(!m[2])
  }
  it('Plättchen in der Stellentafel', () => {
    for (const { a, g } of von('teiler3-tafel')) {
      const z = zahlen(a.frage), summe = (n: number) => { let q = 0; for (let r = n; r > 0; r = Math.floor(r / 10)) q += r % 10; return q }
      if (g === 1) {
        const s = art(a.spiel, 'tTafel'), l = spielLoesung(s)
        expect([s.zahl, s.teiler]).toEqual([z[0], z[2]]); expect(l, a.frage).toEqual([...String(z[0]).split(''), String(summe(z[0])), geht(z[0], z[2]) ? 'ja' : 'nein'])
        expect(pruefeSpiel(s, ['', ...l.slice(1)]).rueck).toContain('Bei den Hundertern liegen keine Plättchen'); expect(pruefeSpiel(s, [...l.slice(0, 4), l[4] === 'ja' ? 'nein' : 'ja']).richtig).toBe(false)
      }
      if (g === 2) {
        /* Durch Ausprobieren: Plättchen in beliebige Spalten dazulegen */
        let da = new Set([z[0]]), k = 0
        while (![...da].some((n) => geht(n, z[1]))) { k++; da = new Set([...da].flatMap((n) => [n + 1, n + 10, n + 100].filter((m) => summe(m) === summe(n) + 1))) }
        expect(spielLoesung(a.spiel!), a.frage).toEqual([String(k)])
      }
      if (g === 3) {
        const wert = (t: string) => ({ Tausendern: 1000, Hundertern: 100, Zehnern: 10, Einern: 1 })[t]!, [, v, n] = /von den (\S+) zu den (\S+)\./.exec(a.frage)!, neu = z[0] - z[1] * wert(v) + z[1] * wert(n)
        expect(spielLoesung(a.spiel!), a.frage).toEqual([String(neu), String(z[0] - neu)]); expect(neu).toBeLessThan(z[0]); expect(summe(neu)).toBe(summe(z[0]))
      }
    }
  })
  it('Geheime Ziffer: alle Ziffern ausprobiert', () => {
    for (const { a, g } of von('teiler3-geheim')) {
      const muster = a.frage.split(' ')[0].replace("'", ''), [d, e = 1] = [...a.frage.matchAll(/durch (\d+)/g)].map((m) => +m[1]), passt: number[] = []
      for (let n = 100; n < 10000; n++) if (new RegExp(`^${muster.replace(/□/g, '\\d')}$`).test(String(n)) && geht(n, d) && geht(n, e)) passt.push(n)
      const stelle = (n: number) => String(n)[muster.indexOf('□')]
      if (g === 1) { const s = art(a.spiel, 'tZahlen'); expect(passt.map(stelle), a.frage).toEqual(spielLoesung(s)); s.felder[0].fehler.forEach((f) => tippStimmt(f.text)) }
      if (g === 2) { wahl(a, (x) => passt.map(stelle).includes(String(x))); art(a.spiel, 'tWaehlen').karten.forEach((k) => tippStimmt(k.tipp)) }
      if (g === 3) {
        const s = art(a.spiel, 'tFinde'), l = spielLoesung(s)
        expect(passt.map(String), a.frage).toEqual(l); expect(l).toHaveLength(2); expect(pruefeSpiel(s, [l[1], l[0]]).richtig).toBe(true); expect(pruefeSpiel(s, [l[0], l[0]]).rueck).toContain('zweimal')
        for (let n = 1000; n < 10000; n += 7) if (!passt.includes(n)) { const r = pruefeSpiel(s, [l[0], String(n)]); expect(r.richtig).toBe(false); tippStimmt(r.rueck) }
      }
    }
  })
  it('Doppeltor', () => {
    for (const { a, g } of von('teiler3-tore')) {
      const z = zahlen(a.frage)
      if (g === 1) {
        expect(a.antworten.filter((x) => geht(z[0], Number(x.text))).map((x) => x.text), a.frage).toEqual([a.antworten[a.richtig].text]); expect(a.antworten).toHaveLength(4)
        expect(Number(a.antworten[a.richtig].text)).toBe(z[1] * z[2]); expect(geht(z[0], z[1]) && geht(z[0], z[2])).toBe(true)
        a.antworten.forEach((x, i) => { if (i !== a.richtig) { tippStimmt(x.feedback!); ohne(a.id, x.feedback!, z[1] * z[2]) } })
      }
      if (g === 2) wahl(a, (n) => geht(n, z[0]))
      if (g === 3) {
        const [x, y] = z.slice(-2), l: number[] = []
        for (let n = a.frage.includes('grösser als') ? z[0] + 1 : 100; n < 1000; n++) if (geht(n, x) && geht(n, y)) l.push(n)
        expect(spielLoesung(a.spiel!), a.frage).toEqual([String(a.frage.includes('grösste ') ? Math.max(...l) : Math.min(...l))]); art(a.spiel, 'tZahlen').felder[0].fehler.forEach((f) => tippStimmt(f.text))
      }
    }
  })
  it('Sporttag', () => {
    const gruppe: Record<string, number> = { Dreier: 3, Vierer: 4, Fünfer: 5, Sechser: 6, Achter: 8, Neuner: 9 }
    for (const { a, g } of von('teiler3-sporttag')) {
      const z = zahlen(a.frage), d = [...a.frage.matchAll(/(\S+er)gruppen/g)].map((m) => gruppe[m[1]])
      if (g === 1) wahl(a, (n) => geht(n, d[0]))
      if (g === 2) wahl(a, (x) => geht(z[0], x))
      if (g !== 3) art(a.spiel, 'tWaehlen').karten.forEach((k) => tippStimmt(k.tipp))
      else { const l: number[] = []; for (let n = z[0] + 1; n < z[1]; n++) if (d.every((x) => geht(n, x))) l.push(n); expect(spielLoesung(a.spiel!).map(Number), a.frage).toEqual(l) }
    }
  })
})

describe('Teilbarkeit und Primzahlen, Level 4: Lösungen nachrechnen', () => {
  const prim = (n: number) => teiler(n).length === 2
  /** Behauptungen in den Tipps */
  const tippStimmt = (t: string) => {
    for (const m of t.matchAll(/(\d+) ist (k?)eine Primzahl/g)) expect(prim(+m[1]), t).toBe(!m[2])
    for (const m of t.matchAll(/(\d+) ist (un)?gerade/g)) expect(+m[1] % 2 === 0, t).toBe(!m[2])
    for (const m of t.matchAll(/(\d+) ist (?:aber )?durch (\d+) teilbar/g)) expect(teiler(+m[1]), t).toContain(+m[2])
    for (const m of t.matchAll(/(\d+) ⋅ (\d+) = (\d+)/g)) if (!/⋅ \d+ ⋅/.test(t)) expect(+m[1] * +m[2], t).toBe(+m[3])
  }
  it('Zahlensieb', () => {
    for (const { a, g } of von('teiler4-sieb')) {
      const z = zahlen(a.frage)
      if (g === 1) {
        const s = art(a.spiel, 'tWaehlen'), l = Array.from({ length: z[1] - z[0] + 1 }, (_, i) => z[0] + i)
        expect(s.karten.map((k) => k.text), a.frage).toEqual(l.map(String)); expect(s.karten.filter((k) => k.gut).map((k) => +k.text), a.frage).toEqual(l.filter(prim)); s.karten.forEach((k) => tippStimmt(k.tipp))
      }
      if (g === 2) {
        const l = Array.from({ length: z[1] - z[0] + 1 }, (_, i) => z[0] + i).filter((n) => [2, 3, 5].every((d) => n % d))
        expect(a.antworten.map((x) => +x.text), a.frage).toEqual(l); expect(l.filter((n) => !prim(n))).toEqual([+a.antworten[a.richtig].text]); expect(+a.antworten[a.richtig].text % 7).toBe(0)
        a.antworten.forEach((x) => tippStimmt(x.feedback!)); expect(l.length).toBeGreaterThanOrEqual(4)
      }
      if (g === 3) {
        /* Ohne Teiler unter den angetippten Primzahlen ist jede Zahl dieser Grösse eine Primzahl, und die letzte wird wirklich gebraucht */
        const s = art(a.spiel, 'tWaehlen'), n = z[0], gut = s.karten.filter((k) => k.gut).map((k) => +k.text), letzte = gut[gut.length - 1]
        expect(s.dann!.ja, a.frage).toBe(prim(n)); expect(letzte ** 2, a.frage).toBeLessThanOrEqual(n)
        for (let m = 2; m <= n; m++) if (!prim(m) && !gut.some((p) => m % p === 0)) throw new Error(`${a.id} ${m}`)
        const l = spielLoesung(s); s.karten.forEach((k, i) => { if (!k.gut) tippStimmt(k.tipp); else expect(pruefeSpiel(s, l.map((x, j) => (j === i ? '' : x))).rueck).toBe(k.fehlt) })
        const r = pruefeSpiel(s, [...l.slice(0, -1), s.dann!.ja ? 'nein' : 'ja']); expect(r.richtig).toBe(false); expect(r.rueck).toBe(s.dann!.tipp); expect(r.marken).toHaveLength(l.length)
      }
    }
  })
  it('Wer passt nicht dazu?', () => {
    for (const { a, g } of von('teiler4-passt')) {
      if (g === 1) { expect(a.antworten.filter((x) => prim(+x.text)), a.id).toEqual([a.antworten[a.richtig]]); expect(a.antworten).toHaveLength(4); a.antworten.forEach((x) => tippStimmt(x.feedback!)) }
      if (g === 2) {
        const s = art(a.spiel, 'tBegruende')
        s.zahlen.forEach((n, i) => { for (let t = 0; t <= n + 1; t++) { const r = pruefeSpiel(s, [String(i), String(t)]); expect(r.richtig, `${a.id} ${n} ${t}`).toBe(!prim(n) && t > 1 && t < n && teiler(n).includes(t)); if (!r.richtig) tippStimmt(r.rueck) } })
        expect(s.zahlen.filter((n) => !prim(n))).toHaveLength(1)
      }
      if (g === 3) {
        const [u, o] = zahlen(a.frage).slice(-2), s = a.spiel!, richtig: string[] = []
        for (let x = u; x <= o; x++) for (let y = u; y <= o; y++) { const r = pruefeSpiel(s, [String(x), String(y)]); if (r.richtig) richtig.push(`${x},${y}`); else { expect(r.rueck).toMatch(/[.]$/); tippStimmt(r.rueck) } if (r.richtig) expect([prim(x), prim(y), Math.abs(x - y), x > u, y < o]).toEqual([true, true, 2, true, true]) }
        expect(richtig, a.frage).toHaveLength(2); const b = zahlen(a.frage).slice(1, 3); expect(spielLoesung(s).map(Number)).not.toEqual(b)
      }
    }
  })
  it('Zahlenbaum: jeder Weg zählt, halbe Bäume nicht', () => {
    const mal = (l: number[]) => l.reduce((x, y) => x * y, 1)
    for (const { a, g } of von('teiler4-baum')) {
      if (g === 1) {
        const s = art(a.spiel, 'tBaum'), i = s.vor.indexOf('?'), m = zahlen(a.frage).pop()!, l = spielLoesung(s), dreh = [...l]; [dreh[i], dreh[i + 1]] = [l[i + 1], l[i]]
        expect(+l[i] * +l[i + 1], a.frage).toBe(m); expect(prim(+l[i]) && prim(+l[i + 1])).toBe(true); expect(pruefeSpiel(s, dreh).richtig).toBe(true)
        const eins = [...l]; eins[i] = '1'; eins[i + 1] = String(m); expect(pruefeSpiel(s, eins).rueck).toContain('1 ist keine Primzahl')
      }
      if (g === 2) {
        const s = art(a.spiel, 'tBaum'), n = zahlen(a.frage)[0], kette = s.vor.map(() => ''); let i = 0, m = n
        /* Kette: immer der kleinste Teiler links */
        kette[0] = String(n); while (!prim(m)) { const p = teiler(m)[1]; kette[2 * i + 1] = String(p); m /= p; kette[2 * i + 2] = String(m); i = 2 * i + 2 }
        expect(pruefeSpiel(s, kette).richtig, a.frage).toBe(true)
        const gross = teiler(n).filter((t) => t > 1 && t < n && !prim(t))[0], halb = s.vor.map((_, k) => (k === 0 ? String(n) : k === 1 ? String(gross) : k === 2 ? String(n / gross) : ''))
        const r = pruefeSpiel(s, halb); expect(r.richtig).toBe(false); expect(r.rueck).toContain(`${gross} ist noch keine Primzahl`)
        expect(pruefeSpiel(s, s.vor.map((_, k) => (k === 0 ? String(n) : k < 3 ? '7' : ''))).rueck).toBe(n === 49 ? '' : `7 ⋅ 7 = 49. Du brauchst aber ${n}.`)
      }
      if (g === 3) { const l = zahlen(a.frage), s = art(a.spiel, 'tZahlen'); expect(spielLoesung(s), a.frage).toEqual([String(mal(l))]); expect(l.every(prim)).toBe(true); expect(s.baum!.filter((x) => x && x !== '?').map(Number)).toHaveLength(l.length) }
    }
  })
  it('Primbausteine', () => {
    const mal = (l: number[]) => l.reduce((x, y) => x * y, 1)
    for (const { a, g } of von('teiler4-steine')) {
      const z = zahlen(a.frage)
      if (g === 1) { const s = art(a.spiel, 'tZahlen'); expect(spielLoesung(s), a.frage).toEqual([String(mal(z))]); expect(s.steine).toEqual(z) }
      if (g === 2) {
        const s = art(a.spiel, 'tBauen'), l = spielLoesung(s).map(Number); expect(mal(s.karten.map((k, i) => k ** l[i])), a.frage).toBe(z[0]); expect(l.reduce((x, y) => x + y, 0)).toBeLessThanOrEqual(6)
        s.karten.forEach((k, i) => { const r = pruefeSpiel(s, s.karten.map((_, j) => (j === i ? '1' : ''))); expect(r.richtig).toBe(false); expect(r.rueck, a.id).toContain(z[0] % k ? `durch ${k} teilbar` : 'Es fehlt noch') })
      }
      if (g === 3) {
        const s = art(a.spiel, 'tZahlen'), l = spielLoesung(s); expect(mal([...s.steine!, ...l.map(Number)]), a.frage).toBe(z[0]); expect(l.every((x) => prim(+x))).toBe(true); expect(z.slice(1)).toEqual(s.steine)
        if (l.length === 2) { expect(pruefeSpiel(s, [l[1], l[0]]).richtig).toBe(true); if (l[0] !== l[1]) expect(pruefeSpiel(s, [l[1], '1']).marken).toEqual(['richtig', 'fast']) }
      }
    }
  })
})

describe('Teilbarkeit und Primzahlen, Level 5: Lösungen nachrechnen', () => {
  const alleTeilen = (l: number[], d: number) => l.every((n) => Number.isInteger(n / d))
  /** ggT und kgV durch Ausprobieren */
  const groesster = (l: number[]) => { let d = Math.min(...l); while (!alleTeilen(l, d)) d--; return d }
  const treffpunkt = (l: number[]) => { let t = 1; while (!l.every((k) => t % k === 0)) t++; return t }
  /** Behauptungen «a ÷ b geht (nicht) auf» in den Tipps */
  const tippStimmt = (t: string) => {
    for (const m of t.matchAll(/(\d+) ÷ (\d+) (geht auf|nicht|geht nicht auf)/g)) expect(+m[1] % +m[2] === 0, t).toBe(m[3] === 'geht auf')
    for (const m of t.matchAll(/(\d+) Säckli gehen auf/g)) expect(+m[1]).toBeGreaterThan(1)
  }
  it('Chlaussäckli', () => {
    for (const { a, g } of von('teiler5-saeckli')) {
      const z = zahlen(a.frage), s = art(a.spiel, 'tZahlen')
      if (g === 1) { expect(spielLoesung(s), a.frage).toEqual([z[0] / z[2], z[1] / z[2]].map(String)); expect(s.saeckli!.mengen).toEqual(z.slice(0, 2)); const l = spielLoesung(s); expect(pruefeSpiel(s, [l[0], String(+l[1] + 1)]).rueck).toContain('stimmen. Verteile auch') }
      else {
        expect(z).toHaveLength(g!); expect(spielLoesung(s), a.frage).toEqual([String(groesster(z))]); expect(z).not.toContain(groesster(z))
        for (let d = 1; d <= Math.min(...z); d++) if (d !== groesster(z)) { const r = pruefeSpiel(s, [String(d)]).rueck; tippStimmt(r); expect(/grössere Zahl/.test(r), `${a.id} ${d} ${r}`).toBe(alleTeilen(z, d)) }
      }
    }
  })
  it('Boden mit Platten: Platte für Platte ausprobiert', () => {
    for (const { a, g } of von('teiler5-boden')) {
      const [b, l] = zahlen(a.frage), d = groesster([b, l]), s = art(a.spiel, 'tZahlen')
      expect(b).toBeLessThan(l); expect(spielLoesung(s), a.frage).toEqual([String(g === 3 ? (b * l) / (d * d) : d)])
      if (g !== 3) for (let x = 1; x <= b; x++) if (x !== d) { const r = pruefeSpiel(s, [String(x)]).rueck; tippStimmt(r); expect(/Es gibt aber grössere/.test(r), `${a.id} ${x} ${r}`).toBe(alleTeilen([b, l], x)) }
      if (g === 3) for (const f of s.felder[0].fehler) { const m = f.text.match(/mit (\d+) cm/); if (m) expect(f.wert, a.id).toBe((b * l) / (+m[1]) ** 2) }
    }
  })
  it('Zwei Busse: Minute für Minute, auch über die volle Stunde', () => {
    for (const { a, g } of von('teiler5-busse')) {
      const z = zahlen(a.frage), takte = z.slice(0, g === 3 ? 3 : 2), n = treffpunkt(takte), s = art(a.spiel, 'tTreffen')
      expect(s.takte).toEqual(takte)
      if (g === 1) {
        expect(spielLoesung(s), a.frage).toEqual([String(n)])
        for (let t = 1; t < 2 * n; t++) if (t !== n) { const r = pruefeSpiel(s, [String(t)]), da = takte.map((k) => t % k === 0); expect(r.richtig).toBe(false); expect(r.rueck).toContain(da[0] && da[1] ? 'früher' : da[0] ? 'nur Bus A' : da[1] ? 'nur Bus B' : 'keiner') }
        expect(pruefeSpiel(s, [String(2 * n)]).rueck).toContain('früher'); expect(pruefeSpiel(s, ['0']).rueck).toContain('Anfang')
        continue
      }
      const std = z[takte.length], zeit = new Date(2026, 0, 5, std, n), uhr = (t: number) => { const d = new Date(2026, 0, 5, std, t); return [String(d.getHours()), String(d.getMinutes())] }
      expect(spielLoesung(s).map(Number), a.frage).toEqual([zeit.getHours(), zeit.getMinutes()]); expect(pruefeSpiel(s, uhr(n)).richtig).toBe(true)
      for (let t = 1; t < n; t++) { const r = pruefeSpiel(s, uhr(t)); expect(r.richtig).toBe(false); expect(r.rueck).not.toContain('früher'); expect(r.rueck).not.toContain(spielLoesung(s).join(':')) }
      expect(pruefeSpiel(s, uhr(2 * n)).rueck).toContain('früher'); expect(pruefeSpiel(s, uhr(0)).rueck).toContain('Startzeit'); expect(pruefeSpiel(s, uhr(-5)).rueck).toContain('vor')
      if (n >= 60) { const r = pruefeSpiel(s, [String(std), String(n)]); expect(r.richtig).toBe(false); expect(r.rueck).toContain('60 Minuten') }
    }
  })
  it('Zahnräder: Zahn für Zahn gedreht', () => {
    for (const { a, g } of von('teiler5-raeder')) {
      const [klein, gross] = zahlen(a.frage), n = treffpunkt([klein, gross]), l = spielLoesung(a.spiel!)
      expect(klein).toBeLessThan(gross); expect(gross % klein).not.toBe(0)
      expect(l, a.frage).toEqual((g === 1 ? [n] : g === 2 ? [n / klein] : [n / klein, n / gross]).map(String))
      if (g === 1) { expect(pruefeSpiel(a.spiel!, [String(klein)]).rueck).toContain('kleinen'); expect(pruefeSpiel(a.spiel!, [String(gross)]).rueck).toContain('grossen'); expect(n).toBeLessThanOrEqual(72) }
      if (g === 3) expect(pruefeSpiel(a.spiel!, [l[1], l[0]]).rueck).toContain('öfter')
    }
  })
})

describe('Teilbarkeit und Primzahlen, Level 6: Lösungen nachrechnen', () => {
  const alleTeilen = (l: number[], d: number) => l.every((n) => Number.isInteger(n / d))
  const groesster = (l: number[]) => { let d = Math.min(...l); while (!alleTeilen(l, d)) d--; return d }
  const treffpunkt = (l: number[]) => { let t = 1; while (!l.every((k) => t % k === 0)) t++; return t }
  const mal = (l: number[]) => l.reduce((a, b) => a * b, 1)
  const prim = (n: number) => teiler(n).length === 2
  /** Texte wie «12 = 2 ⋅ 2 ⋅ 3»: nur Primzahlen, Produkt stimmt */
  const zerlegungen = (t: string) => [...t.matchAll(/(\d+) = (\d+(?: ⋅ \d+)+)(?= und|\.|$)/g)].map((m) => { const l = m[2].split(' ⋅ ').map(Number); expect(mal(l), t).toBe(+m[1]); expect(l.every(prim), t).toBe(true); return { n: +m[1], l } })
  it('Zwei Kreise', () => {
    for (const { a, g } of von('teiler6-kreise')) {
      if (g === 1) {
        const [x, y] = zerlegungen(a.frage), s = art(a.spiel, 'tKreise'), p = [...new Set([...x.l, ...y.l])].sort((u, v) => u - v), l = spielLoesung(s)
        expect([s.a, s.b]).toEqual([x.n, y.n]); expect(mal(p.map((q, i) => q ** Number(l[i] || 0))), a.frage).toBe(groesster([x.n, y.n]))
        p.forEach((q, i) => {
          const mehr = l.map((v, j) => (i === j ? String(Number(v || 0) + 1) : v)), r = pruefeSpiel(s, mehr)
          expect(r.richtig).toBe(false); const m = r.rueck.match(/(\d+) (?:steckt|kommt) in (\d+) /)!; expect([+m[1], +m[2] % q ** (Number(l[i] || 0) + 1) > 0], a.id).toEqual([q, true])
          if (l[i]) expect(pruefeSpiel(s, l.map((v, j) => (i === j ? String(Number(v) - 1 || '') : v))).rueck).toContain('Es gibt noch einen gemeinsamen')
        })
      } else if (g === 2) {
        const [x, y] = zahlen(a.frage); expect(spielLoesung(a.spiel!), a.frage).toEqual([groesster([x, y]), treffpunkt([x, y])].map(String)); zerlegungen(a.antworten[0].feedback!.split(' Die Mitte')[0])
        expect(pruefeSpiel(a.spiel!, [String(treffpunkt([x, y])), String(groesster([x, y]))]).rueck).toContain('nie grösser')
        for (let d = 1; d <= y; d++) if (d !== groesster([x, y])) { const r = pruefeSpiel(a.spiel!, [String(d), '1']).rueck; expect(r.includes('grösseren gemeinsamen'), `${a.id} ${d} ${r}`).toBe(alleTeilen([x, y], d)) }
      } else {
        const [m, li, re] = a.frage.split(/Links|rechts/).map(zahlen), s = art(a.spiel, 'tZahlen')
        expect(spielLoesung(s), a.frage).toEqual([mal([...m, ...li]), mal([...m, ...re])].map(String)); expect(li.some((p) => re.includes(p))).toBe(false); expect(groesster([s.kreise!.a, s.kreise!.b])).toBe(mal(m))
      }
    }
  })
  it('Teiler aus Bausteinen', () => {
    for (const { a, g } of von('teiler6-bausteine')) {
      const text = a.frage, [n, l] = g === 3 ? [mal(zahlen(text)), zahlen(text)] : (({ n, l }) => [n, l] as const)(zerlegungen(text)[0])
      expect(l.every(prim)).toBe(true)
      if (g === 1) { expect(a.antworten).toHaveLength(4); a.antworten.forEach((x, i) => { expect(n % +x.text === 0, `${text} ${x.text}`).toBe(i !== a.richtig); zerlegungen(x.feedback!.split('. ')[0]) }) }
      if (g === 2) {
        const s = art(a.spiel, 'tTeiler'), t = teiler(n); expect(spielLoesung(s).map(Number)).toEqual(t); expect(pruefeSpiel(s, [...spielLoesung(s)].reverse()).richtig).toBe(true)
        for (let x = 2; x < n; x++) if (n % x) { const r = pruefeSpiel(s, t.map((_, i) => (i ? '' : String(x)))); expect(r.richtig).toBe(false); expect(r.rueck).toMatch(/hat \d+ nicht|kommt in \d+ nicht vor/); zerlegungen(r.rueck.split('. ')[0]) }
        expect(pruefeSpiel(s, t.map((x) => (x > 1 && x < n ? String(x) : ''))).rueck).toContain('fehlen noch zwei'); expect(pruefeSpiel(s, t.map((x) => (prim(x) ? String(x) : ''))).rueck).toContain('Das sind Primfaktoren'); expect(pruefeSpiel(s, t.map(() => '1')).rueck).toContain('zweimal')
      }
      if (g === 3) for (const k of art(a.spiel, 'tWaehlen').karten) { expect(n % +k.text === 0, `${text} ${k.text}`).toBe(k.gut); expect(prim(+k.text)).toBe(false) }
    }
  })
  it('Was wiederholt sich? Schritt für Schritt gezählt', () => {
    const tage = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag']
    for (const { a, g } of von('teiler6-runden')) {
      const n = zahlen(a.frage)[0], reihe = g === 3 ? a.frage.match(/Reihenfolge: ([^.]+)\./)![1].split(', ') : tage
      let i = g === 3 ? 0 : tage.indexOf(a.frage.match(/Heute ist (\w+)/)![1])
      for (let k = g === 3 ? 1 : 0; k < n; k++) i = (i + 1) % reihe.length
      expect(a.antworten[a.richtig].text, a.frage).toBe(reihe[i])
      if (g === 1) for (let d = 0; d < 7; d++) if (d !== i) { const r = pruefeSpiel(a.spiel!, [String(d)]); expect(r.richtig).toBe(false); expect(r.rueck).not.toContain(tage[i]) }
      if (g !== 1) { expect(a.antworten.length).toBeGreaterThanOrEqual(4); expect(new Set(a.antworten.map((x) => x.text)).size).toBe(a.antworten.length) }
      if (g === 3) { const m = zahlen(a.hinweise[2])[0]; expect(a.hinweise[2]).toContain(reihe[(m - 1) % reihe.length]); expect(m).toBeLessThan(n) }
    }
  })
  it('Es bleibt etwas übrig', () => {
    for (const { a, g } of von('teiler6-rest')) {
      const z = zahlen(a.frage)
      if (g === 1) { let n = z[0]; while (n >= z[1]) n -= z[1]; expect(n).toBeGreaterThan(0); expect(spielLoesung(a.spiel!), a.frage).toEqual([String(n)]); continue }
      const s = art(a.spiel, 'tRest'), [lo, hi, rest, l] = g === 2 ? [z[0], z[1], z[3], [z[2], z[4]]] as const : [z[z.length - 1], 1000, z[z.length - 1], z.slice(0, -2)] as const
      const passt = (x: number) => l.every((t) => x % t === rest), alle = Array.from({ length: hi - lo - 1 }, (_, i) => lo + 1 + i).filter(passt)
      if (g === 2) expect(alle).toHaveLength(1)
      expect(spielLoesung(s), a.frage).toEqual([String(alle[0])]); expect(s.teiler).toEqual([...l])
      for (let x = 0; x < 260; x++) if (x !== alle[0]) {
        const r = pruefeSpiel(s, [String(x)]); expect(r.richtig, `${a.id} ${x}`).toBe(false)
        for (const m of r.rueck.matchAll(/(\d+) ÷ (\d+) bleibt der Rest (\d+)/g)) expect(+m[1] % +m[2]).toBe(+m[3])
        for (const m of r.rueck.matchAll(/(\d+) ÷ (\d+) geht auf/g)) expect(+m[1] % +m[2]).toBe(0)
        if (g === 3 && x > alle[0] && passt(x)) expect(r.rueck).toContain('kleinere')
        const p = r.rueck.match(/Durch (\d+) passt/); if (p) expect(x % +p[1]).toBe(rest)
      }
    }
  })
})

describe('Teilbarkeit und Primzahlen, Level 7: Lösungen nachrechnen', () => {
  const prim = (n: number) => teiler(n).length === 2
  /** Kind für Kind drehen, Schrank 1 steht an Stelle 1 */
  const drehen = (n: number, k: number) => { const zu = Array<boolean>(n + 1).fill(true); for (let kind = 1; kind <= k; kind++) for (let t = kind; t <= n; t += kind) zu[t] = !zu[t]; return zu.map((x) => !x) }
  const umgekehrt = (n: number) => Number([...String(n)].reverse().join(''))

  it('Die verrückten Schränke', () => {
    for (const { a, g } of von('teiler7-schraenke')) {
      const z = zahlen(a.frage)
      if (g === 1) {
        const s = art(a.spiel, 'tSchraenke'), offen = drehen(z[0], z[z.length - 1]).slice(1)
        expect(spielLoesung(s).map(Boolean), a.frage).toEqual(offen)
        offen.forEach((o, i) => { const r = pruefeSpiel(s, offen.map((x, j) => ((j === i ? !x : x) ? 'x' : ''))); expect(r.richtig, `${a.id} ${i + 1} ${o}`).toBe(false); expect(r.rueck).not.toMatch(/undefined/) })
      }
      if (g === 2) {
        const s = art(a.spiel, 'tTuer'), n = teiler(s.n).length, wie = drehen(100, 100)[s.n] ? 'offen' : 'zu'; expect(a.frage).toContain(`Schrank ${s.n}?`)
        expect(spielLoesung(s)).toEqual([String(n), wie])
        for (let x = 0; x < 20; x++) if (x !== n) { const r = pruefeSpiel(s, [String(x), wie]); expect(r.richtig).toBe(false); ohne(a.id, r.rueck.replace(new RegExp(`(Kind|von|Schrank) ${s.n}|denn ${s.n}`, 'g'), '').replace('Kind 1 ', '').replace(/Kind \d+ dreht|durch \d+ teilbar/g, ''), n) }
        expect(pruefeSpiel(s, [String(n), wie === 'zu' ? 'offen' : 'zu']).richtig).toBe(false)
      }
      if (g === 3) expect(spielLoesung(a.spiel!), a.frage).toEqual([String(drehen(z[0], z[0]).filter(Boolean).length)])
    }
  })
  it('Summe aus zwei Primzahlen: jedes richtige Paar zählt', () => {
    const paare = (n: number) => { const l: [number, number][] = []; for (let i = 1; i <= n - i; i++) if (prim(i) && prim(n - i)) l.push([i, n - i]); return l }
    for (const { a, g } of von('teiler7-summe')) {
      if (g === 3) { expect(a.antworten).toHaveLength(4); a.antworten.forEach((x, i) => expect(paare(+x.text).length > 0, x.text).toBe(i !== a.richtig)); continue }
      const s = art(a.spiel, 'tSumme'), l = paare(zahlen(a.frage)[0]); expect(s.n).toBe(zahlen(a.frage)[0])
      if (g === 1) { for (const [x, y] of l) for (const e of [[x, y], [y, x]]) expect(pruefeSpiel(s, e.map(String)).richtig).toBe(true) }
      else {
        expect(l).toHaveLength(zahlen(a.frage)[1]); expect(pruefeSpiel(s, [...l].reverse().flatMap(([x, y]) => [String(y), String(x)])).richtig).toBe(true)
        const doppelt = pruefeSpiel(s, l.flatMap(() => l[0].map(String))); expect(doppelt.richtig).toBe(false); expect(doppelt.rueck).toContain('zweimal')
      }
      for (let x = 0; x <= s.n; x++) if (!prim(x) || !prim(s.n - x)) { const r = pruefeSpiel(s, l.flatMap(([p, q], i) => (i ? [String(p), String(q)] : [String(x), String(s.n - x)]))); expect(r.richtig, `${s.n} ${x}`).toBe(false); expect(r.rueck).toContain('keine Primzahl'); expect(falsch(r.rueck)).toBeNull() }
      expect(pruefeSpiel(s, l.flatMap(() => ['2', '2'])).richtig).toBe(false)
      const h = a.hinweise[2].match(/Mit (\d+) geht es nicht, denn (\d+) − \1 = (\d+)/)!; expect(prim(+h[3])).toBe(false); expect(+h[1] + +h[3]).toBe(s.n)
    }
  })
  it('Immer, manchmal, nie: jede Behauptung an vielen Zahlen geprüft', () => {
    const Q = (n: number) => [...String(n)].reduce((x, y) => x + +y, 0), Z = Array.from({ length: 200 }, (_, i) => i + 1), P = Z.filter(prim), G = Z.filter((n) => n % 2 === 0), U = Z.filter((n) => n % 2), je = <T, S>(l: T[], m: S[], f: (x: T, y: S) => boolean) => l.slice(0, 40).flatMap((x) => m.slice(0, 40).map((y) => f(x, y)))
    const pruefung: Record<string, () => boolean[]> = {
      'Eine Zahl, die auf 0 endet, ist durch 5 teilbar.': () => Z.filter((n) => n % 10 === 0).map((n) => n % 5 === 0),
      'Eine Zahl ist durch 1 teilbar.': () => Z.map((n) => n % 1 === 0),
      'Ein Vielfaches von 10 ist gerade.': () => Z.map((n) => (10 * n) % 2 === 0),
      'Ein Vielfaches von 6 ist durch 3 teilbar.': () => Z.map((n) => (6 * n) % 3 === 0),
      'Ein Vielfaches von 3 ist ungerade.': () => Z.map((n) => (3 * n) % 2 === 1),
      'Eine Primzahl ist ungerade.': () => P.map((n) => n % 2 === 1),
      'Eine gerade Zahl ist durch 4 teilbar.': () => G.map((n) => n % 4 === 0),
      'Eine Zahl, die auf 5 endet, ist durch 3 teilbar.': () => Z.filter((n) => n % 10 === 5).map((n) => n % 3 === 0),
      'Eine Zahl, die auf 3 endet, ist eine Primzahl.': () => Z.filter((n) => n % 10 === 3).map(prim),
      'Eine Quadratzahl ist eine Primzahl.': () => Z.slice(0, 30).map((n) => prim(n * n)),
      'Eine Zahl, die auf 5 endet, ist gerade.': () => Z.filter((n) => n % 10 === 5).map((n) => n % 2 === 0),
      'Eine Primzahl hat genau drei Teiler.': () => P.map((n) => teiler(n).length === 3),
      'Eine ungerade Zahl ist durch 4 teilbar.': () => U.map((n) => n % 4 === 0),
      'Das Produkt von vier aufeinanderfolgenden Zahlen ist durch 24 teilbar.': () => Z.slice(0, 90).map((n) => (n * (n + 1) * (n + 2) * (n + 3)) % 24 === 0),
      'Eine Quadratzahl hat eine ungerade Anzahl Teiler.': () => Z.slice(0, 40).map((n) => teiler(n * n).length % 2 === 1),
      'Die Summe von drei aufeinanderfolgenden Zahlen ist durch 3 teilbar.': () => Z.map((n) => (n + n + 1 + n + 2) % 3 === 0),
      'Das Produkt von zwei aufeinanderfolgenden Zahlen ist gerade.': () => Z.map((n) => (n * (n + 1)) % 2 === 0),
      'Eine Zahl, die durch 2 und durch 3 teilbar ist, ist auch durch 6 teilbar.': () => Z.filter((n) => n % 2 === 0 && n % 3 === 0).map((n) => n % 6 === 0),
      'Die Summe von zwei Primzahlen ist gerade.': () => je(P, P, (x, y) => (x + y) % 2 === 0),
      'Eine Zahl, die durch 2 und durch 4 teilbar ist, ist auch durch 8 teilbar.': () => Z.filter((n) => n % 2 === 0 && n % 4 === 0).map((n) => n % 8 === 0),
      'Die Summe von zwei ungeraden Zahlen ist durch 4 teilbar.': () => je(U, U, (x, y) => (x + y) % 4 === 0),
      'Eine Zahl mit genau vier Teilern ist gerade.': () => Z.filter((n) => teiler(n).length === 4).map((n) => n % 2 === 0),
      'Die Quersumme einer Primzahl ist auch eine Primzahl.': () => P.map((n) => prim(Q(n))),
      'Das Produkt von zwei Primzahlen ist eine Primzahl.': () => je(P.slice(0, 12), P.slice(0, 12), (x, y) => prim(x * y)),
      'Die Summe von einer geraden und einer ungeraden Zahl ist gerade.': () => je(G, U, (x, y) => (x + y) % 2 === 0),
      'Die Summe von zwei aufeinanderfolgenden Zahlen ist durch 2 teilbar.': () => Z.map((n) => (n + n + 1) % 2 === 0),
      'Eine Primzahl, die grösser als 10 ist, ist durch 3 teilbar.': () => P.filter((n) => n > 10).map((n) => n % 3 === 0),
    }
    const gesehen = new Set<string>()
    for (const { a, g } of von('teiler7-immer').filter((x) => x.g !== 3)) {
      const text = a.frage.match(/«(.+)»/)![1], l = pruefung[text]?.(); expect(l, text).toBeTruthy(); gesehen.add(text)
      expect(a.antworten.map((x) => x.text)).toEqual(['immer', 'manchmal', 'nie'])
      expect(a.antworten[a.richtig].text, `${g} ${text}`).toBe(l.every(Boolean) ? 'immer' : l.some(Boolean) ? 'manchmal' : 'nie')
      a.antworten.forEach((x, i) => { if (i !== a.richtig) expect(x.feedback).not.toMatch(new RegExp(`\\b${a.antworten[a.richtig].text}\\b`)) })
    }
    expect(gesehen.size).toBe(27)
  })
  it('Beispiel und Gegenbeispiel: jedes passende zählt', () => {
    for (const { a } of von('teiler7-immer').filter((x) => x.g === 3)) {
      const t = a.frage, z = zahlen(t), s = art(a.spiel, 'tBeispiel')
      const [da, ok] = t.includes('Doppelte') ? [prim, (n: number) => prim(2 * n + z[0])] : t.includes('Primzahl plus') ? [prim, (n: number) => prim(n + z[0])] : t.includes('endet') ? [(n: number) => n % 10 === z[0], (n: number) => n % z[1] === 0] : [(n: number) => n % z[0] === 0, (n: number) => n % z[1] === 0]
      const [ja, nein] = spielLoesung(s).map(Number); expect(da(ja) && ok(ja) && da(nein) && !ok(nein), t).toBe(true)
      for (let n = 1; n < 130; n++) {
        expect(pruefeSpiel(s, [String(n), String(nein)]).richtig, `${t} ${n}`).toBe(da(n) && ok(n)); expect(pruefeSpiel(s, [String(ja), String(n)]).richtig, `${t} ${n}`).toBe(da(n) && !ok(n))
        const r = pruefeSpiel(s, [String(n), String(nein)]).rueck; expect(falsch(r)).toBeNull()
        const m = r.match(/(\d+) ist (nicht )?durch (\d+) teilbar/); if (m) expect(+m[1] % +m[3] === 0).toBe(!m[2])
      }
    }
  })
  it('Ziffern tauschen', () => {
    for (const { a, g } of von('teiler7-tauschen')) {
      const z = zahlen(a.frage)
      if (g !== 3) { const d = z[0] - umgekehrt(z[0]); expect(d % 9).toBe(0); expect(d).toBeGreaterThan(0); expect(spielLoesung(a.spiel!), a.frage).toEqual([String(g === 1 ? d : d / 9)]); continue }
      const s = art(a.spiel, 'tTausch'), passt = Array.from({ length: 90 }, (_, i) => i + 10).filter((n) => Math.floor(n / 10) === z[0] && n - umgekehrt(n) === z[1]); expect(passt, a.frage).toHaveLength(1)
      const n = passt[0]; expect(spielLoesung(s)).toEqual([String(n), '0']); expect([...s.gruende].sort()).toEqual([0, 1, 2, 3])
      expect(n % 9 === 0 || umgekehrt(n) % 9 === 0, 'Grund 1 wäre richtig').toBe(false); expect([...String(n)].reduce((x, y) => x + +y, 0)).not.toBe(9)
      for (let x = 0; x < 100; x++) if (x !== n) { const r = pruefeSpiel(s, [String(x), '0']); expect(r.richtig).toBe(false); ohne(a.id, r.rueck, n); expect(falsch(r.rueck)).toBeNull() }
      for (const w of [1, 2, 3]) expect(pruefeSpiel(s, [String(n), String(w)]).richtig).toBe(false)
    }
  })
})
