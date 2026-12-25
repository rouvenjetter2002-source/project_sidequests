import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { kontrollePotenzen, potenzenNiveau, potText, seedsFuerPlatzPotenzen, type PotenzAufgabe } from './lernenSek3L1'
import { ergebnis, malTipp, paareLoesung, paareTipp, produkt, ZIEL_MAL } from './lernenSek3L1Mal'
import { rechnungenStimmen } from './rechnungTest'
import { termStimmt } from './termEingabe'
import { wertVon } from './termRechner'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
/** Hochzahlen ab 10 kennt der Rechner nicht: a¹² wird zu einer Kette */
const lang = (t: string) => t.replace(/a([⁰¹²³⁴⁵⁶⁷⁸⁹]{2,})/g, (_, h: string) => Array(Number([...h].map((z) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(z)).join(''))).fill('a').join('⋅'))
const wert = (term: string, n: number) => wertVon(lang(term.replace(/[nx]/g, 'a')), { a: n })
const gleich = (s: string, t: string) => [2, 3].every((n) => wert(s, n) === wert(t, n))
const VERBOTEN = /undefined|NaN|ß|\*|·|-\d|\boben\b|\blinks\b|\brechts\b|\d{4}|(?<!-)\bmal\b(?! )|\bplus\b|\bminus\b|(?<![\d.])[01][nax]\b|\+−|−\+/
const worte = (a: PotenzAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...(a.art === 'satz' ? [a.muster] : a.art === 'zahl' ? [a.vor, a.nach, ...Object.values(a.fallen)] : a.art === 'wahl' ? a.antworten.map((x) => x.tipp) : a.art === 'tabelle' ? a.zeilen.flatMap((z) => Object.values(z.tipp)) : [])]
const gleichungen = (x: string) => { for (const teil of x.split(/ und |, |: |\. /)) { const s = teil.split(' = ').map((t) => t.replace(/\.$/, '')); if (s.length > 1 && s.every((t) => Number.isFinite(wert(t, 3)))) for (let i = 1; i < s.length; i++) expect(gleich(s[0], s[i]), x).toBe(true) } }
vi.setConfig({ testTimeout: 30000 })

describe('3. Sek, Lektion 1, Schritt 2: Potenzen malnehmen', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu gerechnet, Sprache geprüft`, () => {
      const falscheZeilen = new Set<number>()
      for (const kind of KINDER) {
        const alle = potenzenNiveau(niveau, kind)[1].stationen.map((s) => s.potenz!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBe(niveau === 'schwer' ? 4 : 0)
        const b = alle[0].ketten!
        expect(b.p + b.q).not.toBe(b.p * b.q)
        for (const st of alle) st.aufgaben.forEach((a, nr) => {
          const wo = `${kind} ${niveau} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); if (a.art !== 'satz') { rechnungenStimmen(x); gleichungen(x) } }
          for (const x of [...a.hinweise, a.tipp]) expect(x, wo).not.toContain('=')
          if (a.art === 'haengen' || (a.art === 'potenz' && a.teile)) {
            const L = a.art === 'haengen' ? a.b : a.p.b, t = a.teile!, r = potText(ergebnis(L, t))
            expect(gleich(produkt(L, t), r), wo).toBe(true)
            if (a.art === 'potenz') expect(potText(a.p)).toBe(r)
            expect(malTipp(r, L, t), wo).toBeNull(); expect(malTipp(r.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/, (x) => `^${[...x].map((z) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(z)).join('')}`), L, t), wo).toBeNull()
            for (const x of [a.text, ...a.hinweise]) expect(x.split(/[ .?]/), wo).not.toContain(r)
            if (a.art === 'haengen') expect(t.reduce((s, x) => s + x.e + (x.k ? 1 : 0), 0), wo).toBeLessThanOrEqual(8)
            for (const f of [`${ergebnis(L, t).e}${L}`, produkt(L, t), potText({ ...ergebnis(L, t), e: ergebnis(L, t).e + 1 })]) { const x = malTipp(f, L, t); expect(x, wo + f).not.toBeNull(); expect(x!.text).not.toMatch(VERBOTEN); expect(x!.text).not.toContain(r) }
          }
          if (a.art === 'tabelle') for (const z of a.zeilen) { expect(gleich(z.rechnung, potText({ k: 1, b: a.b, e: z.e })), wo).toBe(true); if (z.kette) expect(gleich(z.kette, z.rechnung)).toBe(true); expect(z.tipp[z.e]).toBeUndefined() }
          if (a.art === 'tabelle') expect(new Set(a.zeilen.map((z) => z.rechnung)).size, wo).toBe(a.zeilen.length)
          if (a.art === 'wahl') {
            expect(a.antworten.length).toBeGreaterThanOrEqual(3); expect(new Set(a.antworten.map((x) => x.text)).size, wo).toBe(a.antworten.length)
            if (a.nummern) {
              /* Die erste Zeile, die nicht stimmt */
              const falsch = a.antworten.findIndex(({ text }) => { const s = text.split(' = '); return s.length < 2 || !gleich(s[0], s[1]) })
              expect(falsch, wo).toBe(a.richtig); falscheZeilen.add(falsch)
              expect(st.aufgaben[nr + 1].art).toBe('potenz')
            } else expect(a.antworten[a.richtig].text).toBe('Du zählst die Hochzahlen zusammen.')
          }
          if (a.art === 'paare') {
            const w = a.karten.map((k) => wert(k.text, 2)), l = paareLoesung(a.karten)
            expect(new Set(a.karten.map((k) => k.text)).size, wo).toBe(a.karten.length)
            a.karten.forEach((k, i) => expect(w[i], wo).toBe(2 ** k.e))
            expect(l).toHaveLength((a.karten.length - 1) / 2); expect(new Set(l.flat()).size).toBe(a.karten.length - 1)
            expect(new Set(w).size, wo).toBe((a.karten.length + 1) / 2)
            expect(paareTipp(l, a.karten, a.b)).toBeNull(); expect(paareTipp([[l[0][0], l[1][0]]], a.karten, a.b)).not.toBeNull()
          }
          if (a.art === 'zahl') { const m = a.text.match(/Setze [nax] = (\d+) ein und rechne (.+) aus/)!; expect(wert(m[2], Number(m[1])), wo).toBe(a.richtig) }
        })
      }
      expect(falscheZeilen.size).toBeGreaterThanOrEqual(2)
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrollePotenzen(niveau, kind).filter((k) => k.lernziel === ZIEL_MAL)
        expect(l.map((k) => k.id)).toEqual(niveau === 'leicht' ? ['k3'] : ['k3', 'k4'])
        for (const t of l.flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          for (const x of [t.frage, ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) { expect(x).not.toContain('='); expect(x.split(/[ .]/)).not.toContain(t.richtig) }
          if (t.art === 'term') {
            const s = t.frage.match(/: ([^.]+)\./)![1]
            expect(gleich(s, t.richtig!), t.frage).toBe(true); expect(termStimmt(t.richtig!.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/, (x) => `^${[...x].map((z) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(z)).join('')}`), t.richtig!), t.frage).toBe(true)
            for (const f of t.fehler!) expect(termStimmt(f.antwort, t.richtig!), `${t.frage} ${f.antwort}`).toBe(false)
          } else {
            const m = t.frage.match(/ist (.+) für [nax] = (\d+)/)!
            expect(wert(m[1], Number(m[2])), t.frage).toBe(Number(t.richtig)); for (const f of t.fehler!) expect(f.antwort).not.toBe(t.richtig)
          }
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['3a', '3b', '3c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => potenzenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzPotenzen(niveau, klasse, p))[1].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
      }
    })
  }
  it('Rückmeldung zum Ergebnis', () => {
    const t = (x: string) => malTipp(x, 'a', [{ e: 4 }, { e: 1 }]), z = (x: string) => malTipp(x, 'a', [{ k: 2, e: 2 }, { k: 5, e: 3 }]), g = (x: string) => malTipp(x, 'a', [{ e: 3 }, { e: 4 }])
    expect(t('a^5')).toBeNull(); expect(t('a^4')!.text).toContain('einzelne'); expect(t('5a')!.text).toContain('nicht +'); expect(t('x^5')!.text).toContain('heisst hier a'); expect(t('7')!.kurz).toBe(true)
    expect(z('10a^5')).toBeNull(); expect(z('7a^5')!.text).toContain('Welches Zeichen'); expect(z('a^5')!.text).toContain('Zahlen vor dem a')
    expect(g('a^7')).toBeNull(); expect(g('a⁷')).toBeNull(); expect(g('a^12')!.text).toContain('Schreibe die Ketten aus'); expect(g('2a^7')!.text).toContain('steht keine Zahl')
    expect(termStimmt('a^12', 'a¹²')).toBe(true); expect(termStimmt('a^1', 'a¹²')).toBe(false); expect(termStimmt('a^7', 'a⁷')).toBe(true); expect(termStimmt('a^4', 'a⁷')).toBe(false)
  })
})
