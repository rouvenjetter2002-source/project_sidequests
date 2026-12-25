import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { formelnNiveau, kontrolleFormeln, seedsFuerPlatzFormeln } from './lernenSek2L5'
import { klammernTipp, type FelderAufgabe, type FelderBilder } from './lernenSek2L5Klammer'
import { eckeBild, kopfLoesung, kopfReihen, kopfTipp, kopfWert, kopfZeilen, minusFallen, minusTerm, minusText, paarFallen, paarTerm, paarText, ZIEL_FORMELN, type Kopf } from './lernenSek2L5Formeln'
import { termTipp } from './lernenSek2L5Quadrat'
import { rechnungenStimmen } from './rechnungTest'
import { termStimmt } from './termEingabe'
import { istKurzerTerm } from './termPruefen'
import { termWert } from './termWert'

const NIVEAUS = ['mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const W = (t: string, n: number) => termWert(t.replace(/\(([^()]+)\)²/g, '($1)($1)').replace(/\)\(/g, ')*(').replace(/[ax]/g, 'n'), n)
const gleich = (x: string, y: string) => [0, 1, 2, 5, 11, 20].every((n) => W(x, n) === W(y, n))
/** «47 ⋅ 53» oder «29²» ausrechnen */
const rechne = (t: string) => { const [a, b] = t.split(' ⋅ '); return b ? Number(a) * Number(b) : Number(a.replace('²', '')) ** 2 }
const RECHNUNG = /\d+ ⋅ \d+|\d+²/
const VERBOTEN = /undefined|NaN|ß|\*|·|-\d|\boben\b|\bunten\b|\blinks\b|\brechts\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|(?<![\d.])[01][nax]\b|\+−|−\+|[nax] ⋅|⋅ [nax]\b/
const bildTexte = (b?: FelderBilder): string[] => (!b ? [] : b.art === 'nurTerm' || b.art === 'wahl' ? b.zeilen : b.art === 'streifen' || b.art === 'ecke' ? [b.term ?? '', b.wert ?? ''] : b.art === 'rechtecke' ? b.titel ?? [] : [])
const worte = (a: FelderAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...bildTexte(a.bild), ...bildTexte(a.geloest), ...(a.art === 'satz' ? [a.muster] : a.art === 'zahl' || a.art === 'weg' ? Object.values(a.fallen) : a.art === 'zuordnen' ? a.karten.flatMap((k) => [k.text, k.tipp]) : a.art === 'term' ? a.fallen.map(([, t]) => t) : a.art === 'wahl' ? a.tipps : [])]
vi.setConfig({ testTimeout: 30000 })

describe('2. Sek, Lektion 5, Schritt 4: Formeln geschickt nutzen', () => {
  it('Terme, typische Fehler und Bild passen zusammen', () => {
    for (let b = 2; b <= 9; b++) {
      expect(gleich(paarText('n', b), paarTerm('n', b))).toBe(true); expect(gleich(minusText('n', b), minusTerm('n', b))).toBe(true)
      expect(gleich(`${eckeBild('n', b, [true, true]).term}+${b * b}`, minusText('n', b))).toBe(true)
      for (const [l, r] of [[paarFallen('n', b), paarTerm('n', b)], [minusFallen('n', b), minusTerm('n', b)]] as const) { expect(l.length).toBeGreaterThanOrEqual(4); for (const [x] of l) expect(gleich(x, r), x).toBe(false) }
      expect(W(`n²−${b * b}`, 10)).not.toBe(W(minusTerm('n', b), 10))
    }
  })
  it('Im Kopf: Felder, Zeilen und Rückmeldungen', () => {
    for (const form of ['plus', 'minus', 'paar'] as const) for (let rund = 20; rund <= 90; rund += 10) for (let b = 1; b <= 4; b++) {
      const k: Kopf = { form, rund, b }, l = kopfLoesung(k)
      expect(kopfTipp(l, k)).toBeNull(); expect(kopfReihen(k).flat().filter((x) => typeof x === 'number' && x >= 0)).toEqual(l.map((_, i) => i))
      expect(l.at(-1)).toBe(kopfWert(k)); expect(form === 'paar' ? l[2] - l[3] : form === 'plus' ? l[2] + l[3] + l[4] : l[2] - l[3] + l[4]).toBe(l.at(-1))
      for (const z of kopfZeilen(k)) expect(z).not.toMatch(VERBOTEN)
      l.forEach((x, i) => { const e = [...l]; e[i] = x + 1; const t = kopfTipp(e, k)!.text; expect(t).not.toMatch(VERBOTEN); expect(t.match(/\d+/g) ?? [], t).not.toContain(String(x === rund || x === b ? 'nie' : x)) })
    }
    expect(kopfTipp([25, 6, 625, 300, 36, 961], { form: 'plus', rund: 30, b: 1 })!.kurz).toBe(true)
  })
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu gerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const alle = formelnNiveau(niveau, kind)[3].stationen.map((s) => s.felder!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBe(niveau === 'schwer' ? 4 : 0)
        for (const st of alle) for (const a of st.aufgaben) {
          const wo = `${kind} ${niveau} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); rechnungenStimmen(x.replace(/'/g, '')) }
          for (const x of [...a.hinweise, a.tipp]) expect(x, wo).not.toContain('=')
          if (a.art !== 'satz') expect(a.hinweise.length, wo).toBeGreaterThanOrEqual(2)
          const m = /^(\(\S+) = (\S+)$/.exec(a.danach); if (m) expect(gleich(m[1], m[2]), wo).toBe(true)
          if (a.art === 'term') {
            expect(termTipp(a.richtig, a), wo).toBeNull(); expect(istKurzerTerm(a.richtig)).toBe(true); expect(gleich(a.richtig, a.text.match(/\(\S+/)![0].replace(/\.$/, '')), wo).toBe(true)
            for (const [x, t] of a.fallen) { expect(gleich(x, a.richtig), `${wo} ${x}`).toBe(false); expect(termTipp(x, a), `${wo} ${x}`).toEqual({ text: t }); expect(t).not.toContain(a.richtig) }
            for (const x of [a.text, a.tipp, ...a.hinweise, ...bildTexte(a.bild)]) expect(x.split(/[ ?]/), wo).not.toContain(a.richtig)
          }
          if (a.art === 'weg') expect(gleich(`${a.L}²−${2 * a.b}${a.L}+${a.richtig}`, minusText(a.L, a.b))).toBe(true)
          if (a.art === 'klammern') { expect(klammernTipp(paarText(a.L, a.p), a)).toBeNull(); expect(klammernTipp(`(${a.L}−${a.p})(${a.L}+${a.p})`, a)).toBeNull(); expect(klammernTipp(`(${a.L}+${a.p})(${a.L}+1)`, a)!.text).not.toMatch(VERBOTEN); expect(klammernTipp(minusText(a.L, a.p), a)).not.toBeNull() }
          if (a.art === 'wahl') {
            const z = (a.bild as { zeilen: string[] }).zeilen
            expect(new Set(z).size).toBe(4); expect(a.tipps).toHaveLength(4)
            if (z[0].includes('⋅')) z.forEach((t, i) => { const [x, y] = t.split(' ⋅ ').map(Number); expect(((x + y) / 2) % 10 === 0, `${wo} ${t}`).toBe(i !== a.richtig) })
            else z.forEach((t, i) => expect(gleich(t, a.text.match(/\(\S+\)²/)![0]), t).toBe(i === a.richtig))
          }
          if (a.art === 'zuordnen') {
            const titel = (a.bild as { titel: string[] }).titel, n = Number(/nimmst du hier (\d+)/.exec(st.rede)![1])
            for (const k of a.karten) titel.forEach((t, i) => { if (RECHNUNG.test(k.text) && !/[nax]/.test(k.text)) expect(rechne(k.text) === W(t, n), `${wo} ${k.text} ${t}`).toBe(i === k.ziel); else expect(gleich(k.text, t), `${wo} ${k.text} ${t}`).toBe(i === k.ziel) })
            expect(a.karten).toHaveLength(4)
          }
          if (a.art === 'kopf') { expect(rechne((a.bild as { zeilen: string[] }).zeilen[0])).toBe(kopfWert(a)); if (niveau === 'mittel') expect(a.b).toBeLessThanOrEqual(2) }
          if (a.art === 'zahl') {
            if (a.text.startsWith('Rechne')) expect(a.richtig, wo).toBe(rechne(a.text.match(RECHNUNG)![0]))
            else { const [x, y] = a.text.match(RECHNUNG)![0].split(' ⋅ ').map(Number); expect(a.richtig, wo).toBe((x + y) / 2) }
          }
          if (a.art === 'zahl' || a.art === 'weg') { expect(Object.keys(a.fallen).length).toBeGreaterThanOrEqual(2); expect(a.fallen[a.richtig]).toBeUndefined() }
        }
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const ganz = kontrolleFormeln(niveau, kind), l = ganz.filter((k) => k.lernziel === ZIEL_FORMELN)
        expect(ganz.map((k) => k.id)).toEqual(['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8']); expect(l.map((k) => k.id)).toEqual(['k7', 'k8'])
        for (const t of l.flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          for (const x of [t.frage, ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) { expect(x).not.toContain('='); expect(x).not.toContain(t.richtig) }
          if (t.art === 'zahl') { expect(Number(t.richtig)).toBe(rechne(t.frage.replaceAll('\u00a0', ' ').match(RECHNUNG)![0])); for (const f of t.fehler!) expect(f.antwort).not.toBe(t.richtig) }
          else { expect(gleich(t.frage.match(/\(\S+\)²?/)![0], t.richtig!), t.frage).toBe(true); expect(istKurzerTerm(t.richtig!)).toBe(true); for (const f of t.fehler!) expect(termStimmt(f.antwort, t.richtig!), f.antwort).toBe(false) }
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b', '2c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => formelnNiveau(niveau, klassenKind(klasse), seedsFuerPlatzFormeln(niveau, klasse, p))[3].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
        for (const id of ['k7', 'k8']) expect(new Set(Array.from({ length: 30 }, (_, p) => JSON.stringify(kontrolleFormeln(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === id)!.teile.map((t) => t.frage)))).size, id).toBe(30)
      }
    })
  }
})
