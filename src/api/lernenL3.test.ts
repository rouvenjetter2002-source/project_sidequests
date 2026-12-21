import { describe, expect, it } from 'vitest'
import { kontrolleL3, lektion3Niveau, seedsFuerPlatzL3, WAREN } from './lernenL3'
import { LEKTIONEN } from './lektionen'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
describe('Lektion 3 «Terme im Alltag», Schritt 1', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Aufbau, Sprache und Hinweise`, () => {
      for (let samen = 1; samen <= 60; samen++) {
        const seeds = Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`p${n}`, samen]))
        for (const st of lektion3Niveau(niveau, 'test', seeds)[0].stationen) {
          const { id, titel, lernziel, ...inhalt } = st
          expect([id, titel, lernziel].every(Boolean)).toBe(true)
          for (const t of JSON.stringify(inhalt).split('"')) expect(t, st.id).not.toMatch(/undefined|NaN|ß|\bn\s*⋅|⋅\s*n\b|\.\./)
        }
      }
    })
    it(`${niveau}: Lösungen aus den Texten nachgerechnet`, () => {
      for (let samen = 1; samen <= 60; samen++) {
        const seeds = Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`p${n}`, samen]))
        const [s1, s2, s3, s4, s5] = lektion3Niveau(niveau, 'test', seeds)[0].stationen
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
        const bz = s2.bezahlen!, pb = bz.ware.preis
        expect(bz.rede).toContain(`kauft an deinem Stand ${bz.kaeufe[0].anzahl} `); expect(bz.rede).toContain(`kostet ${pb} Franken`)
        for (const x of bz.kaeufe) {
          expect(x.soll).toBe(x.note ? x.note - x.anzahl * pb : x.anzahl * pb)
          expect(x.soll).toBeGreaterThan(0)
          if (x !== bz.kaeufe[0]) expect(x.text).toContain(` kauft ${x.anzahl} `)
          if (x.note) expect(x.text).toContain(`${x.note} Franken`)
        }
        const dp = s4.doppelt!
        expect(dp.frage.felder[0].richtig).toBe(2 * dp.a * dp.ware.preis)
        expect(dp.schaetzen.map((x) => x.faktor)).toEqual([2, 3])
        if (niveau === 'leicht') expect(dp.staende).toBeUndefined()
        else dp.staende!.preise.forEach(([x, y], i) => expect(y * dp.staende!.mengen[0] === x * dp.staende!.mengen[1], `${samen}: Stand ${i}`).toBe(i === dp.staende!.richtig))
        const zf = s5.zettelFehler!, pz = zf.ware.preis
        zf.zeilen.forEach((x, i) => expect(x.preis === x.anzahl * pz, `Zeile ${i}`).toBe(i !== zf.falsch))
        const fz = zf.zeilen[zf.falsch]
        expect(zf.frage.felder[0].richtig).toBe(fz.anzahl * pz)
        const wege: [RegExp, number][] = [[/mit \+/, fz.anzahl + pz], [/zu wenig/, (fz.anzahl - 1) * pz], [/zu viel/, (fz.anzahl + 1) * pz], [/doppelt/, 2 * fz.anzahl * pz]]
        /* Genau ein Grund erklärt die falsche Zahl */
        expect(zf.grund.antworten.map((g) => wege.find(([re]) => re.test(g))![1] === fz.preis)).toEqual(zf.grund.antworten.map((_, i) => i === zf.grund.richtig))
        expect(!!zf.frei).toBe(niveau === 'schwer')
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
