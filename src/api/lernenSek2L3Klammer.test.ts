import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { buchstabenNiveau, kontrolleBuchstaben, seedsFuerPlatzBuchstaben, type TermAufgabe, type TermStation } from './lernenSek2L3'
import { aufgeloest, klammerTerm, klammerTipp, kurzTerm, MERKE_4, ZIEL_KLAMMER, type Block } from './lernenSek2L3Klammer'
import { rechnungenStimmen } from './rechnungTest'
import { termStimmt } from './termEingabe'
import { wertVon } from './termRechner'

const NIVEAUS = ['mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const stationen = (n: (typeof NIVEAUS)[number], kind: string): TermStation[] => buchstabenNiveau(n, kind)[3].stationen.map((s) => s.term!)
/** Unabhängig nachgerechnet mit dem Term-Rechner der Erklärungen */
const wert = (term: string, a: number, b: number) => wertVon(term, { a, b })
const PROBEN: [number, number][] = [[1, 2], [2, 1], [7, 3], [4, 11]]
const gleich = (x: string, y: string) => PROBEN.every(([a, b]) => wert(x, a, b) === wert(y, a, b))
const nrn = (t: string) => (t.match(/\d+/g) ?? []).map(Number)
const worte = (a: TermAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...(a.art === 'wahl' ? [...a.antworten, ...a.tipps] : a.art === 'satz' ? [a.muster] : a.art === 'ordnen' || a.art === 'dreher' ? a.tipps : [])]
const VERBOTEN = /undefined|NaN|ß|\*|·|-\d|\boben\b|\blinks\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|\d ⋅ [ab(]|\b[01][ab(]|\+−|−\+|\(\)/

vi.setConfig({ testTimeout: 20000 })

describe('Klammern auflösen', () => {
  const l: Block[] = [{ k: 2, z: [2, 1, 0], kl: true }, { k: -1, z: [1, -1, 0], kl: true }]
  it('Terme wie in der Beschreibung', () => {
    expect([klammerTerm(l), aufgeloest(l), kurzTerm(l)]).toEqual(['2(2a+b)−(a−b)', '4a+2b−a+b', '3a+3b'])
  })
  it('Rückmeldung passt zum Fehler', () => {
    const f = { klammer: l, richtig: '3a+3b', stufe: 'kurz' as const }
    expect(klammerTipp(f, '3a+3b')).toBeNull()
    expect(klammerTipp(f, '4a+2b−a+b')!.kurz).toBe(true)
    expect(klammerTipp(f, '2(2a+b)−(a−b)')!.kurz).toBe(true)
    expect(klammerTipp({ ...f, stufe: 'auf', richtig: '4a+2b−a+b' }, '4a+2b−a+b')).toBeNull()
    expect(klammerTipp(f, '3a+2b')!.text).toContain('auch für den zweiten')
    expect(klammerTipp(f, '3a+b')!.text).toContain('zweiten Zeichen')
    expect(klammerTipp(f, '5a+b')!.text).toContain('geht er weg')
    expect(klammerTipp(f, '6ab')!.text).toContain('verschiedene Zahlen')
    expect(klammerTipp(f, '9a+3b')!.text).toContain('Teile mit a')
    expect(klammerTipp({ klammer: [l[0]], richtig: '4a+2b', stufe: 'auf', packung: true }, '4a+b')!.text).toContain('jeder Packung')
  })
})

describe('2. Sek, Lektion 3, Schritt 4: Klammern', () => {
  it('leicht hat diesen Schritt nicht', () => expect(buchstabenNiveau('leicht', 'kind1')).toHaveLength(3))
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu nachgerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const alle = stationen(niveau, kind)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBeGreaterThanOrEqual(niveau === 'schwer' ? 3 : 0)
        for (const x of MERKE_4) expect(x).not.toMatch(VERBOTEN)
        for (const st of alle) for (const a of st.aufgaben) {
          const b = a.bild, g = a.geloest, wo = `${kind} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); if (a.art !== 'satz') rechnungenStimmen(x) }
          for (const x of [...a.hinweise, a.tipp]) expect(x).not.toContain('=')
          if (b.art === 'packungen' && !b.geld) {
            const p = b.innen.filter((x) => x === 'a').length, q = b.innen.length - p
            expect(gleich(b.term!, `${b.anzahl * p}a+${b.anzahl * q}b`)).toBe(true)
            if (a.art === 'seiten') expect(a.richtig).toEqual([b.anzahl * p, b.anzahl * q])
            if (g?.art === 'packungen' && g.term!.includes('=')) { const [x, y] = g.term!.split(' = '); expect(gleich(x, y)).toBe(true) }
          }
          if (a.art === 'term' && 'klammer' in a.frage) {
            const f = a.frage, t = klammerTerm(f.klammer)
            expect(gleich(t, f.richtig), `${t} = ${f.richtig}`).toBe(true); expect(f.richtig).not.toMatch(/[()]|^−/); expect(f.richtig.length, f.richtig).toBeLessThanOrEqual(14)
            expect(klammerTipp(f, f.richtig)).toBeNull(); expect(klammerTipp(f, '99a+99b')?.kurz).toBeUndefined()
            if (f.stufe === 'kurz') expect(termStimmt(f.richtig, f.richtig)).toBe(true)
            for (const x of [a.text, ...a.hinweise, b.art === 'zeilen' ? [b.term, ...b.zeilen].join(' ') : b.art === 'packungen' ? b.term! : '']) expect(x.replace(/[.,:?]/g, '').split(' '), wo).not.toContain(f.richtig)
            if (g?.art === 'zeilen') for (const z of g.zeilen) expect(gleich(z.replace('= ', ''), t), z).toBe(true)
          }
          if (a.art === 'dreher' && b.art === 'dreher') {
            expect(gleich(b.teile.map((t, i) => (i ? a.richtig[i - 1] : '') + t).join(''), b.term), b.term).toBe(true)
            expect(a.richtig).toHaveLength(b.teile.length - 1); expect(a.tipps).toHaveLength(a.richtig.length)
          }
          if (a.art === 'seiten' && b.art === 'zeilen') { const [x, y] = nrn(b.wert); expect(a.richtig).toEqual([wert(a.seiten[0], x, y), wert(a.seiten[1], x, y)]); expect(a.richtig[0]).toBe(a.richtig[1]); expect(a.richtig[0]).toBeGreaterThan(0) }
          if (a.art === 'ordnen' && b.art === 'paare') {
            expect(new Set(a.karten).size).toBe(a.karten.length); expect(a.karten).toHaveLength(b.schritte.length + 1)
            b.schritte.forEach((s, i) => a.karten.forEach((k, j) => expect(gleich(s, k), `${s} ${k}`).toBe(j === a.richtig[i])))
          }
          if (a.art === 'wahl' && b.art === 'zeilen') { expect(new Set(a.antworten).size).toBe(4); a.antworten.forEach((t, k) => expect(gleich(t, b.term), `${t} ${b.term}`).toBe(k === a.richtig)); a.tipps.forEach((t, k) => expect(!t).toBe(k === a.richtig)) }
          if (a.art === 'finde' && b.art === 'zeilen') {
            const z = b.zeilen.map((x) => x.replace('= ', ''))
            expect(z.findIndex((x, i) => i > 0 && !gleich(x, z[i - 1])), z.join(' | ')).toBe(a.falsch)
            if (a.falsch === 1) expect(gleich(z[1], z[2])).toBe(true)
          }
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b', '2c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => buchstabenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzBuchstaben(niveau, klasse, p))[3].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
        for (const id of ['k7', 'k8']) expect(new Set(Array.from({ length: 30 }, (_, p) => JSON.stringify(kontrolleBuchstaben(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === id)!.teile.map((t) => t.frage)))).size, id).toBe(30)
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrolleBuchstaben(niveau, kind)
        expect(l.map((k) => k.id)).toEqual(['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8'])
        for (const t of l.filter((k) => k.lernziel === ZIEL_KLAMMER).flatMap((k) => k.teile)) {
          const richtig = String(t.richtig)
          expect(gleich(t.frage.split(': ')[1], richtig), t.frage).toBe(true); expect(termStimmt(richtig, richtig)).toBe(true); expect(richtig).not.toMatch(/^−/)
          expect(t.hinweise).toHaveLength(3)
          for (const x of [t.frage, ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) expect(x.split(/[ .]/)).not.toContain(richtig)
          expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          for (const f of t.fehler!) expect(termStimmt(f.antwort, richtig), `${t.frage} ${f.antwort}`).toBe(false)
        }
      }
    })
  }
})
