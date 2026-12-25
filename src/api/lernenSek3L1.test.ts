import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { bauenTipp, kettenLoesung, kettenWert, kontrollePotenzen, lesePotenz, potenzenNiveau, potenzTipp, potText, reiheTipp, RUNDEN, seedsFuerPlatzPotenzen, ZIEL_HOCHZAHL, type PotenzAufgabe } from './lernenSek3L1'
import { rechnungenStimmen } from './rechnungTest'
import { termStimmt } from './termEingabe'
import { wertVon } from './termRechner'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const wert = (term: string, n: number) => wertVon(term.replace(/[nx]/g, 'a'), { a: n })
const gleich = (s: string, t: string) => [2, 3, 5].every((n) => wert(s, n) === wert(t, n))
const VERBOTEN = /undefined|NaN|ß|\*|·|-\d|\boben\b|\blinks\b|\brechts\b|\d{4}|(?<!-)\bmal\b|\bplus\b|\bminus\b|(?<![\d.])[01][nax]\b|\+−|−\+|\d ⋅ [nax] Kinder/
const worte = (a: PotenzAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...(a.art === 'satz' ? [a.muster] : a.art === 'zahl' ? [a.vor, a.nach, ...Object.values(a.fallen)] : a.art === 'felder' ? a.karten.flatMap((k) => [k.text, k.tipp]) : a.art === 'werte' ? a.karten.flatMap((k) => Object.values(k.fallen)) : [])]
/** Alle Gleichungen mit Buchstaben nachrechnen */
const gleichungen = (x: string) => { for (const teil of x.split(/ und |, |: |\. /)) { const s = teil.split(' = ').map((t) => t.replace(/\.$/, '')); if (s.length > 1 && s.every((t) => Number.isFinite(wert(t, 3)))) for (let i = 1; i < s.length; i++) expect(gleich(s[0], s[i]), x).toBe(true) } }
vi.setConfig({ testTimeout: 20000 })

describe('3. Sek, Lektion 1, Schritt 1: Hochzahlen verstehen', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu gerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const alle = potenzenNiveau(niveau, kind)[0].stationen.map((s) => s.potenz!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBe(niveau === 'schwer' ? 4 : 0)
        for (const st of alle) for (const a of st.aufgaben) {
          const wo = `${kind} ${niveau} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); if (a.art !== 'satz') { rechnungenStimmen(x); gleichungen(x) } }
          for (const x of [...a.hinweise, a.tipp]) expect(x, wo).not.toContain('=')
          if (a.art === 'runde') { const b = a.bild.art === 'nachricht' ? a.bild.b : 0; expect(a.text).toContain(`bekommen ${b ** a.ziel} Kinder`); expect(a.ziel).toBeGreaterThan(1); expect(a.ziel).toBeLessThanOrEqual(a.max); expect(a.max).toBe(RUNDEN[b]) }
          if (a.art === 'potenz') {
            const r = potText(a.p)
            expect(potenzTipp(r, a.p), wo).toBeNull(); expect(potenzTipp(`${a.p.k === 1 ? '' : a.p.k}${a.p.b}^${a.p.e}`, a.p)).toBeNull()
            for (const x of [a.text, ...a.hinweise]) expect(x).not.toContain(r)
            if (a.bild.art === 'nachricht') { expect(a.p.b).toBe(String(a.bild.b)); expect(a.text).toContain(`Runde ${a.p.e} `) }
            else if (a.bild.art === 'kette' && a.bild.teile.length > 2 || a.text.startsWith('Schreibe die Kette')) expect(gleich((a.bild as { teile: string[] }).teile.join('⋅'), r), wo).toBe(true)
            else expect(a.text, wo).toContain(`in der ${a.p.e}. Runde`)
          }
          if (a.art === 'bauen') {
            const l = kettenLoesung(a.p, a.ziel)
            expect(gleich(l.join('⋅'), a.ziel), wo).toBe(true); expect(l.every((t) => a.vorrat.includes(t)), wo).toBe(true); expect(l.length).toBeLessThanOrEqual(8)
            expect(bauenTipp(l, '⋅', a.p, a.ziel)).toBeNull(); expect(bauenTipp(l, '+', a.p, a.ziel)).not.toBeNull(); expect(bauenTipp(l.slice(1), '⋅', a.p, a.ziel)).not.toBeNull()
            expect(kettenWert(l, a.p.b)).toEqual({ k: a.p.k, e: a.p.e }); expect(new Set(a.vorrat).size).toBe(a.vorrat.length)
          }
          if (a.art === 'felder') {
            expect(new Set(a.karten.map((k) => k.text)).size, wo).toBe(a.karten.length); expect([0, 1].map((i) => a.karten.filter((k) => k.fach === i).length)).toEqual([a.karten.length / 2, a.karten.length / 2])
            for (const k of a.karten) if (!/ /.test(k.text.replaceAll(' ⋅ ', ''))) expect(gleich(k.text, a.faecher[k.fach]), k.text).toBe(true)
          }
          if (a.art === 'werte') { const w = Number([st.rede, ...st.aufgaben.map((x) => `${x.rede ?? ''} ${x.text}`)].join(' ').match(/[nax] = (\d+)/)?.[1] ?? 0); for (const k of a.karten) { expect(k.richtig, `${wo} ${k.text}`).toBe(wert(k.text, w)); expect(k.fallen[k.richtig]).toBeUndefined(); expect(Object.keys(k.fallen).length).toBeGreaterThanOrEqual(2) } }
          if (a.art === 'reihe') { const l = a.karten.map((k) => k.wert); expect(new Set(l).size, wo).toBe(l.length); const i = l.map((_, k) => k).sort((x, y) => l[x] - l[y]); expect(reiheTipp(i, a.karten)).toBeNull(); expect(reiheTipp([...i].reverse(), a.karten)).not.toBeNull() }
          if (a.art === 'zahl') {
            const m = a.text.match(/Setze [nax] = (\d+) ein\. Wie viel ist (.+)\?/), h = a.text.match(/gehört zu (\d+), damit (\d+)/), g = a.text.match(/sind (\S+) und (\S+) gleich gross/)
            if (m) expect(wert(m[2], Number(m[1])), wo).toBe(a.richtig)
            if (h) expect(Number(h[1]) ** a.richtig, wo).toBe(Number(h[2]))
            if (g) { expect(wert(g[1], a.richtig), wo).toBe(wert(g[2], a.richtig)); expect(a.richtig).toBeGreaterThan(1) }
            if (a.bild.art === 'nachricht') expect(a.richtig).toBe(a.bild.b ** 3)
            expect(m || h || g || a.bild.art === 'nachricht' || a.richtig === 10, wo).toBeTruthy()
          }
        }
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrollePotenzen(niveau, kind).filter((k) => k.lernziel === ZIEL_HOCHZAHL)
        expect(l.map((k) => k.id)).toEqual(niveau === 'leicht' ? ['k1'] : ['k1', 'k2'])
        for (const t of l.flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          for (const x of [t.frage, ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) { expect(x).not.toContain('='); expect(x.split(/[ .]/)).not.toContain(t.richtig) }
          if (t.art === 'term') {
            const s = t.frage.match(/möglich: ([^.]+)\./)![1]
            expect(gleich(s, t.richtig!), t.frage).toBe(true); expect(termStimmt(t.richtig!.replace(/[²³⁴⁵⁶]/, (x) => `^${'⁰¹²³⁴⁵⁶'.indexOf(x)}`), t.richtig!)).toBe(true)
            for (const f of t.fehler!) expect(termStimmt(f.antwort, t.richtig!), `${t.frage} ${f.antwort}`).toBe(false)
          } else {
            const m = t.frage.match(/ist (\S+) für [nax] = (\d+)/), p = t.frage.match(/ist (\S+)\?/), n = t.frage.match(/an (\d) Kinder.*in der (\d)\. Runde/)
            expect(m ? wert(m[1], Number(m[2])) : n ? Number(n[1]) ** Number(n[2]) : wert(p![1], 0), t.frage).toBe(Number(t.richtig))
            for (const f of t.fehler!) expect(f.antwort).not.toBe(t.richtig)
          }
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['3a', '3b', '3c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => potenzenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzPotenzen(niveau, klasse, p))[0].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
      }
    })
  }
  it('Rückmeldung zur Potenz', () => {
    const t = (x: string) => potenzTipp(x, { k: 1, b: 'a', e: 4 })
    expect(t('a^4')).toBeNull(); expect(t('a⁴')).toBeNull(); expect(t('1a^4')).toBeNull()
    expect(t('aaaa')!.kurz).toBe(true); expect(t('4a')!.text).toContain('a+a+a+a'); expect(t('a^3')!.text).toContain('Zähle'); expect(t('x^4')!.text).toContain('heisst hier a'); expect(t('2a^4')!.text).toContain('keine Zahl')
    const z = (x: string) => potenzTipp(x, { k: 1, b: '3', e: 4 })
    expect(z('3^4')).toBeNull(); expect(z('81')!.kurz).toBe(true); expect(z('4^3')!.text).toContain('vertauscht'); expect(z('3^5')!.text).toContain('Zähle')
    expect(lesePotenz('5n^12')).toEqual({ k: 5, b: 'n', e: 12 })
  })
  it('Rückmeldung zur gelegten Kette', () => {
    const drei = { k: 2, b: 'a', e: 3 }, klammer = { k: 4, b: 'a', e: 2 }
    expect(bauenTipp(['a', '2', 'a', 'a'], '⋅', drei, '2a³')).toBeNull(); expect(bauenTipp(['2', 'a', '2', 'a'], '⋅', klammer, '(2a)²')).toBeNull()
    expect(bauenTipp(['2', 'a', 'a'], '⋅', klammer, '(2a)²')).toContain('ganze Klammer'); expect(bauenTipp(['2', 'a', '2', 'a', 'a'], '⋅', drei, '2a³')).toContain('nur zum a')
    expect(bauenTipp(['a', '4'], '⋅', { k: 1, b: 'a', e: 4 }, 'a⁴')).toContain('keine Karte')
  })
})
