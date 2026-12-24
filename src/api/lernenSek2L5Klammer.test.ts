import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { flaechenTerm, langeSumme, malText, vierTeile, type FelderBild } from './felder'
import { formelnNiveau, kontrolleFormeln, seedsFuerPlatzFormeln } from './lernenSek2L5'
import { bildBeiSeiten, flaechenFehler, flaechenTipp, klammernTipp, leseKlammern, produktTipp, produktVon, term, zahlenTipp, ZIEL_KLAMMERN, type FelderAufgabe, type FelderBilder } from './lernenSek2L5Klammer'
import { rechnungenStimmen } from './rechnungTest'
import { termStimmt } from './termEingabe'
import { istKurzerTerm } from './termPruefen'
import { termWert } from './termWert'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const W = (t: string, n: number) => termWert(t.replace(/\)\(/g, ')*(').replace(/[ax]/g, 'n'), n)
/** Gleich für mehrere Zahlen, also derselbe Term */
const gleich = (x: string, y: string) => [0, 1, 2, 5, 11, 20].every((n) => W(x, n) === W(y, n))
const VERBOTEN = /undefined|NaN|ß|\*|·|-\d|\boben\b|\bunten\b|\blinks\b|\brechts\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|(?<![\d.])[01][nax]\b|\+−|−\+|[nax] ⋅|⋅ [nax]\b|n ⋅/
const bildTexte = (b?: FelderBilder): string[] => (!b ? [] : b.art === 'nurTerm' ? b.zeilen : b.art === 'felder' ? [b.term ?? '', b.wert ?? '', ...(b.felder ?? [])] : [])
const worte = (a: FelderAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...bildTexte(a.bild), ...bildTexte(a.geloest), ...(a.art === 'satz' ? [a.muster] : a.art === 'zahl' ? [a.vor, a.nach, ...Object.values(a.fallen)] : a.art === 'legen' || a.art === 'zuordnen' ? a.karten.map((k) => k.tipp) : [])]
/** Volle Felder geben zusammen die ganze Fläche */
function bildStimmt(b: FelderBilder | undefined, wo: string) {
  if (b?.art === 'felder' && b.felder?.every((x) => x && x !== '?')) expect(gleich(b.felder.map((x) => `(${x})`).join('+'), malText(b.L, b.p, b.q)), wo).toBe(true)
  for (const t of bildTexte(b)) if (/^\S+ = \S+$/.test(t) && /\(/.test(t)) { const [x, y] = t.split(' = '); expect(gleich(x, y), `${wo} ${t}`).toBe(true) }
}
vi.setConfig({ testTimeout: 30000 })

describe('2. Sek, Lektion 5, Schritt 2: Klammer mal Klammer', () => {
  it('Felder und Terme passen zusammen, auch mit Minus', () => {
    for (let p = -9; p <= 9; p++) for (let q = -9; q <= 9; q++) if (p && q) {
      const k = malText('n', p, q)
      expect(gleich(flaechenTerm('n', p, q), k), k).toBe(true); expect(gleich(langeSumme('n', p, q), k), k).toBe(true)
      for (const [i, x] of vierTeile('n', p, q).entries()) expect(produktVon({ L: 'n', p, q }, i % 2, i > 1 ? 1 : 0)).toBe(x)
    }
  })
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu gerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const alle = formelnNiveau(niveau, kind)[1].stationen.map((s) => s.felder!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBe(niveau === 'schwer' ? 4 : 0)
        for (const st of alle) for (const a of st.aufgaben) {
          const wo = `${kind} ${niveau} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); if (a.art !== 'satz') rechnungenStimmen(x) }
          for (const x of [...a.hinweise, a.tipp]) expect(x, wo).not.toContain('=')
          if (a.art !== 'satz') expect(a.hinweise.length, wo).toBeGreaterThanOrEqual(2)
          if (niveau !== 'schwer') expect(JSON.stringify([a.text, a.bild, a.geloest, a.danach])).not.toContain('−')
          bildStimmt(a.bild, wo); bildStimmt(a.geloest, wo)
          if (a.art === 'legen') {
            const v = vierTeile(a.L, a.p, a.q)
            expect(new Set(a.karten.map((k) => k.text)).size, wo).toBe(a.karten.length); expect(a.karten.length).toBe(niveau === 'leicht' ? 4 : a.q < 0 ? 6 : 5)
            for (const k of a.karten) expect(k.ziel, wo).toBe(v.indexOf(k.text))
          }
          if (a.art === 'verbinden') for (const i of [0, 1]) for (const j of [0, 1]) {
            const r = produktVon(a, i, j)
            expect(produktTipp(r, a, i, j)).toBeNull(); expect(produktTipp(r.replace('²', '^2').replace('−', '-'), a, i, j)).toBeNull()
            if (i + j) expect(produktTipp(r.startsWith('−') ? r.slice(1) : `−${r}`, a, i, j)).toContain('Zeichen')
          }
          if (a.art === 'zuordnen' && a.bild.art === 'rechtecke') {
            const L = a.bild.L
            expect(new Set(a.karten.map((k) => k.text)).size, wo).toBe(4); expect(a.bild.liste).toHaveLength(3)
            for (const k of a.karten) expect(a.bild.liste.map(([p, q]) => gleich(k.text, malText(L, p, q))).indexOf(true), `${wo} ${k.text}`).toBe(k.ziel)
          }
          if (a.art === 'seiten') {
            const passt: string[] = []
            for (let p = a.minus ? -9 : 1; p <= 12; p++) for (let q = a.minus ? -9 : 1; q <= 12; q++) if (p && q && !zahlenTipp(p, q, a)) { passt.push([p, q].sort().join()); expect(gleich(malText('n', p, q), term(a).replace(/[ax]/g, 'n'))).toBe(true) }
            expect(new Set(passt).size, wo).toBe(1); expect(!!a.minus).toBe(a.p * a.q < 0)
            expect(a.text).toContain(term(a)); expect(bildBeiSeiten(a.bild as FelderBild, a.p, a.q).wert).toBe(`Jetzt: ${term(a)}`)
          }
          if (a.art === 'flaeche') {
            expect(flaechenTipp(term(a), a)).toBeNull(); expect(flaechenTipp(term(a).replace('²', '^2').replaceAll('−', '-'), a)).toBeNull(); expect(flaechenTipp(langeSumme(a.L, a.p, a.q), a)!.kurz).toBe(true); expect(flaechenTipp(malText(a.L, a.p, a.q), a)!.kurz).toBe(true)
            const l = flaechenFehler(a)
            expect(l.length).toBeGreaterThanOrEqual(3)
            for (const [x, t] of l) { expect(gleich(x, term(a)), `${wo} ${x}`).toBe(false); expect(flaechenTipp(x, a), `${wo} ${x}`).toEqual({ text: t }); expect(t).not.toContain(term(a)) }
            for (const x of [a.text, ...a.hinweise, ...bildTexte(a.bild)]) expect(x, wo).not.toContain(term(a))
          }
          if (a.art === 'klammern') { expect(klammernTipp(malText(a.L, a.p, a.q), a)).toBeNull(); expect(klammernTipp(malText(a.L, a.q, a.p).replaceAll('−', '-'), a)).toBeNull(); expect(klammernTipp(malText(a.L, -a.p, -a.q), a)!.text).toContain('Zeichen'); for (const x of [a.text, ...a.hinweise]) expect(x).not.toContain('(') }
          if (a.art === 'zahl') {
            const n = Number(a.text.match(/= (\d+)\?/)?.[1])
            if (n) { const m = /ist (\S+) lang und (\S+) breit/.exec(a.text)!; expect(W(m[1], n) * W(m[2], n), wo).toBe(a.richtig); expect(W(m[2], n)).toBeGreaterThan(0) } else { const b = a.bild as FelderBild; expect(gleich(`(${b.L}+${b.p})(${b.L}+${a.richtig})`, b.term!.replace('Fläche: ', '')), wo).toBe(true) }
            expect(Object.keys(a.fallen).length).toBeGreaterThanOrEqual(2); expect(a.fallen[a.richtig]).toBeUndefined()
          }
        }
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrolleFormeln(niveau, kind).filter((k) => k.lernziel === ZIEL_KLAMMERN)
        expect(l.map((k) => k.id)).toEqual(niveau === 'leicht' ? ['k2'] : ['k3', 'k4'])
        for (const t of l.flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          for (const x of [t.frage, ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) { expect(x).not.toContain('='); if (t.art === 'term') expect(x).not.toContain(t.richtig) }
          for (const f of t.fehler!) expect(termStimmt(f.antwort, t.richtig!), `${t.frage} ${f.antwort}`).toBe(false)
          if (t.art === 'term') { expect(istKurzerTerm(t.richtig!), t.richtig).toBe(true); expect(istKurzerTerm('n²+3n+2n+6')).toBe(false) }
          if (t.art === 'term') expect(gleich(t.richtig!, /\([^)]+\)\([^)]+\)/.exec(t.frage)![0]), t.frage).toBe(true)
          else if (t.frage.includes('__')) { const m = /Fläche (\S+)\. Es ist (\S+) lang und ([nax])\+__/.exec(t.frage)!; expect(gleich(`(${m[2]})(${m[3]}+${t.richtig})`, m[1]), t.frage).toBe(true) }
          else { const m = /ist (\S+) lang und (\S+) breit.*= (\d+)\?/.exec(t.frage)!; expect(W(m[1], Number(m[3])) * W(m[2], Number(m[3])), t.frage).toBe(Number(t.richtig)); expect(W(m[2], Number(m[3]))).toBeGreaterThan(0) }
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b', '2c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => formelnNiveau(niveau, klassenKind(klasse), seedsFuerPlatzFormeln(niveau, klasse, p))[1].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
        for (const id of niveau === 'leicht' ? ['k2'] : ['k3', 'k4']) expect(new Set(Array.from({ length: 30 }, (_, p) => JSON.stringify(kontrolleFormeln(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === id)!.teile.map((t) => t.frage)))).size, id).toBe(30)
      }
    })
  }
  it('Rückmeldung zur Fläche und zu den Klammern', () => {
    const z = { L: 'n', p: 5, q: -2 }, t = (x: string) => flaechenTipp(x, z), k = (x: string) => klammernTipp(x, z)
    expect(t('n^2+3n-10')).toBeNull(); expect(t('nn+3n-10')).toBeNull(); expect(t('-10+3n+n²')).toBeNull()
    expect(t('n²-10')!.text).toContain('zwei Felder'); expect(t('n²+3n+10')!.text).toContain('letzten Zahl'); expect(t('n²+7n-10')!.text).toContain('abgezogen'); expect(t('x²+3x-10')!.text).toContain('heisst hier n'); expect(t('2n+3n-10')!.text).toContain('grosse Feld'); expect(t('hallo(')).not.toBeNull()
    expect(k('(n+5)(n-2)')).toBeNull(); expect(k('(n-2)(n+5)')).toBeNull(); expect(k('(n-5)(n+2)')!.text).toContain('Zeichen'); expect(k('(n+10)(n-1)')!.text).toContain('stimmt'); expect(k('(2n+5)(n-2)')!.kurz).toBe(true); expect(k('n²+3n-10')!.kurz).toBe(true)
    expect(leseKlammern('(n+3)^2')).toEqual({ p: 3, q: 3, rein: true })
  })
})
