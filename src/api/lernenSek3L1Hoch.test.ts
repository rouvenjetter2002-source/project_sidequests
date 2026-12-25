import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { kontrollePotenzen, pot, potenzenNiveau, potText, seedsFuerPlatzPotenzen, type PotenzAufgabe } from './lernenSek3L1'
import { hochTipp, klammer, packTeile, packTipp, packWert, stellTerm, stellTipp, stellWert, wegeLoesung, wegeTipp, wegText, wegWert, ZIEL_HOCH } from './lernenSek3L1Hoch'
import { rechnungenStimmen } from './rechnungTest'
import { termStimmt } from './termEingabe'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const HOCH = '⁰¹²³⁴⁵⁶⁷⁸⁹'
/** Unabhängig nachrechnen: aus «2a² ⋅ (a³)⁴» wird eine Rechnung mit grossen ganzen Zahlen */
function wert(term: string, n: number): bigint | null {
  const js = term.replace(/[anx]/g, 'v').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (h) => `**${[...h].map((z) => HOCH.indexOf(z)).join('')}n`).replace(/(?<!\*\*|\d)(\d+)(?!\d|n)/g, '$1n').replace(/(\d)n(?=[v(])/g, '$1n*').replace(/v/g, `${n}n`).replace(/⋅/g, '*')
  if (!/^[\dn*+() ]+$/.test(js)) return null
  try { return (0, eval)(js) as bigint } catch { return null }
}
const gleich = (s: string, t: string) => [2, 3].every((n) => { const w = wert(s, n); return w !== null && w === wert(t, n) })
const VERBOTEN = /undefined|NaN|ß|\*|·|\boben\b|\blinks\b|\brechts\b|\d{4}|(?<!-)\bmal\b|\bplus\b|\bminus\b|(?<![\d.])[01][nax]\b|(?<![¹²³⁴⁵⁶⁷⁸⁹])⁰/
const worte = (a: PotenzAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...(a.art === 'satz' ? [a.muster] : a.art === 'zahl' ? [a.vor, a.nach, ...Object.values(a.fallen)] : a.art === 'wahl' ? a.antworten.map((x) => x.tipp) : a.art === 'tabelle' ? a.zeilen.flatMap((z) => Object.values(z.tipp)) : a.art === 'felder' ? a.karten.map((x) => x.tipp) : [])]
/** Jede Gleichung im Text neu rechnen */
const gleichungen = (x: string, wo: string) => { for (const teil of x.split(/ und |, |: |\. /)) { const s = teil.split(' = ').map((t) => t.replace(/\.$/, '')); if (s.length > 1 && s.every((t) => wert(t, 3) !== null)) for (let i = 1; i < s.length; i++) expect(gleich(s[0], s[i]), `${wo}: ${x}`).toBe(true) } }
vi.setConfig({ testTimeout: 30000 })

describe('3. Sek, Lektion 1, Schritt 3: Potenz einer Potenz', () => {
  it('der Prüfrechner rechnet richtig', () => {
    expect(wert('(a²)³', 2)).toBe(64n); expect(wert('2a² ⋅ 5a³', 2)).toBe(320n); expect(wert('(2a²)³', 3)).toBe(5832n); expect(wert('a¹²', 2)).toBe(4096n); expect(wert('6a', 3)).toBe(18n); expect(wert('n ⋅ n⁴', 2)).toBe(32n)
  })
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu gerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const st4 = potenzenNiveau(niveau, kind)[2].stationen, alle = st4.map((s) => s.potenz!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBe(niveau === 'schwer' ? 4 : 0)
        const b = alle[0].pack!
        expect(b.p + b.n).not.toBe(b.p * b.n)
        for (const st of alle) for (const a of st.aufgaben) {
          const wo = `${kind} ${niveau} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); if (a.art !== 'satz') { rechnungenStimmen(x.replaceAll("'", '')); gleichungen(x.replaceAll("'", ''), wo) } }
          for (const x of [...a.hinweise, a.tipp]) expect(x, wo).not.toContain('=')
          if (a.art === 'packen' || (a.art === 'potenz' && a.pack)) {
            const L = a.art === 'packen' ? a.b : a.p.b, p = a.pack!, r = potText(packWert(L, p))
            expect(gleich(klammer(L, p), r), wo).toBe(true)
            expect(hochTipp(r, L, p), wo).toBeNull()
            if (a.art === 'potenz') expect(potText(a.p)).toBe(r)
            if (niveau === 'leicht') expect(p.teil.e * p.n, wo).toBeLessThanOrEqual(6)
            for (const x of [a.text, ...a.hinweise]) expect(x.split(/[ .?]/), wo).not.toContain(r)
            for (const f of [pot(L, p.teil.e + p.n + (p.teil.e + p.n === p.teil.e * p.n ? 1 : 0)), `${p.teil.e * p.n}${L}`, pot(L, p.teil.e), potText({ ...packWert(L, p), k: packWert(L, p).k + 1 }), ...(p.teil.k ? [potText({ ...packWert(L, p), k: p.teil.k * p.n + (p.teil.k * p.n === p.teil.k ** p.n ? 1 : 0) })] : [])]) { const x = hochTipp(f, L, p); expect(x, wo + f).not.toBeNull(); expect(x!.text).not.toMatch(VERBOTEN); expect(x!.text.split(/[ .]/)).not.toContain(r) }
            if (a.art === 'packen') {
              expect(new Set(a.vorrat.map((t) => `${t.k}|${t.e}`)).size, wo).toBe(3)
              expect(packTipp(packTeile(p), L, p)).toBeNull(); expect(packTipp(packTeile(p).slice(1), L, p)).toContain('zu wenige'); expect(packTipp([...packTeile(p), p.teil], L, p)).toContain('zu viele')
              for (const t of a.vorrat) if (t !== p.teil) expect(packTipp(Array(p.n).fill(t), L, p)).toContain('Inhalt')
              expect(a.vorrat).toContain(p.teil)
            }
          }
          if (a.art === 'potenz' && a.teile) expect(gleich(a.text.match(/Schreibe (.+) als/)![1], potText(a.p)), wo).toBe(true)
          if (a.art === 'felder') for (const k of a.karten) expect(k.fach, wo).toBe(k.text.includes('(') ? 1 : 0)
          if (a.art === 'felder') expect(new Set(a.karten.map((k) => k.text)).size, wo).toBe(a.karten.length)
          if (a.art === 'tabelle') for (const z of a.zeilen) { expect(gleich(z.rechnung, pot(a.b, z.e)), wo).toBe(true); if (z.kette) expect(gleich(z.kette, z.rechnung), wo).toBe(true); expect(z.tipp[z.e]).toBeUndefined(); if (niveau === 'leicht') expect(z.e).toBeLessThanOrEqual(6) }
          if (a.art === 'wahl') {
            const ziel = a.bild.art === 'titel' ? a.bild.zeilen[0] : ''
            expect(a.antworten.map((x) => gleich(x.text, ziel)), wo).toEqual(a.antworten.map((_, i) => i === a.richtig))
            expect(new Set(a.antworten.map((x) => x.text)).size, wo).toBe(4)
          }
          if (a.art === 'stellen') {
            const s = a.stellen, z = potText(stellWert(s, s.richtig))
            expect(s.richtig, wo).toBeLessThanOrEqual(s.max); expect(s.richtig).toBeGreaterThan(1)
            for (let v = 1; v <= s.max; v++) {
              expect(gleich(stellTerm(s, v), potText(stellWert(s, v))), wo).toBe(true); expect(gleich(stellTerm(s, v), z), wo).toBe(v === s.richtig)
              const t = stellTipp(s, v); if (v === s.richtig) expect(t).toBeNull(); else { expect(t).toMatch(v < s.richtig ? /zu wenig|noch mehr/ : /zu viel/); expect(t).not.toMatch(VERBOTEN) }
            }
          }
          if (a.art === 'wege') { const l = wegeLoesung(a.ziel); expect(l).toHaveLength(3); expect(wegeTipp(l, a.b, a.ziel)).toBeNull(); for (const w of l) { expect(gleich(wegText(a.b, w), pot(a.b, a.ziel))).toBe(true); expect(a.formen).toContain(w.form) } }
          if (a.art === 'zahl') { const m = a.text.match(/Setze [nax] = (\d+) ein\. Wie viel ist (.+)\?/)!; expect(Number(wert(m[2], Number(m[1]))), wo).toBe(a.richtig); expect(a.richtig).toBeLessThan(10000) }
        }
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrollePotenzen(niveau, kind).filter((k) => k.lernziel === ZIEL_HOCH)
        expect(l.map((k) => k.id)).toEqual(niveau === 'leicht' ? ['k5'] : ['k5', 'k6'])
        for (const t of l.flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          expect(new Set(t.fehler!.map((f) => f.antwort)).size, t.frage).toBe(t.fehler!.length)
          for (const x of [t.frage, ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) { expect(x).not.toContain('='); expect(x.split(/[ .]/), t.frage).not.toContain(t.richtig) }
          if (t.art === 'term') {
            expect(gleich(t.frage.match(/: ([^.]+)\./)![1], t.richtig!), t.frage).toBe(true)
            for (const f of t.fehler!) expect(termStimmt(f.antwort, t.richtig!), `${t.frage} ${f.antwort}`).toBe(false)
          } else {
            const [li, re] = t.frage.split('? ')[1].concat(t.frage.split('? ')[2] ? `? ${t.frage.split('? ')[2]}` : '').split(' = '), ein = (x: string) => li.replace(/ hoch \?/, [...x].map((z) => HOCH[Number(z)]).join(''))
            expect(gleich(ein(t.richtig!), re), t.frage).toBe(true); for (const f of t.fehler!) expect(gleich(ein(f.antwort), re), t.frage).toBe(false)
          }
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['3a', '3b', '3c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => potenzenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzPotenzen(niveau, klasse, p))[2].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
      }
    })
  }
  it('Rückmeldungen', () => {
    const p = { teil: { e: 2 }, n: 3 }, q = { teil: { k: 2, e: 2 }, n: 3 }, t = (x: string) => hochTipp(x, 'a', p)
    expect(t('a^6')).toBeNull(); expect(t('a^5')!.text).toBe('Es sind 3 gleiche Päckchen. Wie viele a liegen in jedem?'); expect(t('6a')!.text).toContain('nicht +'); expect(t('a^2')!.text).toContain('einzigen Päckchen'); expect(t('x^6')!.text).toContain('heisst hier a'); expect(t('6')!.kurz).toBe(true)
    expect(hochTipp('8a^6', 'a', q)).toBeNull(); expect(hochTipp('2a^6', 'a', q)!.text).toContain('auch eine 2'); expect(hochTipp('6a^6', 'a', q)!.text).toContain('nicht +')
    const w = (form: 0 | 1 | 2, ...z: number[]) => ({ form, z: z.map(String) })
    expect(wegWert(w(1, 3, 4))).toBe(12); expect(wegWert(w(2, 3, 4, 5))).toBe(12)
    expect(wegeTipp([w(0, 5, 7), w(0, 7, 5), w(1, 3, 4)], 'a', 12)).toContain('gleich'); expect(wegeTipp([w(0, 5, 7), w(0, 8, 4), w(0, 1, 11)], 'a', 12)).toContain('Klammer')
    expect(wegeTipp([w(0, 5, 7), w(1, 5, 7), w(1, 3, 4)], 'a', 12)).toBe('(a⁵)⁷ ist a³⁵, nicht a¹².'); expect(wegeTipp([w(1, 12, 1), w(0, 5, 7), w(1, 3, 4)], 'a', 12)).toContain('ab 2'); expect(wegeTipp([w(1, 4, 3), w(0, 5, 7), w(1, 3, 4)], 'a', 12)).toBeNull(); expect(wegeTipp([w(0, 0, 12), w(0, 5, 7), w(1, 3, 4)], 'a', 12)).toContain('ab 1')
  })
})
