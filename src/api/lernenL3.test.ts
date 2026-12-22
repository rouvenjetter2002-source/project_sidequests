import { describe, expect, it } from 'vitest'
import { kontrolleL3, lektion3Niveau, seedsFuerPlatzL3, WAREN } from './lernenL3'
import { LEKTIONEN } from './lektionen'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
describe('Lektion 3 «Terme im Alltag», Schritt 1 und 2', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Aufbau, Sprache und Hinweise`, () => {
      for (let samen = 1; samen <= 60; samen++) {
        const seeds = Object.fromEntries([1, 2, 3, 4, 5].flatMap((n) => [[`p${n}`, samen], [`g${n}`, samen]]))
        for (const st of lektion3Niveau(niveau, 'test', seeds).flatMap((x) => x.stationen)) {
          const { id, titel, lernziel, ...inhalt } = st
          expect([id, titel, lernziel].every(Boolean)).toBe(true)
          for (const t of JSON.stringify(inhalt).split('"')) expect(t, st.id).not.toMatch(/undefined|NaN|ß|\bn\s*⋅|⋅\s*n\b|\.\./)
        }
      }
    })
    it(`${niveau}: Lösungen aus den Texten nachgerechnet`, () => {
      for (let samen = 1; samen <= 60; samen++) {
        const seeds = Object.fromEntries([1, 2, 3, 4, 5].flatMap((n) => [[`p${n}`, samen], [`g${n}`, samen]]))
        const [s1, s3, s2, s4, s5] = lektion3Niveau(niveau, 'test', seeds)[0].stationen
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
        const ps = s2.preisschilder!
        for (const a of [ps.schreiben, ps.haengen]) { expect(a.waren).toHaveLength(3); expect(new Set(a.waren.map((x) => x.term)).size).toBe(3); expect(new Set(a.waren.map((x) => x.name)).size).toBe(3) }
        for (const x of [...ps.schreiben.waren, ...ps.haengen.waren]) { const [k, total] = x.info[0].match(/\d+/g)!.map(Number); expect(x.term).toBe(`${total / k}n`) }
        expect(new Set(ps.haengen.schilder).size).toBe(4); for (const x of ps.haengen.waren) expect(ps.haengen.schilder).toContain(x.term)
        const z = ps.angebot.text.match(/\d+/g)!.map(Number)
        expect(ps.angebot.waren[0].term).toBe(`${niveau === 'leicht' ? z[1] - z[0] : z[0] * z[1] - (z[2] ?? 0)}n`)
        for (const x of [ps.angebot, s4.doppelt!.term]) for (const t of [x.tipp, ...x.hinweise]) expect(t).not.toMatch(/\dn/)
        const dp = s4.doppelt!
        expect(dp.frage.felder[0].richtig).toBe(2 * dp.a * dp.ware.preis)
        expect(dp.schaetzen.map((x) => x.faktor)).toEqual([2, 3])
        if (niveau === 'leicht') expect(dp.staende).toBeUndefined()
        else dp.staende!.preise.forEach(([x, y], i) => expect(y * dp.staende!.mengen[0] === x * dp.staende!.mengen[1], `${samen}: Stand ${i}`).toBe(i === dp.staende!.richtig))
        expect(dp.term.richtig).toBe(`${dp.staende ? dp.staende.preise[dp.staende.richtig][0] / dp.staende.mengen[0] : dp.ware.preis}n`)
        if (dp.staende) expect(dp.term.text).toContain(`Stand ${'ABCD'[dp.staende.richtig]}`)
        const zf = s5.zettelFehler!, pz = zf.ware.preis
        expect(zf.term.richtig).toBe(`${pz}n`)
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
          for (const st of lektion3Niveau(niveau, `klasse-${klasse}`, seedsFuerPlatzL3(niveau, klasse, platz)).flatMap((x) => x.stationen)) (proStation[st.id] ??= new Set()).add(JSON.stringify(seedsFuerPlatzL3(niveau, klasse, platz)[st.id]))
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
        const mitTerm = /kostet (\d+)n\+(\d+) Franken/.exec(t.frage)
        if (mitTerm) { if (t.art === 'zahl') expect(Number(t.richtig)).toBe(Number(mitTerm[1])); else { expect(t.frage).toContain(`Was bedeutet die ${mitTerm[2]}?`); expect(t.antworten![Number(t.richtig)]).toContain('Grundpreis') } }
        else if (k.lernziel === 'tv-3-7') { if (t.art === 'term') expect(t.richtig).toBe(`${x[1]}n+${x[0]}`); else expect(Number(t.richtig)).toBe(x[0] + x[1] * x[2]) }
        else if (t.frage.includes('Wie viel kosten') && t.frage.includes('kostet')) expect(Number(t.richtig)).toBe(x[0] * x[1])
        else if (t.art === 'zahl') { expect(x[2]).toBe(2 * x[0]); expect(Number(t.richtig)).toBe(x[1] * 2) }
        else if (t.art === 'term') expect(t.richtig).toBe(`${x[0]}n`)
        else expect(t.antworten![Number(t.richtig)]).toMatch(/^der Preis für eine? /)
      }
    })
  }
  for (const niveau of NIVEAUS) it(`${niveau}: Schritt 2 nachgerechnet`, () => {
    for (let samen = 1; samen <= 80; samen++) {
      const [g1, g2, g3, g4, g5] = lektion3Niveau(niveau, 'test', Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`g${n}`, samen])))[1].stationen
      const k = g1.kasse!, p = k.ware.preis, g = k.lieferung!
      expect(k.rede).toContain(`einmal ${g} Franken`); expect(k.rede).toContain(`zu ${p} Franken`)
      expect(k.legen.felder[0].richtig).toBe(k.anzahl * p + g); expect(k.dazu.felder[0].richtig).toBe((k.anzahl + 1) * p + g)
      const [m, a, b, c] = k.fragen[0].felder.map((x) => x.richtig)
      expect([a, b, c]).toEqual([p, g, m * p + g])
      if (k.fragen[1]) expect(k.fragen[1].felder[0].richtig * p + g).toBe(Number(/Total ist (\d+)/.exec(k.fragen[1].text)![1]))
      const t = g2.turm!, q = t.ware.preis
      expect(t.auftrag).toContain(`${t.bauen.stueck} `); expect(t.frage.felder[0].richtig).toBe(t.frage.stueck * q + t.grund)
      expect(t.betrag.franken).toBe(t.betrag.stueck * q + t.grund); expect(t.term.richtig).toBe(`${q}n+${t.grund}`); expect(q).not.toBe(t.grund)
      const mm = g3.maschine!
      for (const x of [mm.bau, mm.raetsel]) { expect(new Set(x.karten).size, x.karten.join()).toBe(x.karten.length); for (const y of ['n', '+', String(x.preis), String(x.grund), String(x.preis + x.grund!)]) expect(x.karten).toContain(y) }
      expect(mm.vorhersage.felder[0].richtig).toBe(mm.vorhersage.n * mm.bau.preis + mm.bau.grund!)
      const s = g4.schilder!
      for (const x of s.situationen) {
        expect(x.aufgabe.teile).toHaveLength(3); expect(x.aufgabe.schilder).toHaveLength(4); expect(new Set(x.aufgabe.teile.map((y) => y.schild)).size).toBe(3)
        const n = x.aufgabe.teile.findIndex((y) => y.t === 'n')
        expect(x.aufgabe.schilder[x.aufgabe.teile[n].schild]).toMatch(/^Anzahl/); expect(x.aufgabe.schilder[x.aufgabe.teile[n - 1].schild]).toMatch(/^Preis pro/)
        for (const y of x.aufgabe.teile) if (y.t !== 'n') expect(x.text).toContain(y.t)
      }
      expect(!!s.frei).toBe(niveau === 'schwer')
      const an = g5.angebot!
      expect(an.auftrag).toContain(`${an.preis}n+${an.grund} `); expect(an.preis).not.toBe(an.grund); expect(an.kunde.felder[0].richtig).toBe(an.kunde.anzahl * an.preis + an.grund)
    }
  })
  it('Preise passen zur Ware, und die Lektion ist noch «in Arbeit»', () => {
    for (const w of WAREN) expect(w.von).toBeLessThan(w.bis)
    expect(LEKTIONEN.find((l) => l.id === 'm6-5-terme-alltag')!.inArbeit).toBe(true)
  })
})
