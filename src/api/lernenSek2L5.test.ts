import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { bildBeiBreite, breiteTipp, BREITE_MAX, eigenLoesung, eigenTipp, faktorTipp, formelnNiveau, kontrolleFormeln, laengeTipp, NOCH_WEITER, produkt, seedsFuerPlatzFormeln, ZIEL_FAKTOR, type FaktorBild, type KlammerAufgabe } from './lernenSek2L5'
import { rechnungenStimmen } from './rechnungTest'
import { termStimmt } from './termEingabe'
import { wertVon } from './termRechner'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const wert = (term: string, n: number) => wertVon(term.replace(/[nx]/g, 'a'), { a: n, b: 0 })
/** Gleich für mehrere Zahlen, also derselbe Term */
const gleich = (s: string, t: string) => [2, 5, 11].every((n) => wert(s, n) === wert(t, n))
/** Unabhängig gesucht: die grösste Zahl, die beide Zahlen teilt */
const groesste = (t: string) => { const [a, b] = zahlen(t); for (let d = Math.min(a, b); ; d--) if (a % d === 0 && b % d === 0) return d }
const zahlen = (t: string) => { const m = t.match(/^(\d*)[nax][+−](\d+)$/)!; return [Number(m[1] || 1), Number(m[2])] }
const VERBOTEN = /undefined|NaN|ß|\*|·|-\d|\boben\b|\blinks\b|\brechts\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|(?<![\d.])[01][nax]\b|\+−|−\+|[nax] ⋅|⋅ [nax]\b|n ⋅/
const worte = (a: KlammerAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...(a.bild.art === 'faktor' ? [] : a.bild.zeilen), ...(a.art === 'satz' ? [a.muster] : a.art === 'term' ? a.fallen.map((x) => x[1]) : a.art === 'zahl' ? [a.vor, a.nach, ...Object.values(a.fallen)] : a.art === 'ordnen' ? a.karten.map((k) => k.tipp) : [])]
/** Bild: Flächen, Breite und Längen passen zusammen */
function bildStimmt(b: FaktorBild, wo: string) {
  if (typeof b.breite === 'number' && b.lang) { if (b.lang[0]) expect(wert(b.lang[0], 7) * b.breite, wo).toBe(b.A * 7); if (b.lang[1]) expect(Number(b.lang[1]) * b.breite, wo).toBe(Math.abs(b.B)) }
  if (typeof b.breite === 'number' && b.ganz) expect(wert(b.ganz, 7) * b.breite, wo).toBe(b.A * 7 + b.B)
  if (b.term?.includes('=')) { const [x, y] = b.term.split(' = '); expect(gleich(x, y), wo).toBe(true) }
}
vi.setConfig({ testTimeout: 20000 })

describe('2. Sek, Lektion 5, Schritt 1: Faktoren herausziehen', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu gerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const alle = formelnNiveau(niveau, kind)[0].stationen.map((s) => s.klammer!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBe(niveau === 'schwer' ? 4 : 0)
        for (const st of alle) for (const a of st.aufgaben) {
          const wo = `${kind} ${niveau} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); if (a.art !== 'satz') rechnungenStimmen(x) }
          for (const x of [...a.hinweise, a.tipp]) expect(x, wo).not.toContain('=')
          if (niveau === 'leicht') expect(JSON.stringify([a.text, a.bild, a.geloest, a.danach])).not.toContain('−')
          for (const b of [a.bild, a.geloest]) if (b?.art === 'faktor') bildStimmt(b, wo); else if (b?.art === 'nurTerm') for (const z of b.zeilen) if (z.includes(' = ')) { const [x, y] = z.split(' = '); expect(gleich(x, y), wo).toBe(true) }
          if (a.art === 'breite') {
            const b = a.bild as FaktorBild, t = `${b.A}n+${Math.abs(b.B)}`
            expect(a.g, wo).toBe(groesste(t)); expect(a.g).toBeLessThanOrEqual(BREITE_MAX); expect(a.g).toBeGreaterThan(1)
            for (let w = 1; w <= BREITE_MAX; w++) { const x = bildBeiBreite(b, w); expect(breiteTipp(w, b, a.g) === null).toBe(w === a.g); expect(x.lang!.includes('✗'), wo).toBe(b.A % w > 0 || b.B % w !== 0) }
          }
          if (a.art === 'faktor') {
            const r = produkt(a.paar, a.L), t = a.text.match(/\d*[nax][+−]\d+/)?.[0] ?? (a.bild.art === 'nurTerm' ? a.bild.zeilen[0].split(' = ')[0] : `${(a.bild as FaktorBild).A}${a.L}${(a.bild as FaktorBild).B < 0 ? '−' : '+'}${Math.abs((a.bild as FaktorBild).B)}`)
            expect(gleich(r, t), `${wo} ${r}`).toBe(true); expect(a.paar.g, wo).toBe(groesste(t))
            expect(faktorTipp(r, a.paar, a.L)).toBeNull(); expect(faktorTipp(r.replace('(', '*(').replace('−', '-'), a.paar, a.L)).toBeNull()
            expect(faktorTipp(t, a.paar, a.L)!.kurz).toBe(true)
            for (const x of [a.text, ...a.hinweise]) expect(x).not.toContain(r)
          }
          if (a.art === 'term') {
            const f = a.text.match(/Fläche (\S+) und ist (\d+) breit/), b = a.bild as FaktorBild, [t, g] = f ? [f[1], Number(f[2])] : [`${b.A}${b.L}+${b.B}`, b.breite as number]
            expect(gleich(`${g}(${a.richtig})`, t), wo).toBe(true)
            expect(laengeTipp(a.richtig, a.richtig, a.fallen, a.tipp)).toBeNull(); expect(a.fallen.length).toBeGreaterThanOrEqual(3)
            for (const [x, text] of a.fallen) { const y = laengeTipp(x, a.richtig, a.fallen, a.tipp); expect(y, `${wo} ${x}`).not.toBeNull(); expect(y!.kurz).toBeUndefined(); expect(text.split(' ')).not.toContain(a.richtig) }
          }
          if (a.art === 'ordnen') {
            const t = a.text.match(/aus (\S+) gemacht/)![1]
            expect(new Set(a.karten.map((k) => k.text)).size, wo).toBe(a.karten.length); expect(a.karten.length).toBeGreaterThanOrEqual(4)
            for (const k of a.karten) { const innen = k.text.match(/\((.*)\)/)![1]; expect(k.fach, `${wo} ${k.text}`).toBe(!gleich(k.text, t) ? 2 : groesste(innen) > 1 ? 1 : 0); expect(k.tipp).not.toMatch(/fertig|falsch/i) }
            expect([0, 1, 2].every((i) => a.karten.some((k) => k.fach === i))).toBe(true); expect(a.karten.filter((k) => k.fach === 0)).toHaveLength(1)
          }
          if (a.art === 'eigen') {
            const eins = eigenLoesung(a.g, a.L, a.minus), zwei = eigenLoesung(a.g, a.L, a.minus, [eins])
            expect(zwei).not.toBe(eins); for (const t of [eins, zwei]) { expect(groesste(t)).toBe(a.g); expect(eigenTipp(t, a.g, a.L, a.minus)).toBeNull() }
            expect(eigenTipp(eins, a.g, a.L, a.minus, [eins])!.kurz).toBe(true)
          }
          if (a.art === 'zahl') { expect(a.richtig, wo).toBe(groesste((a.bild as { zeilen: string[] }).zeilen[0])); expect(Object.keys(a.fallen).length).toBeGreaterThanOrEqual(2) }
        }
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrolleFormeln(niveau, kind).filter((k) => k.lernziel === ZIEL_FAKTOR)
        expect(l.map((k) => k.id)).toEqual(niveau === 'leicht' ? ['k1'] : ['k1', 'k2'])
        for (const t of l.flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          for (const x of [t.frage, ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) { expect(x).not.toContain('='); expect(x).not.toContain(t.richtig) }
          for (const f of t.fehler!) expect(termStimmt(f.antwort, t.richtig!), `${t.frage} ${f.antwort}`).toBe(false)
          const s = t.frage.match(/\d+[nax][+−]\d+|[nax][+−]\d+/)![0], g = Number(t.frage.match(/ist (\d+) breit/)?.[1])
          if (g) expect(gleich(`${g}(${t.richtig})`, s), t.frage).toBe(true)
          else { expect(gleich(t.richtig!, s), t.frage).toBe(true); expect(Number(t.richtig!.match(/^\d+/)![0]), t.frage).toBe(groesste(s)) }
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b', '2c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => formelnNiveau(niveau, klassenKind(klasse), seedsFuerPlatzFormeln(niveau, klasse, p))[0].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
        for (const id of niveau === 'leicht' ? ['k1'] : ['k1', 'k2']) expect(new Set(Array.from({ length: 30 }, (_, p) => JSON.stringify(kontrolleFormeln(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === id)!.teile.map((t) => t.frage)))).size, id).toBe(30)
      }
    })
  }
  it('Rückmeldung zum Term mit Klammer', () => {
    const p = { g: 6, a: 2, b: 3 }, t = (x: string) => faktorTipp(x, p, 'n')
    expect(t('6(2n+3)')).toBeNull(); expect(t('(3+2n)6')).toBeNull()
    expect(t('2(6n+9)')).toEqual({ text: NOCH_WEITER, kurz: true })
    expect(t('6(2n+18)')!.text).toContain('beide Teile geteilt'); expect(t('6(12n+3)')!.text).toContain('beide Teile geteilt')
    expect(t('6(2n−3)')!.text).toContain('Zeichen'); expect(t('5(2n+3)')!.text).toContain('Steckt die 5'); expect(t('6(2x+3)')!.text).toContain('heisst hier n'); expect(t('6(n+n+3)')!.kurz).toBe(true); expect(t('2n+3')!.kurz).toBe(true)
  })
  it('Rückmeldung zu erfundenen Termen', () => {
    const t = (x: string, m = false) => eigenTipp(x, 6, 'n', m)
    for (const x of ['12n+18', '6n+6', '18+12n', '30n+42']) expect(t(x), x).toBeNull()
    expect(t('12n−18', true)).toBeNull(); expect(t('12n+24')!.text).toContain('grössere Zahl'); expect(t('12n+9')!.text).toContain('nicht in 9'); expect(t('8n+12')!.text).toContain('nicht in 8n'); expect(t('6(2n+3)')!.kurz).toBe(true); expect(t('12n')!.kurz).toBe(true); expect(t('12n+18', true)!.kurz).toBe(true)
  })
})
