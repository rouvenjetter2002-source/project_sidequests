import { describe, expect, it } from 'vitest'
import { folgenNiveau, kontrolleFolgen, paarGehtAuf, seedsFuerPlatzFolgen, tabTipp, tabWert, type TabAufgabe } from './lernenSek2L1'
import { klassenKind } from './lernenL1'
import type { StrahlBild, TabReihe, WegBilder } from './lernenSek2Basis'
import type { SprungAufgabe } from './lernenSek2L1Sprung'
import { rechnungenStimmen } from './rechnungTest'
import { termGleich } from './termPruefen'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const alle = (n: (typeof NIVEAUS)[number], kind: string) => folgenNiveau(n, kind)[0].stationen.map((s) => s.tabelle!)
const texte = (a: TabAufgabe) => [a.text, a.tipp, a.danach, ...a.hinweise]

describe('2. Sek, Lektion 1, Schritt 1: Tabelle', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Tabellen sind lösbar, Rechnungen stimmen, Zahlen haben Platz`, () => {
      for (const kind of KINDER) for (const t of alle(niveau, kind)) for (const a of t.aufgaben) {
        for (const x of texte(a)) { expect(x).not.toMatch(/undefined|NaN|ß|\*|·/); rechnungenStimmen(x) }
        if (a.art !== 'paare') expect(tabWert(a.reihe, a.spalten)).toBeLessThan(100)
        expect(a.reihe.s).not.toBe(a.reihe.k)
        for (const n of a.zeigt) expect(n).toBeLessThanOrEqual(a.spalten)
        if (a.art === 'fuellen') {
          expect(a.felder.length).toBeGreaterThan(0)
          expect(a.bilder?.length || a.zeigt.length >= 2).toBeTruthy()
          for (const n of a.felder) expect(a.zeigt).not.toContain(n)
        }
        if (a.art === 'boegen') { expect(a.bis - a.von).toBeGreaterThanOrEqual(2); expect(a.bis).toBeLessThanOrEqual(a.spalten); expect(a.bis - a.von).not.toBe(a.reihe.k) }
        if (a.art === 'ziehen') expect([...a.lose].sort()).not.toEqual(a.lose)
      }
    })
    it(`${niveau}: genau eine Zahl ist falsch, und nur ein Grund erklärt sie`, () => {
      for (const kind of KINDER) for (const a of alle(niveau, kind)[2].aufgaben) {
        if (a.falsch) { expect(a.falsch.wert).not.toBe(tabWert(a.reihe, a.falsch.figur)); expect(a.falsch.wert).toBeGreaterThan(0); expect(a.falsch.figur).toBeGreaterThan(1); expect(a.falsch.figur).toBeLessThan(a.spalten) }
        if (a.art === 'wahl') {
          expect(new Set(a.antworten).size).toBe(4)
          const [ist, soll] = a.text.match(/\d+/g)!.map(Number), k = a.reihe.k
          const passt = [['zweimal', k], ['vergessen', -k], ['nur 1', 1 - k], ['verloren', -1]].filter(([, d]) => ist - soll === d)
          expect(passt).toHaveLength(1)
          expect(a.antworten[a.richtig]).toContain(String(passt[0][0]))
        }
      }
    })
    it(`${niveau}: Zudecken: genau eine der vier Tabellen geht nicht auf`, () => {
      for (const kind of KINDER) for (const a of alle(niveau, kind)[3].aufgaben) if (a.art === 'paare') {
        expect(a.paare.filter((p) => !paarGehtAuf(p))).toEqual([a.paare[a.richtig]])
        expect(new Set(a.paare.map((p) => JSON.stringify(p))).size).toBe(4)
      }
    })
    it(`${niveau}: Hinweise und Tipps nennen die Lösung nicht`, () => {
      for (const kind of KINDER) for (const t of alle(niveau, kind)) for (const a of t.aufgaben) {
        if (a.art === 'zahl' && a.vor.startsWith('Figur')) for (const x of [...a.hinweise, a.tipp]) expect(x.match(/\d+/g) ?? []).not.toContain(String(a.richtig))
        if (a.art === 'zahl') for (const x of [...a.hinweise, a.tipp]) expect(x).not.toContain('=')
        if (a.art === 'fuellen') for (const n of a.felder) for (const w of [1, 7, 99]) if (w !== tabWert(a.reihe, n)) expect(tabTipp(a, n, w).replace(/Figur \d+/g, '')).not.toMatch(/\d/)
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b']) {
        const kinder = Array.from({ length: 30 }, (_, p) => folgenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzFolgen(niveau, klasse, p))[0].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size).toBe(30)
        expect(new Set(Array.from({ length: 30 }, (_, p) => kontrolleFolgen(niveau, klassenKind(klasse), 1, p, klasse)[0].teile[0].frage)).size).toBe(30)
      }
    })
    it(`${niveau}: Lernkontrolle: Lösungen neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const alleK = kontrolleFolgen(niveau, kind), k1 = alleK[0], k2 = alleK.find((k) => k.id === 'k2')
        const [v, a, b, c] = k1.teile[0].frage.match(/\d+/g)!.map(Number), z = (c - a) / (b - v), fig = Number(k1.teile[1].frage.match(/\d+/)![0])
        expect(Number(k1.teile[0].richtig)).toBe(z)
        expect(Number(k1.teile[1].richtig)).toBe(a + (fig - v) * z)
        expect(Number(k1.teile[1].richtig)).toBeGreaterThan(0)
        if (k2) {
          const l = k2.teile[0].frage.split(': ')[1].split('.')[0].split(', ').map(Number), d = l[1] - l[0], f = l.findIndex((x, i) => x !== l[0] + i * d) + 1
          expect(l.filter((x, i) => x !== l[0] + i * d)).toHaveLength(1)
          expect([k2.teile[0].richtig, k2.teile[1].richtig]).toEqual([String(f), String(l[0] + (f - 1) * d)])
        } else expect(niveau).toBe('leicht')
        for (const k of kontrolleFolgen(niveau, kind)) for (const t of k.teile) { expect(new Set(t.hinweise).size).toBe(3); for (const h of t.hinweise!) expect(h).not.toContain('=') }
      }
    })
  }
  it('Tipp erkennt den ganzen Unterschied als Zuwachs', () => {
    const a = { reihe: { s: 1, k: 3 }, spalten: 7, zeigt: [4, 7], art: 'fuellen', felder: [5], text: '', tipp: '', hinweise: [], danach: '' } as TabAufgabe
    expect(tabTipp(a, 5, 22)).toContain('alle Sprünge zusammen')
    expect(tabTipp(a, 5, 13)).toContain('Figur daneben')
  })
})

describe('2. Sek, Lektion 1, Schritt 2: Weit entfernte Figuren', () => {
  const alleS = (n: (typeof NIVEAUS)[number], kind: string) => folgenNiveau(n, kind)[1].stationen.map((s) => s.sprung!)
  const worte = (a: SprungAufgabe) => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...('fallen' in a ? Object.values(a.fallen) : []), ...(a.art === 'wahl' ? [...a.antworten, ...a.tipps] : [])]
  /** Alle «Figur x hat y Plättchen» eines Textes */
  const bekannt = (t: string) => [...t.matchAll(/Figur (\d+) hat (\d+) Plättchen/g)].map((m) => [Number(m[1]), Number(m[2])])
  const rechne = (t: string) => { const [a, b, c] = t.match(/\d+/g)!.map(Number); return c === undefined ? a * b : a + b * c }
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen aus den gezeigten Zahlen neu gerechnet`, () => {
      const max = { leicht: 12, mittel: 25, schwer: 50 }[niveau]
      for (const kind of KINDER) for (const st of alleS(niveau, kind)) {
        let zahlen = bekannt(st.rede), aufgabe = ''
        for (const a of st.aufgaben) {
          for (const x of worte(a)) { expect(x).not.toMatch(/undefined|NaN|ß|\*|·/); rechnungenStimmen(x) }
          const { orte } = a.bild as StrahlBild
          expect(orte).toEqual([...orte].sort((x, y) => x - y)); expect(Math.max(...orte)).toBeLessThanOrEqual(max)
          if (a.rede && bekannt(a.rede).length) zahlen = bekannt(a.rede)
          const wert = (n: number) => { const [[v, x], [w, y]] = zahlen; return x + ((y - x) / (w - v)) * (n - v) }
          if (a.art === 'zahl') {
            aufgabe = a.text
            const figur = /Figur (\d+) hat $/.exec(a.vor)?.[1], weg = /von Figur (\d+) bis Figur (\d+)/.exec(a.text), ab = /startest bei Figur (\d+).*bis Figur (\d+)/.exec(a.text)
            if (figur) expect(a.richtig, aufgabe).toBe(wert(Number(figur)))
            else if (weg ?? ab) { const m = (weg ?? ab)!; expect(a.richtig).toBe(Number(m[2]) - Number(m[1])) }
            else if (a.vor.startsWith('Es kommen immer')) expect(a.richtig).toBe(wert(2) - wert(1))
            else { const [k, x] = a.text.match(/\d+/g)!.map(Number); expect(a.richtig).toBe(k * x) }
            expect(a.fallen[a.richtig]).toBeUndefined()
            expect(a.richtig).toBeLessThan(1000)
          }
          if (a.art === 'rechnung') {
            expect(a.richtig[0] + a.richtig[1] * a.richtig[2]).toBe(wert(Number(/Figur (\d+)/.exec(a.text)![1])))
            const rest = [...a.karten]; for (const x of a.richtig) { expect(rest).toContain(x); rest.splice(rest.indexOf(x), 1) }
            expect(rest.length, 'Zwei Karten bleiben übrig').toBe(2)
          }
          if (a.art === 'wahl') {
            expect(new Set(a.antworten).size).toBe(4)
            expect(a.tipps.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0)).toEqual([a.richtig])
            const ziel = /passt zu Figur (\d+)/.exec(a.text)
            if (ziel) expect(a.antworten.map((x) => rechne(x.split(': ')[1]) === wert(Number(ziel[1])))).toEqual(a.antworten.map((_, i) => i === a.richtig))
          }
        }
      }
    })
    it(`${niveau}: Hinweise und Tipps verraten die Lösung nicht`, () => {
      for (const kind of KINDER) for (const st of alleS(niveau, kind)) for (const a of st.aufgaben) {
        for (const x of [...a.hinweise, a.tipp]) expect(x).not.toContain('=')
        if (a.art === 'zahl' && a.vor.startsWith('Figur')) for (const x of [...a.hinweise, a.tipp, ...Object.values(a.fallen)]) expect(x.replace(/Figur \d+/g, '').match(/\d+/g) ?? [], x).not.toContain(String(a.richtig))
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b']) {
        const kinder = Array.from({ length: 30 }, (_, p) => folgenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzFolgen(niveau, klasse, p))[1].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size).toBe(30)
        expect(new Set(Array.from({ length: 30 }, (_, p) => kontrolleFolgen(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === 'k3')!.teile[0].frage)).size).toBe(30)
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet`, () => {
      for (const kind of KINDER) {
        const alleK = kontrolleFolgen(niveau, kind), k3 = alleK.find((k) => k.id === 'k3')!, k4 = alleK.find((k) => k.id === 'k4')
        expect(alleK).toHaveLength(niveau === 'leicht' ? 3 : 8)
        const [[, a], [, b]] = bekannt(k3.teile[0].frage), F = Number(/bis Figur (\d+)/.exec(k3.teile[0].frage)![1])
        expect(k3.teile.map((t) => Number(t.richtig))).toEqual([F - 1, a + (F - 1) * (b - a)])
        if (k4) {
          const [w, z] = k4.teile, [, s, k, n] = w.frage.match(/\d+/g)!.map(Number)
          expect(w.antworten!.map((x) => rechne(x) === s + (n - 1) * k)).toEqual(w.antworten!.map((_, i) => String(i) === w.richtig))
          const [[v, x], [m, y]] = bekannt(z.frage), Z = Number(/hat Figur (\d+)\?/.exec(z.frage)![1])
          expect(Number(z.richtig)).toBe(y + ((y - x) / (m - v)) * (Z - m))
        }
        for (const t of [...k3.teile, ...(k4?.teile ?? [])]) {
          expect(new Set(t.hinweise).size).toBe(3)
          for (const x of [...t.hinweise!, ...(t.fehler ?? []).map((q) => q.text)]) { expect(x).not.toContain('='); expect(x).not.toMatch(/undefined|NaN|ß/) }
          expect((t.fehler ?? []).map((q) => q.antwort)).not.toContain(t.richtig)
        }
      }
    })
  }
})

describe('2. Sek, Lektion 1, Schritt 3: Vorwärts und rückwärts', () => {
  const stationen = (n: 'mittel' | 'schwer', kind: string) => folgenNiveau(n, kind)[2].stationen.map((s) => s.sprung!)
  const worte = (a: SprungAufgabe) => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...('fallen' in a ? Object.values(a.fallen) : []), ...(a.art === 'wahl' ? [...a.antworten, ...a.tipps] : []), ...(a.art === 'schritte' ? [a.verkehrt] : []), ...(a.art === 'regler' ? [a.zuKlein, a.zuGross] : [])]
  const terme = (t: string): TabReihe[] => [...t.matchAll(/(\d+)n\+(\d+)/g)].map((m) => ({ k: Number(m[1]), s: Number(m[2]) }))
  const gibt = (R: TabReihe, w: number) => w > R.s && (w - R.s) % R.k === 0
  const zahlIn = (t: string, r: RegExp) => Number(r.exec(t)![1])
  it('leicht hat diesen Schritt nicht', () => { expect(folgenNiveau('leicht', 'kind1').map((x) => x.id)).toEqual(['schritt-1', 'schritt-2', 'schritt-4']) })
  for (const niveau of ['mittel', 'schwer'] as const) {
    it(`${niveau}: Lösungen aus den gezeigten Termen neu gerechnet`, () => {
      for (const kind of KINDER) for (const [nr, st] of stationen(niveau, kind).entries()) {
        let R = terme(st.rede), V = nr === 2 ? zahlIn(st.rede, /Vorrat von (\d+)/) : 0
        for (const a of st.aufgaben) {
          for (const x of worte(a)) { expect(x).not.toMatch(/undefined|NaN|ß|\*|·|-\d/); rechnungenStimmen(x) }
          if (a.rede && terme(a.rede).length) { R = terme(a.rede); if (nr === 2) V = zahlIn(a.rede, /hast (\d+)/) }
          const [q] = R, wert = (n: number, p = q) => tabWert(p, n), t = a.text
          /* Das Bild gehört zum gleichen Term */
          const b = a.bild as WegBilder
          if (b.art === 'weg') expect(terme(b.term)[0]).toEqual(q); else if (b.art === 'vorrat') { expect(b.reihe).toEqual(q); expect(b.vorrat).toBe(V); expect(V).toBeLessThanOrEqual(100) } else expect([b.a, b.b]).toEqual(R)
          if (a.art === 'zahl') {
            const v = a.vor + a.nach, soll = /^Figur \d+ hat/.test(v) ? wert(zahlIn(v, /(\d+)/))
              : t.startsWith('Welche Figur hat') || t.startsWith('Eine Figur mit') && v.startsWith('Das ist Figur') ? (zahlIn(t, /(\d+) Plättchen/) - q.s) / q.k
              : t.startsWith('Geh den ersten') ? zahlIn(t, /von (\d+)/) - q.s
              : t.includes('nächstgrössere') ? Array.from({ length: 20 }, (_, i) => zahlIn(t, /mit (\d+)/) + i).find((x) => gibt(q, x))
              : t.includes('bleiben übrig') ? V - wert(zahlIn(t, /Figur (\d+)/))
              : t.includes('fehlen') ? wert(zahlIn(t, /Figur (\d+)/)) - V
              : t.includes('grösste Figur') ? Math.floor((V - q.s) / q.k)
              : t.startsWith('Ab welcher') ? Array.from({ length: 40 }, (_, i) => i + 1).find((n) => wert(n, R[1]) > wert(n, R[0]))
              : t.startsWith('Wie viel grösser') ? R[0].s - R[1].s : t.startsWith('Um wie viel') ? R[1].k - R[0].k
              : Array.from({ length: 40 }, (_, i) => i + 1).find((n) => wert(n, R[1]) === wert(n, R[0]))
            expect(a.richtig, t).toBe(soll); expect(a.fallen[a.richtig]).toBeUndefined(); expect(a.richtig).toBeLessThan(1000); expect(a.richtig).toBeGreaterThan(0)
          }
          if (a.art === 'schritte') { expect(new Set(a.karten).size).toBe(4); for (const x of a.richtig) expect(a.karten).toContain(x); expect(a.richtig).toEqual(a.richtung === 'hin' ? [`⋅ ${q.k}`, `+ ${q.s}`] : [`− ${q.s}`, `÷ ${q.k}`]) }
          if (a.art === 'koerbe') { expect(new Set(a.zahlen).size).toBe(niveau === 'schwer' ? 6 : 4); expect(a.richtig).toEqual(a.zahlen.map((x) => gibt(q, x))); expect(a.richtig.filter(Boolean)).toHaveLength(a.zahlen.length / 2) }
          if (a.art === 'regler') {
            expect(a.ziel).toBeLessThan(a.bis)
            if (nr === 2) { expect(wert(a.ziel)).toBeLessThan(V); expect(wert(a.ziel + 1)).toBeGreaterThan(V) } else { expect(wert(a.ziel, R[0])).toBe(wert(a.ziel, R[1])); expect(wert(1, R[0])).toBeGreaterThan(wert(1, R[1])); expect((b as { max: number }).max).toBeGreaterThanOrEqual(wert(a.bis, R[1])) }
          }
          if (a.art === 'wahl') {
            expect(new Set(a.antworten).size).toBe(4)
            expect(a.tipps.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0)).toEqual([a.richtig])
            if (t.startsWith('Gibt es')) { const X = zahlIn(t, /(\d+)/); expect(gibt(q, X)).toBe(false); expect(a.antworten[a.richtig]).toBe(`Nein, ${X - q.s} ist nicht durch ${q.k} teilbar.`) }
            if (t.startsWith('Zu welcher')) expect(a.antworten.map((x) => gibt(q, Number(x)))).toEqual(a.antworten.map((_, i) => i === a.richtig))
          }
        }
      }
    })
    it(`${niveau}: Hinweise und Tipps verraten die Lösung nicht`, () => {
      for (const kind of KINDER) for (const st of stationen(niveau, kind)) for (const a of st.aufgaben) {
        for (const x of [...a.hinweise, a.tipp]) expect(x).not.toContain('=')
        if (a.art === 'zahl') for (const x of a.hinweise) expect(x.match(/\d+/g) ?? [], x).not.toContain(String(a.richtig))
        if (a.art === 'zahl') for (const x of [a.tipp, ...Object.values(a.fallen)]) if (a.richtig > 9) expect(x.match(/\d+/g) ?? [], `${a.text} | ${x}`).not.toContain(String(a.richtig))
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b']) {
        const kinder = Array.from({ length: 30 }, (_, p) => folgenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzFolgen(niveau, klasse, p))[2].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size).toBe(30)
        expect(new Set(Array.from({ length: 30 }, (_, p) => { const t = kontrolleFolgen(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === 'k5')!.teile; return terme(t[0].frage)[0].k + t[1].frage + t[0].frage })).size).toBe(30)
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet`, () => {
      for (const kind of KINDER) {
        const [k5, k6] = ['k5', 'k6'].map((id) => kontrolleFolgen(niveau, kind).find((k) => k.id === id)!), [R] = terme(k5.teile[0].frage)
        expect(Number(k5.teile[0].richtig)).toBe(tabWert(R, zahlIn(k5.teile[0].frage, /hat Figur (\d+)/)))
        expect(tabWert(R, Number(k5.teile[1].richtig))).toBe(zahlIn(k5.teile[1].frage, /hat (\d+)/))
        const [w, z] = k6.teile, [Q] = terme(w.frage), X = zahlIn(w.frage, /mit (\d+) Plättchen/), [P] = terme(z.frage), V = zahlIn(z.frage, /hast (\d+)/)
        expect(gibt(Q, X)).toBe(false); expect(new Set(w.antworten).size).toBe(4); expect(w.antworten![Number(w.richtig)]).toBe(`Nein, ${X - Q.s} ist nicht durch ${Q.k} teilbar.`)
        expect(Number(z.richtig)).toBe(Math.floor((V - P.s) / P.k))
        for (const t of [...k5.teile, ...k6.teile]) {
          expect(new Set(t.hinweise).size).toBe(3)
          for (const x of [...t.hinweise!, ...(t.fehler ?? []).map((q) => q.text)]) { expect(x).not.toContain('='); expect(x).not.toMatch(/undefined|NaN|ß/) }
          expect((t.fehler ?? []).map((q) => q.antwort)).not.toContain(t.richtig)
        }
      }
    })
  }
})

describe('2. Sek, Lektion 1, Schritt 4: Graph', () => {
  const stationen = (n: (typeof NIVEAUS)[number], kind: string) => folgenNiveau(n, kind).find((x) => x.id === 'schritt-4')!.stationen.map((s) => s.sprung!)
  const worte = (a: SprungAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...(a.art === 'zahl' ? Object.values(a.fallen) : []), ...(a.art === 'term' ? a.fallen.map((x) => x[1]) : []), ...(a.art === 'wahl' ? [...a.antworten, ...a.tipps] : [])]
  /** Zuwachs und Startstück aus den gezeigten Punkten */
  const ausPunkten = (p: Record<number, number>): TabReihe => { const [[a, x], [b, y]] = Object.entries(p).map(([n, w]) => [Number(n), w]), k = (y - x) / (b - a); return { k, s: x - k * a } }
  const ausTerm = (t: string): TabReihe => { const m = /(\d+)n\+(\d+)/.exec(t)!; return { k: Number(m[1]), s: Number(m[2]) } }
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen aus den gezeigten Bildern neu gerechnet`, () => {
      for (const kind of KINDER) {
        const st = stationen(niveau, kind)
        expect(st).toHaveLength(4)
        for (const s of st) for (const a of s.aufgaben) {
          for (const x of worte(a)) { expect(x).not.toMatch(/undefined|NaN|ß|\*|·|-\d/); rechnungenStimmen(x) }
          if (niveau === 'leicht') expect(worte(a).join(' ')).not.toMatch(/\bTerm|Startstück|\dn/)
          if (a.art === 'wahl') { expect(new Set(a.antworten).size).toBe(4); expect(a.tipps[a.richtig]).toBe(''); expect(a.tipps.filter((t) => t)).toHaveLength(3) }
          if (a.art === 'zahl') { expect(Object.keys(a.fallen)).not.toContain(String(a.richtig)); expect(a.hinweise.join(' ')).not.toContain(`= ${a.richtig}`) }
          if (a.art === 'term') for (const [t] of a.fallen) expect(termGleich(t, a.richtig), `${t} ${a.richtig}`).toBe(false)
          const b = a.bild
          if (!('art' in b)) throw new Error('kein Graph')
          if (b.art === 'graph') {
            for (const h of Object.values({ ...b.punkte, ...(a.geloest && 'art' in a.geloest && a.geloest.art === 'graph' ? a.geloest.punkte : {}) })) expect(h).toBeLessThan(b.max)
            if (a.art === 'punkte') { for (const n of a.setzen) { expect(b.punkte[n]).toBeUndefined(); expect(tabWert(a.reihe, n)).toBeLessThan(b.max) } if (b.tabelle) expect(ausPunkten(b.tabelle)).toEqual(a.reihe); if (b.term) expect(ausTerm(b.term)).toEqual(a.reihe) }
            if (Object.keys(b.punkte).length >= 2) {
              const q = ausPunkten(b.punkte)
              if (a.art === 'term') expect(ausTerm(a.richtig)).toEqual(q)
              if (a.art === 'zahl') { const F = /^Figur (\d+) hat/.exec(a.vor); expect(a.richtig).toBe(F ? tabWert(q, Number(F[1])) : a.vor.startsWith('Es steigt') ? q.k : q.s) }
            }
          }
          if (a.art === 'zuordnen' && b.art === 'graphen') a.karten.forEach((t, k) => {
            const R = b.reihen[a.richtig[k]]
            if (niveau === 'leicht') expect(t).toBe([1, 2, 3].map((n) => tabWert(R, n)).join(', ')); else expect(ausTerm(t)).toEqual(R)
            expect(new Set(b.reihen.map((x) => `${x.s}|${x.k}`)).size).toBe(4)
          })
          if (a.art === 'zahl' && b.art === 'graphen') { const m = /liegen ([A-D]) und ([A-D]) bei Figur (\d)/.exec(a.text)!, h = (x: string) => tabWert(b.reihen['ABCD'.indexOf(x)], Number(m[3])); expect(a.richtig).toBe(Math.abs(h(m[1]) - h(m[2]))); expect(tabWert(b.reihen['ABCD'.indexOf(m[1])], 1)).toBe(tabWert(b.reihen['ABCD'.indexOf(m[2])], 1)) }
          if (a.art === 'zahl' && b.art === 'reihen') expect(a.richtig).toBe(tabWert(b.b, Number(/Figur (\d+)/.exec(a.text)![1])))
        }
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet`, () => {
      for (const kind of KINDER) {
        const k = kontrolleFolgen(niveau, kind).filter((x) => x.lernziel === 'tv-3-4')
        expect(k.map((x) => x.id)).toEqual(niveau === 'leicht' ? ['k7'] : ['k7', 'k8'])
        const [a, w] = k[0].teile, R = ausPunkten(a.graph!.punkte), F = Number(/Figur (\d+)/.exec(w.frage)![1])
        if (niveau === 'leicht') expect(Number(a.richtig)).toBe(R.k); else expect(ausTerm(a.richtig)).toEqual(R)
        expect(Number(w.richtig)).toBe(tabWert(R, F))
        if (k[1]) {
          const [x, y] = k[1].teile
          const von = x.antworten!.map((t) => { if (t.startsWith('Term')) return ausTerm(t); const z = t.match(/\d+/g)!.map(Number); return t.startsWith('Tabelle') ? { k: z[1] - z[0], s: 2 * z[0] - z[1] } : t.startsWith('Graph') ? { k: z[1], s: z[0] - z[1] } : { k: z[2], s: z[1] - z[2] } })
          const falsch = von.filter((_, i) => i !== Number(x.richtig))
          expect(new Set(falsch.map((q) => `${q.s}|${q.k}`)).size).toBe(1); expect(von[Number(x.richtig)]).not.toEqual(falsch[0]); expect(ausTerm(y.richtig)).toEqual(von[Number(x.richtig)])
          expect(tabWert(von[Number(x.richtig)], 1)).toBe(tabWert(falsch[0], 1)); expect(von[Number(x.richtig)].s).toBeGreaterThan(0); expect(von[Number(x.richtig)].k).toBeGreaterThan(1)
        }
        for (const t of k.flatMap((x) => x.teile)) { expect((t.fehler ?? []).map((q) => q.antwort)).not.toContain(t.richtig); if (t.art === 'term') for (const f of t.fehler!) expect(termGleich(f.antwort, t.richtig)).toBe(false) }
      }
    })
  }
})
