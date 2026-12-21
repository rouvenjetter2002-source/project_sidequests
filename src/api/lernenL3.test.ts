import { describe, expect, it } from 'vitest'
import { kontrolleL3, lektion3Niveau, seedsFuerPlatzL3, WAREN } from './lernenL3'
import { LEKTIONEN } from './lektionen'
import type { Regel } from './lernenL1'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const texte = (g: Regel) => [g.rede, g.auftrag, g.lob, g.bildText, ...g.aufgaben.flatMap((a) => [...a.teile, a.tipp, ...a.hinweise, a.auftragText ?? '', a.frei?.aufgabe ?? '', a.frei?.muster ?? '', a.frei?.vergleich ?? '', ...a.luecken.flatMap((l) => l.optionen ?? [])])]
/** Preis pro Stück aus der Tabelle (jede Zahl geteilt durch ihre Anzahl) */
const preisAus = (g: Regel) => {
  if (g.bild.art !== 'zahlen') throw new Error('keine Tabelle')
  const z = g.bild.reihen[0].zahlen
  const p = z[0]!
  z.forEach((x, i) => { if (x !== null) expect(x).toBe(p * (i + 1)) })
  return p
}

describe('Lektion 3 «Terme im Alltag», Schritt 1', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Aufbau, Sprache und Hinweise`, () => {
      for (let samen = 1; samen <= 60; samen++) {
        const seeds = Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`p${n}`, samen]))
        for (const st of lektion3Niveau(niveau, 'test', seeds)[0].stationen) {
          if (!st.regel) {
            for (const t of JSON.stringify(st.kasse ?? st.maschine).split('"')) expect(t, st.id).not.toMatch(/undefined|NaN|null null|ß|\bn\s*⋅|⋅\s*n\b|(?<!\d)1 Franken /)
            continue
          }
          const g = st.regel
          expect(g.aufgaben.length).toBeGreaterThanOrEqual(2)
          for (const t of texte(g)) {
            expect(t, st.id).not.toMatch(/undefined|NaN|ß|\bn\s*⋅|⋅\s*n\b|\.\.|(?<!\d)1 Franken /)
          }
          for (const a of g.aufgaben) {
            if (a.frei) continue
            expect(a.teile).toHaveLength(a.luecken.length + 1)
            expect(a.hinweise.length).toBeGreaterThanOrEqual(1)
            expect(a.luecken.filter((l) => l.art === 'wahl').length).toBeLessThanOrEqual(1)
            for (const l of a.luecken) {
              if (l.art === 'wahl') { expect(new Set(l.optionen).size, st.id).toBe(4); expect(l.optionen).toContain(l.richtig); expect(a.tipp).not.toContain(l.richtig) }
              if (l.art === 'zahl' && Number(l.richtig) > 15) for (const t of [a.tipp, ...a.hinweise]) expect(t.match(/\d+/g) ?? [], `${st.id}: ${t}`).not.toContain(l.richtig)
            }
          }
        }
      }
    })
    it(`${niveau}: Lösungen aus der Tabelle nachgerechnet`, () => {
      for (let samen = 1; samen <= 60; samen++) {
        const seeds = Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`p${n}`, samen]))
        const [s1, s2, s3, s4, s5] = lektion3Niveau(niveau, 'test', seeds)[0].stationen
        const [p2, p4, p5] = [s2, s4, s5].map((x) => x.regel!)
        const z = (g: Regel, i: number, j = 0) => Number(g.aufgaben[i].luecken[j].richtig)
        const n = (g: Regel, i: number, re: RegExp) => Number(re.exec(g.aufgaben[i].teile[0])![1])
        const k = s1.kasse!, pk = k.ware.preis
        expect(k.rede).toContain(`kostet ${pk} Franken`)
        expect(k.auftrag).toContain(`Lege ${k.anzahl} `)
        expect(k.legen.felder[0].richtig).toBe(k.anzahl * pk)
        expect(k.dazu.felder[0].richtig).toBe((k.anzahl + 1) * pk)
        const viele = Number(/bestellt (\d+)/.exec(k.fragen[0].text)![1])
        expect(k.fragen[0].felder.map((x) => x.richtig)).toEqual([viele, pk, viele * pk])
        if (k.fragen[1]) expect(k.fragen[1].felder[0].richtig * pk).toBe(Number(/Total ist (\d+)/.exec(k.fragen[1].text)![1]))
        const m = s3.maschine!
        for (const b of [m.bau, m.raetsel]) {
          expect(b.karten).toContain(String(b.preis)); expect(b.karten).toContain('n'); expect(new Set(b.karten).size).toBe(b.karten.length)
          expect(b.danach).toContain(`${b.preis}n`)
        }
        expect(m.bau.text).toContain(`kostet ${m.ware.preis} Franken`); expect(m.bau.preis).toBe(m.ware.preis); expect(m.raetsel.preis).not.toBe(m.bau.preis)
        expect(m.vorhersage.felder[0].richtig).toBe(m.vorhersage.n * m.ware.preis)
        for (const f of [k.legen, k.dazu, ...k.fragen, m.vorhersage]) for (const t of [f.tipp, ...f.hinweise]) expect(t.match(/\d+/g) ?? [], t).not.toContain(String(f.felder[f.felder.length - 1].richtig))
        let p = 0
        p = preisAus(p2)
        expect([z(p2, 0), z(p2, 0, 1)]).toEqual([p, p * n(p2, 0, /^(\d+)/)])
        const b = n(p2, 1, /^(\d+)/)
        expect([z(p2, 1), z(p2, 1, 1), z(p2, 1, 2)]).toEqual([b, p, b * p])
        p = preisAus(p4)
        const [, a, preis, d] = /^(\d+) .* kosten (\d+) Franken\. (\d+) /.exec(p4.aufgaben[0].teile[0])!.map(Number)
        expect(preis).toBe(a * p); expect(d).toBe(2 * a); expect(z(p4, 0)).toBe(d * p)
        p = preisAus(p5)
        expect(z(p5, 1)).toBe(p * n(p5, 1, /^(\d+)/))
        if (niveau === 'schwer') expect(p5.aufgaben[2].frei).toBeTruthy()
      }
    })
    it(`${niveau}: 30 Kinder einer Klasse haben in jeder Station und in der Lernkontrolle andere Aufgaben`, () => {
      for (const klasse of ['1a', '3c']) {
        const proStation: Record<string, Set<string>> = {}
        const kontrolle = new Set<string>()
        for (let platz = 0; platz < 30; platz++) {
          for (const st of lektion3Niveau(niveau, `klasse-${klasse}`, seedsFuerPlatzL3(niveau, klasse, platz))[0].stationen) (proStation[st.id] ??= new Set()).add(JSON.stringify(seedsFuerPlatzL3(niveau, klasse, platz)[st.id]))
          kontrolle.add(kontrolleL3(niveau, `k${platz}`, 1, platz, klasse)[0].teile[0].frage)
        }
        for (const [id, s] of Object.entries(proStation)) expect(s.size, `${klasse} ${id}`).toBe(30)
        expect(kontrolle.size, klasse).toBe(30)
      }
    })
    it(`${niveau}: Lernkontrolle nachgerechnet, drei Hinweise pro Frage`, () => {
      for (let i = 0; i < 60; i++) for (const k of kontrolleL3(niveau, `kind${i}`)) for (const t of k.teile) {
        expect(t.hinweise).toHaveLength(3)
        const x = (t.frage.match(/\d+/g) ?? []).map(Number)
        if (t.frage.includes('Wie viel kosten') && t.frage.includes('kostet')) expect(Number(t.richtig)).toBe(x[0] * x[1])
        else if (t.art === 'zahl') { expect(x[2]).toBe(2 * x[0]); expect(Number(t.richtig)).toBe(x[1] * 2) }
        else if (t.art === 'term') expect(t.richtig).toBe(`${x[0]}n`)
        else expect(t.antworten![Number(t.richtig)]).toMatch(/^der Preis für eine? /)
      }
    })
  }
  it('Preise passen zur Ware, und die Lektion ist noch «in Arbeit»', () => {
    for (const w of WAREN) expect(w.von).toBeLessThan(w.bis)
    expect(LEKTIONEN.find((l) => l.id === 'm6-5-terme-alltag')!.inArbeit).toBe(true)
  })
})
