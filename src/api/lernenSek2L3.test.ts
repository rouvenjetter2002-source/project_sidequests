import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { buchstabenNiveau, klammerLoesungen, kontrolleBuchstaben, mitKlammern, seedsFuerPlatzBuchstaben, VORRAT, type TermAufgabe, type TermStation } from './lernenSek2L3'
import { einsetzen, naechsteZeile, ohneMarken, rechenZeilen, rechne } from './rechenZeilen'
import { rechnungenStimmen } from './rechnungTest'
import { termWert } from './termPruefen'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const stationen = (n: (typeof NIVEAUS)[number], kind: string): TermStation[] => buchstabenNiveau(n, kind)[0].stationen.map((s) => s.term!)
/** Unabhängig nachgerechnet: termWert kennt nur n */
const wert = (term: string, n: number) => termWert(term.replaceAll('a', 'n').replaceAll(' ', ''), n)!
const nrn = (t: string) => (t.match(/\d+/g) ?? []).map(Number)
const tipps = (a: TermAufgabe): string[] => a.art === 'zahl' || a.art === 'fuellen' ? Object.values(a.fallen) : a.art === 'wahl' || a.art === 'ordnen' ? a.tipps : []
const worte = (a: TermAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...tipps(a), ...(a.art === 'wahl' ? a.antworten : a.art === 'ordnen' ? a.karten : a.art === 'satz' ? [a.muster] : [])]
const fuerN = (a: TermAufgabe) => { const b = a.bild; return 'wert' in b && b.wert ? nrn(b.wert)[0] : NaN }

vi.setConfig({ testTimeout: 20000 })

describe('Rechnungen Zeile für Zeile', () => {
  it('Klammer, dann ⋅, dann + und − der Reihe nach', () => {
    const l = (t: string) => rechenZeilen(t).map((z) => z.text)
    expect(l('2 + 2 ⋅ (3 + 1)')).toEqual(['2 + 2 ⋅ [4]', '2 + [8]', '[10]'])
    expect(l('40 − 3 ⋅ (2 ⋅ 5 + 1)')).toEqual(['40 − 3 ⋅ ([10] + 1)', '40 − 3 ⋅ [11]', '40 − [33]', '[7]'])
    expect(l('5 ⋅ 4 + 2 ⋅ (4 + 3)')).toEqual(['5 ⋅ 4 + 2 ⋅ [7]', '[20] + [14]', '[34]'])
    expect(l('20 − 8 + 5')).toEqual(['[17]'])
    expect(naechsteZeile('17')).toBeNull()
    expect(rechne('(2 + 3) ⋅ (4 + 1)')).toBe(25)
  })
  it('Zahl einsetzen schreibt jedes ⋅ aus', () => {
    expect(einsetzen('2+2(n+1)', 3)).toBe('2 + 2 ⋅ (3 + 1)')
    expect(einsetzen('5a+2(a+3)', 4)).toBe('5 ⋅ 4 + 2 ⋅ (4 + 3)')
  })
  it('Klammern um die gewählten Zeichen', () => {
    const s = ['2', '+', '3', '⋅', '4', '+', '1']
    expect(mitKlammern(s, [5])).toBe('2 + 3 ⋅ (4 + 1)')
    expect(mitKlammern(s, [1, 5])).toBe('(2 + 3) ⋅ (4 + 1)')
    expect(mitKlammern(s, [3, 5])).toBe('2 + (3 ⋅ 4 + 1)')
  })
})

describe('2. Sek, Lektion 3, Schritt 1: Reihenfolge beachten', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu nachgerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const alle = stationen(niveau, kind)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBeGreaterThanOrEqual(niveau === 'schwer' ? 3 : 0)
        for (const st of alle) for (const a of st.aufgaben) {
          const b = a.bild, wo = `${kind} ${a.text}`, n = fuerN(a)
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x).not.toMatch(/undefined|NaN|ß|\*|·|-\d|\boben\b|\blinks\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|\d ⋅ n\b/); rechnungenStimmen(x) }
          for (const x of [...a.hinweise, a.tipp]) expect(x.replace(/n = \d+/g, '')).not.toContain('=')
          if (b.art === 'murmeln' && b.term) {
            /* Das Bild zeigt genau den Term */
            const imBild = (m: number) => b.teile.reduce((s, t) => s + (t.art === 'lose' ? (t.weg ? -t.zahl : t.zahl) : t.anzahl * wert(t.text, m)), 0)
            for (const m of [1, 4, 7]) expect(imBild(m), wo).toBe(wert(b.term, m))
            for (const t of b.teile) if (t.art === 'sack' && t.innen) { expect(t.innen[0]).toBe(n); expect(t.innen[0] + t.innen[1]).toBe(wert(t.text, n)); expect(wert(t.text, n)).toBeLessThanOrEqual(VORRAT) }
          }
          if (a.art === 'fuellen' && b.art === 'murmeln') { const s = b.teile[1]; expect(a.richtig).toBe(wert(s.art === 'sack' ? s.text : '', n)); expect(a.richtig).toBeLessThan(VORRAT); expect(Object.keys(a.fallen)).not.toContain(String(a.richtig)) }
          if (a.art === 'kette') {
            const term = b.art === 'murmeln' || b.art === 'ablauf' ? b.term! : ''
            expect(a.start).toBe(einsetzen(term, n)); expect(Number(nrn(a.zeilen.at(-1)!.text)[0]), wo).toBe(wert(term, n))
            for (const z of a.zeilen) { expect(z.text).not.toContain('−['); expect(rechne(ohneMarken(z.text))).toBe(wert(term, n)) }
            expect(Math.max(...a.zeilen.flatMap((z) => nrn(z.text)))).toBeLessThan(100)
          }
          if (a.art === 'ordnen') {
            expect(a.karten).toHaveLength(a.richtig.length + 1); expect(new Set(a.karten).size).toBe(a.karten.length)
            /* Die Schritte nacheinander ausgeführt geben den Wert des Terms */
            const term = b.art === 'ablauf' ? b.term : ''
            for (const m of [3, 5]) {
              const namen = a.richtig.map((k) => a.karten[k])
              let w = NaN
              for (const s of namen) { const z = nrn(s)[0]; w = s === 'Klammer ausrechnen' ? wert(term.match(/\([^)]+\)/)![0], m) : /^\d+n aus/.test(s) ? z * m : s.startsWith('⋅') ? w * z : s.endsWith('dazuzählen') ? w + z : s.startsWith('von') ? z - w : w - z }
              expect(w, `${wo} ${term}`).toBe(wert(term, m))
            }
          }
          if (a.art === 'finde' && b.art === 'zeilen') {
            const w = b.zeilen.map((z) => rechne(z.includes('n') ? einsetzen(z, n) : z.replace('= ', '')))
            /* Bis zum Fehler stimmt jede Zeile, danach keine mehr */
            w.forEach((x, i) => expect(x === wert(b.term, n), `${wo} ${b.zeilen.join(' ')}`).toBe(i < a.falsch))
            expect(b.zeilen.length).toBeLessThanOrEqual(4); expect(b.zeilen.length).toBeGreaterThanOrEqual(3)
          }
          if (a.art === 'klammern' && b.art === 'klammern') {
            const l = klammerLoesungen(b)
            expect(l).toContainEqual(a.loesung); expect(b.ziel).toBeGreaterThan(0); expect(b.ziel).toBeLessThan(100)
            expect(l.some((x) => !x.length), `${wo} ${b.stuecke.join(' ')}`).toBe(!a.loesung.length)
          }
          if (a.art === 'wahl') {
            expect(a.antworten).toHaveLength(4); expect(new Set(a.antworten).size).toBe(4); expect(a.tipps.filter(Boolean)).toHaveLength(3); expect(a.tipps[a.richtig]).toBe('')
            for (const t of a.tipps) { const z = t.match(/irgendwo eine (\d+)/); if (z && b.art === 'zeilen') expect(b.zeilen.flatMap(nrn), `${wo} ${t}`).not.toContain(Number(z[1])) }
            if (a.text.startsWith('Welcher Term gibt')) expect(a.antworten.map((t) => wert(t, n) === nrn(a.text)[0])).toEqual(a.antworten.map((_, i) => i === a.richtig))
            if (a.text.startsWith('Welcher Term passt') && a.geloest?.art === 'murmeln') { const t = a.geloest.term!; expect(a.antworten[a.richtig]).toBe(t); expect(a.antworten.filter((x) => [1, 4, 6].every((m) => wert(x, m) === wert(t, m)))).toHaveLength(1) }
          }
          if (a.art === 'zahl') {
            expect(Object.keys(a.fallen), wo).not.toContain(String(a.richtig)); expect(a.richtig).toBeGreaterThan(0)
            if (b.art === 'zeilen') { const t = b.term.split(' und '); expect(a.richtig, wo).toBe(t.length === 2 ? wert(t[0], n) - wert(t[1], n) : wert(b.term, n)) }
            else if (b.art === 'murmeln') { const v = b.teile.reduce((s, t) => s + (t.art === 'sack' ? t.anzahl * wert(t.text, n) : a.text.includes('einzelnen') ? t.zahl : 0), 0); expect(a.richtig, wo).toBe(v) }
            for (const x of [...a.hinweise, a.tipp, ...tipps(a)]) if (a.richtig > 9) expect(nrn(x), `${wo} ${x}`).not.toContain(a.richtig)
          }
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b', '2c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => buchstabenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzBuchstaben(niveau, klasse, p))[0].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
        for (const id of niveau === 'leicht' ? ['k1'] : ['k1', 'k2']) expect(new Set(Array.from({ length: 30 }, (_, p) => JSON.stringify(kontrolleBuchstaben(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === id)!.teile.map((t) => t.frage)))).size, id).toBe(30)
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) for (const t of kontrolleBuchstaben(niveau, kind).filter((k) => ['k1', 'k2'].includes(k.id)).flatMap((k) => k.teile)) {
        const term = t.frage.match(/[\d()+−na]*\d[na(][\d()+−na]*/)![0], n = nrn(t.frage.match(/[na] = \d+/)![0])[0]
        expect(Number(t.richtig), t.frage).toBe(wert(term, n)); expect(Number(t.richtig)).toBeGreaterThan(0)
        const kommt = t.frage.match(/kommt auf (\d+)/); if (kommt) { expect(kommt[1]).not.toBe(t.richtig); expect(t.fehler!.map((q) => q.antwort)).toContain(kommt[1]) }
        expect(new Set(t.hinweise).size).toBe(3)
        for (const h of t.hinweise!) { expect(h).not.toContain('='); if (Number(t.richtig) > 9) expect(nrn(h), `${t.frage} ${h}`).not.toContain(Number(t.richtig)) }
        expect((t.fehler ?? []).map((q) => q.antwort)).not.toContain(t.richtig)
        for (const x of [t.frage, ...t.hinweise!, ...(t.fehler ?? []).map((q) => q.text)]) expect(x).not.toMatch(/undefined|NaN|ß|\d{4}|\bmal\b|-\d/)
      }
    })
  }
})
