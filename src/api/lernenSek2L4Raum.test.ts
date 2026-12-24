import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { figurTipp, flaechenNiveau, kontrolleFlaechen, seedsFuerPlatzFlaechen, type FigurAufgabe } from './lernenSek2L4'
import { gleicheKiste, kisteBild, kisteLoesung, kisteTipp, KISTE_MAX, ZIEL_RAUM, ZWEI_KISTEN, type KoerperBild } from './lernenSek2L4Raum'
import { rechnungenStimmen } from './rechnungTest'
import { wertVon } from './termRechner'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
/** Unabhängig nachgezählt: jeden einzelnen Würfel, die Lücke an der Ecke ausgelassen */
function gezaehlt(k: KoerperBild, n: number, nur?: number): number {
  let z = 0
  k.teile.forEach((q, i) => {
    if (nur !== undefined && nur !== i) return
    for (let x = 0; x < n; x++) for (let t = 0; t < q.b; t++) for (let y = 0; y < q.h; y++) if (!(k.weg && x >= n - k.weg && t < k.weg && y >= q.h - k.weg)) z++
  })
  return z
}
const wert = (term: string, L: string, n: number) => wertVon(term.replaceAll(L, 'a'), { a: n, b: 0 })
const VERBOTEN = /undefined|NaN|ß|\*|·|-\d|\boben\b|\blinks\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|\b[01][nax]\b|\+−|−\+|[nax] ⋅|⋅ [nax]\b/
const worte = (a: FigurAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...(a.bild.art === 'angaben' ? a.bild.zeilen : []), ...(a.art === 'satz' ? [a.muster] : a.art === 'term' ? a.fallen.map((x) => x[1]) : a.art === 'zahl' ? [a.vor, a.nach, ...Object.values(a.fallen)] : a.art === 'wahl' ? [...a.antworten, ...a.tipps] : [])]
vi.setConfig({ testTimeout: 20000 })

describe('2. Sek, Lektion 4, Schritt 3: Rauminhalt', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu nachgezählt, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const alle = flaechenNiveau(niveau, kind)[2].stationen.map((s) => s.figur!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBe(niveau === 'schwer' ? 4 : 0)
        for (const st of alle) for (const a of st.aufgaben) {
          const b = a.bild, g = a.geloest, wo = `${kind} ${niveau} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); if (a.art !== 'satz') rechnungenStimmen(x) }
          for (const x of [...a.hinweise, a.tipp]) expect(x).not.toContain('=')
          for (const f of [b, g]) if (f?.art === 'koerper') {
            const [p, q] = f.teile; if (q && !f.neben) expect(q.b, wo).toBeLessThan(p.b)
            if (f.weg) expect(Math.min(p.b, p.h), wo).toBeGreaterThan(f.weg)
            const t = f.term?.match(/^Rauminhalt: (\d*[nax].*)$/)?.[1]; if (t) for (const n of [9, 13]) expect(wert(t, f.L, n), wo).toBe(gezaehlt(f, n))
          }
          if (a.art === 'term') {
            const f = g as KoerperBild, nur = { A: 0, B: 1 }[a.text.match(/Quader ([AB])\?/)?.[1] ?? '']
            for (const n of [9, 13]) expect(wert(a.richtig, f.L, n), `${wo} ${a.richtig}`).toBe(gezaehlt(f, n, nur))
            if (b.art === 'angaben') { const z = b.zeilen.join(' ').match(/\d+/g)!.map(Number); expect([f.teile[0].b, f.teile[0].h, f.weg]).toEqual(z) }
            expect(figurTipp(a.richtig, a.richtig, a.fallen, a.tipp), wo).toBeNull()
            expect(a.fallen.length, wo).toBeGreaterThanOrEqual(3)
            for (const [x] of a.fallen) expect(figurTipp(x, a.richtig, a.fallen, a.tipp)!.kurz, `${wo} ${x}`).toBeUndefined()
            for (const x of [a.text, a.tipp, ...a.hinweise, ...a.fallen.map((y) => y[1])]) expect(x.replace(/[.,:?]/g, '').split(' '), wo).not.toContain(a.richtig)
          }
          if (a.art === 'zahl') {
            const f = g as KoerperBild, n = Number(a.text.match(/= (\d+)\?/)?.[1]), v = Number(a.text.match(/ist (\d+)\. Wie lang/)?.[1])
            if (n) expect(a.richtig, wo).toBe(gezaehlt(f, n)); else expect(gezaehlt(f, a.richtig), wo).toBe(v)
            expect(a.fallen[a.richtig]).toBeUndefined(); expect(Object.keys(a.fallen).length, wo).toBeGreaterThanOrEqual(2)
          }
          if (a.art === 'fuellen') {
            expect(a.anzahl).toBeLessThanOrEqual((b as KoerperBild).n); expect(a.je).toBe(gezaehlt(b as KoerperBild, 1))
            expect(a.text).toContain(` ${gezaehlt(b as KoerperBild, a.anzahl)} Würfel`)
          }
          if (a.art === 'wahl') {
            const f = b as KoerperBild; expect(new Set(a.antworten).size, wo).toBe(4)
            /* Jede Zeile nachgerechnet: Nur die Rechnungen mit richtigem Rauminhalt am Schluss wären fehlerfrei */
            const letzte = a.antworten[3].match(/(\d*[nax](?:[+−]\d+)?)(?= Würfel|$)/)![1]
            expect(wert(letzte, f.L, 9), wo).not.toBe(gezaehlt(f, 9))
            a.tipps.forEach((t, i) => expect(t === '', wo).toBe(i === a.richtig))
            /* Erste falsche Zeile unabhängig gesucht */
            const [p, q] = f.teile, s = (z: number) => a.antworten[z].match(/= (\d+)/)?.[1]
            const stimmt = f.weg ? [s(0) === `${p.b * p.h}`, a.antworten[1].endsWith(` ${p.b * p.h}${f.L}`), s(2) === `${f.weg ** 3}`, false] : q ? [s(0) === `${p.b * p.h}`, s(1) === `${q.b * q.h}`, s(2) === `${p.b * p.h + q.b * q.h}`, false] : [true, s(1) === `${p.b * p.h}`, true, false]
            expect(stimmt.indexOf(false), wo).toBe(a.richtig)
          }
          if (a.art === 'kiste') {
            const eins = kisteLoesung(a.c, []), soll = Number(a.text.match(/(\d+)[nax]\b/)![1])
            for (const x of a.andere ? [eins, kisteLoesung(a.c, [eins])] : [eins]) { expect(x, wo).toBeDefined(); expect(kisteTipp(x, a.c, a.L)).toBeNull(); for (const n of [9, 13]) expect(gezaehlt(kisteBild(a.L, x, a.fest), n), wo).toBe(soll * n) }
          }
        }
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrolleFlaechen(niveau, kind)
        expect(l.map((k) => k.id)).toEqual(niveau === 'leicht' ? ['k1', 'k2', 'k3'] : ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8'])
        for (const t of l.filter((k) => k.lernziel === ZIEL_RAUM).flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          for (const x of [t.frage, ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) { expect(x).not.toContain('='); expect(x.replace(/\.$/, '').split(' '), t.frage).not.toContain(t.richtig) }
          for (const f of t.fehler!) expect(f.antwort).not.toBe(t.richtig)
          const z = (t.frage.replace(/\b[nax] = \d+/, '').match(/\d+/g) ?? []).map(Number), n = Number(t.frage.match(/[nax] = (\d+)/)?.[1])
          const zwei = /zwei Quadern/.test(t.frage), a = z[0] * z[1] + (zwei ? z[2] * z[3] : 0), c = /fehlt/.test(t.frage) ? z[2] ** 3 : 0
          if (/Wie hoch/.test(t.frage)) expect(z[0] * z[1] + z[2] * Number(t.richtig)).toBe(z[3])
          else if (/Wie lang/.test(t.frage)) expect(z[0] * z[1] * Number(t.richtig)).toBe(z[2])
          else if (n) expect(Number(t.richtig), t.frage).toBe(a * n - c)
          else expect(t.richtig, t.frage).toMatch(new RegExp(`^${a}[nax]${c ? `−${c}` : ''}$`))
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['2a', '2b', '2c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => flaechenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzFlaechen(niveau, klasse, p))[2].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
        for (const id of niveau === 'leicht' ? ['k3'] : ['k5', 'k6']) expect(new Set(Array.from({ length: 30 }, (_, p) => JSON.stringify(kontrolleFlaechen(niveau, klassenKind(klasse), 1, p, klasse).find((k) => k.id === id)!.teile.map((t) => t.frage)))).size, id).toBe(30)
      }
    })
  }
  it('Kiste gesucht: Es gibt immer zwei Kisten, und die Rückmeldung passt', () => {
    for (const c of ZWEI_KISTEN) { const eins = kisteLoesung(c, []), zwei = kisteLoesung(c, [eins]); expect(gleicheKiste(eins, zwei)).toBe(false); expect(Math.max(eins.b, eins.h, zwei.b, zwei.h)).toBeLessThanOrEqual(KISTE_MAX) }
    expect(kisteTipp({ b: 2, h: 2 }, 6, 'n')).toContain('zu wenig'); expect(kisteTipp({ b: 4, h: 2 }, 6, 'n')).toContain('zu viel'); expect(gleicheKiste({ b: 2, h: 3 }, { b: 3, h: 2 })).toBe(true)
  })
})
