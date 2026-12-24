import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { buchstabenNiveau, kontrolleBuchstaben, seedsFuerPlatzBuchstaben, type TermAufgabe, type TermStation } from './lernenSek2L3'
import { einsetzenZwei, korbTerm, PREIS_MAX, preisLoesungen, REGAL, termTipp, HEFT_STIFT, ZIEL_ZWEI, type KorbBild } from './lernenSek2L3Zwei'
import { ohneMarken, rechne } from './rechenZeilen'
import { rechnungenStimmen } from './rechnungTest'
import { termStimmt } from './termEingabe'
import { wertVon } from './termRechner'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const stationen = (n: (typeof NIVEAUS)[number], kind: string): TermStation[] => buchstabenNiveau(n, kind)[1].stationen.map((s) => s.term!)
const nrn = (t: string) => (t.match(/\d+/g) ?? []).map(Number)
/** Unabhängig nachgerechnet mit dem Term-Rechner der Erklärungen */
const wert = (term: string, a: number, b: number) => wertVon(term, { a, b })
const PROBEN: [number, number][] = [[1, 2], [2, 1], [7, 3], [4, 11]]
const gleich = (x: string, y: string) => PROBEN.every(([a, b]) => wert(x, a, b) === wert(y, a, b))
const tipps = (a: TermAufgabe): string[] => a.art === 'zahl' ? Object.values(a.fallen) : a.art === 'wahl' || a.art === 'ordnen' ? a.tipps : a.art === 'term' && 'rest' in a.frage && a.frage.rest ? [a.frage.rest] : []
const saetze = (a: TermAufgabe) => a.bild.art === 'saetze' ? a.bild.schritte : []
const worte = (a: TermAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...tipps(a), ...saetze(a), ...(a.art === 'wahl' ? a.antworten : a.art === 'satz' ? [a.muster] : [])]
const VERBOTEN = /undefined|NaN|ß|\*|·|-\d|\boben\b|\blinks\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|\d ⋅ [ab]\b|\b1 (Hefte|Stifte|Kerzen|Poster|Pizzas|Getränke|Sandwiches|Tickets|Mützen)|\b1[ab]\b/
/** Der Term zu einem Satz, unabhängig aus den Wörtern gelesen */
function ausSatz(satz: string, viele: [string, string]): string {
  const [x, y] = viele.map((v) => { const m = satz.match(new RegExp(`(\\d+) ${v}`)); return m ? Number(m[1]) : 0 })
  if (satz.includes('teurer')) return `${y}b−a`
  if (satz.includes('Paket')) return `${nrn(satz)[0]}(a+${y}b)`
  const t = [x ? `${x}a` : '', y ? `${y}b` : ''].filter(Boolean).join('+')
  if (satz.startsWith('Rückgeld')) return `${nrn(satz)[0]}−${x}a−${y}b`
  if (satz.includes('Rabatt')) return `${t}−${nrn(satz).at(-1)}`
  return t
}

vi.setConfig({ testTimeout: 20000 })

describe('Terme mit zwei Buchstaben', () => {
  it('Einsetzen und Korb-Term', () => {
    expect(einsetzenZwei('3a+2b', 4, 5)).toBe('3 ⋅ [4] + 2 ⋅ [5]')
    expect(einsetzenZwei('50−a−2b', 4, 5)).toBe('50 − [4] − 2 ⋅ [5]')
    expect(einsetzenZwei('2(3a+b)', 4, 5)).toBe('2 ⋅ (3 ⋅ [4] + [5])')
    expect([korbTerm(0, 0), korbTerm(1, 0), korbTerm(3, 1)]).toEqual(['', 'a', '3a+b'])
  })
  it('Rückmeldung zum Term passt zum Fehler', () => {
    const f = { richtig: '3a+2b', waren: HEFT_STIFT }
    expect(termTipp(f, '5ab').text).toContain('mit einem einzigen Preis')
    expect(termTipp(f, '2a+3b').text).toContain('Preisschilder')
    expect(termTipp(f, '4a+2b').text).toContain('Hefte')
    expect(termTipp(f, '3a+5b').text).toContain('Stifte')
    expect(termTipp(f, '3a+2b+1').text).toContain('keine Zahl ohne')
    expect(termTipp(f, '3x').text).toContain('mit a und b')
    expect(termTipp(f, 'a+2a+2b').kurz).toBe(true)
    expect(termStimmt('2b+3a', f.richtig)).toBe(true)
  })
})

describe('2. Sek, Lektion 3, Schritt 2: Zwei Buchstaben', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu nachgerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const alle = stationen(niveau, kind)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBeGreaterThanOrEqual(niveau === 'schwer' ? 3 : 0)
        for (const st of alle) for (const a of st.aufgaben) {
          const b = a.bild, wo = `${kind} ${a.text}`, k = (b.art === 'korb' ? b : undefined) as KorbBild | undefined
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); rechnungenStimmen(x) }
          for (const x of [...a.hinweise, a.tipp]) expect(x).not.toContain('=')
          if (niveau === 'leicht') { expect(['korb', 'saetze']).toContain(b.art); expect(JSON.stringify(st)).not.toMatch(/\d−|Rabatt|Rückgeld/) }
          if (k) expect(Math.max(...k.korb)).toBeLessThanOrEqual(REGAL)
          if (a.art === 'legen') {
            expect(Math.min(...a.ziel)).toBeGreaterThan(0); expect(Math.max(...a.ziel)).toBeLessThanOrEqual(REGAL)
            const g = a.geloest as KorbBild; expect(g.korb).toEqual(a.ziel); expect(gleich(g.term!, `${a.ziel[0]}a+${a.ziel[1]}b`)).toBe(true)
            if (a.live) expect([a.text.includes(`${a.ziel[0]} Hefte`), a.text.includes(`${a.ziel[1]} Stifte`)]).toEqual([true, true])
            else { expect(gleich(k!.term!, g.term!)).toBe(true); expect(a.text).toContain(k!.term!) }
          }
          if (a.art === 'term') {
            const [p, q] = k!.korb, z = k!.zusatz ? nrn(k!.zusatz)[0] : 0
            const soll = k!.zusatz?.startsWith('Rabatt') ? `${p}a+${q}b−${z}` : k!.zusatz ? `${z}−${p}a−${q}b` : `${p}a+${q}b`
            expect(gleich(a.frage.richtig, soll), wo).toBe(true); expect(k!.term).toBeUndefined(); expect(a.frage.richtig.length).toBeLessThanOrEqual(14)
            expect(termStimmt(a.frage.richtig, a.frage.richtig)).toBe(true)
            for (const x of [...a.hinweise, a.text, a.rede ?? '']) expect(x).not.toContain(a.frage.richtig)
          }
          if (a.art === 'kette') {
            const [x, y] = k!.preise as [number, number], w = wert(k!.term!, x, y)
            expect(a.start).toBe(k!.term)
            for (const z of a.zeilen) expect(rechne(ohneMarken(z.text)), `${wo} ${z.text}`).toBe(w)
            expect(a.zeilen.at(-1)!.text).toBe(`[${w}]`); expect(w).toBeGreaterThan(0); expect(w).toBeLessThan(200)
          }
          if (a.art === 'ordnen' && b.art === 'saetze') {
            expect(a.karten).toHaveLength(a.richtig.length + 1); expect(new Set(a.karten).size).toBe(a.karten.length)
            const viele: [string, string] = [b.waren[0].viele, b.waren[1].viele]
            b.schritte.forEach((s, i) => { expect(gleich(a.karten[a.richtig[i]], ausSatz(s, viele)), `${s} ${a.karten[a.richtig[i]]}`).toBe(true); expect(a.karten.filter((c) => gleich(c, ausSatz(s, viele)))).toHaveLength(1) })
          }
          if (a.art === 'preise') {
            const l = preisLoesungen(k!.korb[0], k!.korb[1], a.betrag)
            expect(l.length).toBeGreaterThanOrEqual(3); expect(k!.korb[0]).not.toBe(k!.korb[1])
            for (const [x, y] of l) { expect(k!.korb[0] * x + k!.korb[1] * y).toBe(a.betrag); expect(Math.max(x, y)).toBeLessThanOrEqual(PREIS_MAX) }
          }
          if (a.art === 'wahl') {
            expect(a.antworten).toHaveLength(4); expect(new Set(a.antworten).size, wo).toBe(4); expect(a.tipps.filter(Boolean)).toHaveLength(3); expect(a.tipps[a.richtig]).toBe('')
            if (a.text.includes('vertauscht')) expect(a.antworten.map((t) => PROBEN.every(([x, y]) => wert(t, x, y) === wert(t, y, x)))).toEqual(a.antworten.map((_, i) => i === a.richtig))
          }
          if (a.art === 'zahl') {
            expect(Object.keys(a.fallen), wo).not.toContain(String(a.richtig)); expect(a.richtig).toBeGreaterThan(0)
            const betrag = k!.term!.includes('=') ? nrn(k!.term!).at(-1)! : 0
            if (a.text.includes('Lösungen')) expect(a.richtig).toBe(preisLoesungen(k!.korb[0], k!.korb[1], betrag).length)
            else if (betrag) expect(k!.korb[0] * (k!.preise![0] as number) + k!.korb[1] * a.richtig).toBe(betrag)
            else expect(a.richtig, wo).toBe(wert(k!.term!, ...(k!.preise as [number, number])))
            for (const x of [...a.hinweise, a.tipp, ...tipps(a)]) if (a.richtig > 9) expect(nrn(x), `${wo} ${x}`).not.toContain(a.richtig)
          }
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b', '2c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => buchstabenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzBuchstaben(niveau, klasse, p))[1].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
        for (const id of niveau === 'leicht' ? ['k3'] : ['k3', 'k4']) expect(new Set(Array.from({ length: 30 }, (_, p) => JSON.stringify(kontrolleBuchstaben(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === id)!.teile.map((t) => t.frage)))).size, id).toBe(30)
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrolleBuchstaben(niveau, kind).filter((k) => k.lernziel === ZIEL_ZWEI)
        expect(l).toHaveLength(niveau === 'leicht' ? 1 : 2)
        for (const t of l.flatMap((k) => k.teile)) {
          if (t.art === 'zahl') {
            const [, term, a, b] = t.frage.match(/Berechne (\S+) für a = (\d+) und b = (\d+)/)!
            expect(Number(t.richtig), t.frage).toBe(wert(term, Number(a), Number(b))); expect(Number(t.richtig)).toBeGreaterThan(0)
            if (Number(t.richtig) > 9) for (const h of t.hinweise!) expect(nrn(h), `${t.frage} ${h}`).not.toContain(Number(t.richtig))
          } else {
            /* Zuerst die gekaufte Menge, dann Rabatt oder Geld */
            const z = nrn(t.frage), soll = t.frage.includes('Rabatt') ? `${z[0]}a+${z[1]}b−${z[2]}` : t.frage.includes('Rückgeld') ? `${z[2]}−${z[0]}a−${z[1]}b` : `${z[0]}a+${z[1]}b`
            expect(t.richtig, t.frage).toBe(soll)
            for (const q of t.fehler!) expect(termStimmt(q.antwort, t.richtig), q.antwort).toBe(false)
            for (const h of t.hinweise!) expect(h).not.toContain(t.richtig)
          }
          expect(new Set(t.hinweise).size).toBe(3)
          expect((t.fehler ?? []).map((q) => q.antwort)).not.toContain(t.richtig)
          for (const x of [t.frage, ...t.hinweise!, ...(t.fehler ?? []).map((q) => q.text)]) expect(x).not.toMatch(VERBOTEN)
        }
      }
    })
  }
})
