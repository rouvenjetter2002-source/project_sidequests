import { describe, expect, it } from 'vitest'
import { BREITE_CM, kurzeVon, langeVon, latteBreite, latteLaenge, istKlammerTerm, latteTerm, kurzTerm, pruefeKurz, lektion4Niveau, N_BILD, seedsFuerPlatzL4 } from './lernenL4'
import { klassenKind } from './lernenL1'
import { termGleich, termWert } from './termPruefen'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
describe('Lektion 4, Schritt 1 bis 4', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen stimmen, alles hat Platz auf der Werkbank, Hinweise verraten nichts`, () => {
      for (let i = 0; i < 400; i++) {
        const l = lektion4Niveau(niveau, `kind${i}`)[0].stationen[0].latte!
        expect(l.aufgaben).toHaveLength(niveau === 'leicht' ? 3 : 4)
        const [bauen, term, besser, eigene] = l.aufgaben
        for (const a of [bauen, term, besser]) {
          expect(a.kurz!).toBeLessThanOrEqual(14); expect(a.lang!).toBeGreaterThan(0)
          /* Mit den Stücken im Vorrat lässt sich die Länge wirklich legen, und sie hat Platz */
          const [x, y = 0] = l.stuecke
          expect([0, 1, 2, 3, 4].some((j) => a.kurz! - j * y >= 0 && (a.kurz! - j * y) % x === 0)).toBe(true)
          expect(latteBreite([...Array.from({ length: a.lang! }, () => 0), a.kurz!])).toBeLessThanOrEqual(100)
          expect(latteBreite(a.start)).toBeLessThanOrEqual(100)
          const t = latteTerm(a.lang!, a.kurz!)
          expect(termWert(t, 7)).toBe(a.lang! * 7 + a.kurz!)
          expect(a.danach).toContain(t); expect(a.hinweise.join(' ')).not.toContain(t)
        }
        expect(langeVon(term.start)).toBe(term.lang); expect(kurzeVon(term.start)).toBe(term.kurz)
        expect(termGleich(term.start.map((x) => x || 'n').join('+'), latteTerm(term.lang!, term.kurz!))).toBe(true)
        expect(langeVon(besser.start) === besser.lang && kurzeVon(besser.start) === besser.kurz).toBe(false)
        expect(!!eigene).toBe(niveau !== 'leicht')
      }
    })
    it(`${niveau}: Die Länge ändern rechnet richtig`, () => {
      for (let i = 0; i < 400; i++) {
        const d = lektion4Niveau(niveau, `kind${i}`)[0].stationen[1].laenge!
        const [wert, mehr, suche, kopf] = d.aufgaben
        const w = (n: number) => d.lang * n + d.kurz
        expect(wert.richtig).toBe(w(wert.n!)); expect(mehr.richtig).toBe(w(5) - w(4))
        expect(w(suche.richtig)).toBe(suche.ziel); expect(suche.richtig).toBeLessThanOrEqual(d.nMax); expect([wert.n, wert.n! + 1]).not.toContain(suche.richtig)
        expect(kopf.richtig).toBe(w(kopf.n!)); expect(w(kopf.n!)).toBeGreaterThan(w(d.nMax)); expect(w(d.nMax)).toBeLessThanOrEqual(d.bis)
        for (const a of d.aufgaben) expect(`${a.hinweise.join(' ')} ${a.tipp}`).not.toMatch(new RegExp(`\\b${a.art === 'mehr' ? `${a.richtig} cm` : a.richtig} cm länger`))
        for (const a of [wert, kopf]) expect(`${a.hinweise.join(' ')} ${a.tipp}`).not.toMatch(new RegExp(`\\b${a.richtig}\\b`))
      }
    })
    it(`${niveau}: Das verdeckte Stück geht auf und hat Platz`, () => {
      for (let i = 0; i < 400; i++) {
        const d = lektion4Niveau(niveau, `kind${i}`)[0].stationen[2].tuch!
        for (const a of d.aufgaben) {
          const [o, v, g] = [a.offen, a.verdeckt, [...a.offen, ...a.verdeckt]].map((l) => latteTerm(langeVon(l), kurzeVon(l)))
          for (const n of [2, 7]) expect(termWert(o, n)! + termWert(v, n)!).toBe(termWert(g, n))
          expect(latteBreite([...a.offen, ...a.verdeckt])).toBeLessThanOrEqual(93)
          expect(a.verdeckt.every((b) => b === 0 || d.stuecke.includes(b))).toBe(true)
          expect(a.text).toContain(a.art === 'ganz' ? v : g); expect(o).not.toBe(v)
          expect(a.danach).toContain(a.art === 'ganz' ? g : v)
        }
      }
    })
    it(`${niveau}: Der Bilderrahmen: Seiten passen zu ihren Längen, der Umfang stimmt`, () => {
      for (let i = 0; i < 400; i++) {
        const d = lektion4Niveau(niveau, `kind${i}`)[0].stationen[3].rahmen!
        for (const a of d.aufgaben) {
          for (const s of a.seiten) expect(Math.hypot(s.x2 - s.x1, s.y2 - s.y1)).toBeCloseTo(s.b || N_BILD, 6)
          const b = a.seiten.map((s) => s.b), um = latteTerm(langeVon(b), kurzeVon(b))
          expect(kurzeVon(b) * BREITE_CM).toBeLessThan(100); expect(latteBreite(b)).toBeLessThanOrEqual(100)
          if (a.art === 'umfang') { expect(a.richtig).toBe(um); expect(a.danach).toContain(um) } else expect(a.text).toContain(um)
          if (a.art === 'zahl') expect(Number(a.richtig)).toBe(termWert(um, Number(/n = (\d+)/.exec(a.text)![1])))
          if (a.art === 'seite') expect(2 * Number(a.richtig)).toBe(kurzeVon(b))
          expect(`${a.hinweise.join(' ')} ${a.tipp}`).not.toMatch(new RegExp(`(^|[^0-9n])${a.richtig.replace('+', '\\+')}([^0-9n]|$)`))
        }
      }
    })
    const zahlen = [1, 2, 3, 4, 5, 6, 7, 11]
    const gleichFuer = (a: string, b: string) => zahlen.filter((n) => { const w = termWert(a, n); expect(w, a).not.toBeNull(); return w === termWert(b, n) })
    it(`${niveau}: Zwei Latten: Urteil und Bild stimmen`, () => {
      for (let i = 0; i < 400; i++) {
        const d = lektion4Niveau(niveau, `kind${i}`)[1].stationen[0].zweiLatten!
        expect(new Set(d.aufgaben.slice(0, 3).map((a) => a.urteil)).size).toBe(3)
        for (const a of d.aufgaben) {
          for (const n of zahlen) { expect(latteLaenge(a.oben, n)).toBe(termWert(a.tOben, n)); expect(latteLaenge(a.unten, n)).toBe(termWert(a.tUnten, n)) }
          const g = gleichFuer(a.tOben, a.tUnten)
          expect(g).toEqual(a.urteil === 'immer' ? zahlen : a.urteil === 'nie' ? [] : [a.gleich]); if (a.gleich) expect(a.gleich).toBeLessThanOrEqual(d.nMax)
          expect(Math.max(latteLaenge(a.oben, d.nMax), latteLaenge(a.unten, d.nMax))).toBeLessThanOrEqual(d.bis)
        }
      }
    })
    it(`${niveau}: Gegenbeispiel gesucht: Die Behauptungen stimmen genau einmal oder immer`, () => {
      for (let i = 0; i < 400; i++) {
        const d = lektion4Niveau(niveau, `kind${i}`)[1].stationen[1].gegen!
        for (const a of d.aufgaben) {
          const g = gleichFuer(a.paar.tOben, a.paar.tUnten)
          if (a.gleich) expect(g).toEqual([a.gleich])
          if (a.art === 'urteil') { expect(g).toEqual(zahlen); expect(a.optionen!.filter((o) => o.richtig)).toHaveLength(1); expect(a.optionen).toHaveLength(4) }
          if (a.paar.oben.length) for (const n of zahlen) { expect(latteLaenge(a.paar.oben, n)).toBe(termWert(a.paar.tOben, n)); expect(latteLaenge(a.paar.unten, n)).toBe(termWert(a.paar.tUnten, n)) }
        }
      }
    })
    it(`${niveau}: Paare finden: genau die Paare sind gleich, eine Karte bleibt übrig`, () => {
      for (let i = 0; i < 400; i++) {
        const d = lektion4Niveau(niveau, `kind${i}`)[1].stationen[2].paare!
        expect(d.karten).toHaveLength(niveau === 'leicht' ? 7 : 9); expect(new Set(d.karten.map((k) => k.term)).size).toBe(d.karten.length)
        for (const x of d.karten) for (const y of d.karten) if (x !== y) expect(termGleich(x.term, y.term), `${x.term} und ${y.term}`).toBe(x.paar >= 0 && x.paar === y.paar)
        expect(d.karten.filter((k) => k.paar < 0).map((k) => k.term)).toEqual([d.rest])
        expect(termGleich(d.restPartner, d.rest)).toBe(true); expect(d.restPartner).not.toBe(d.rest)
      }
    })
    it(`${niveau}: Dein eigener Term: Die Musterlösung ist gleich, anders und mit den Karten baubar`, () => {
      for (let i = 0; i < 400; i++) {
        const d = lektion4Niveau(niveau, `kind${i}`)[1].stationen[3].eigenTerm!
        for (const a of d.aufgaben.filter((x) => x.art !== 'satz')) {
          expect(termGleich(a.ziel, latteTerm(a.lang, a.kurz)), a.ziel).toBe(true); expect(termGleich(a.loesung.join('+'), a.ziel)).toBe(true)
          expect(a.loesung.join('+')).not.toBe(a.ziel); expect(a.loesung.length).toBeGreaterThanOrEqual(a.mindestens); expect(a.loesung.length).toBeLessThanOrEqual(d.platz)
          if (a.art === 'bauen') expect(a.loesung.every((k) => d.karten.includes(k))).toBe(true)
        }
      }
    })
    it(`${niveau}: Terme zusammenfassen: Jede Lösung stimmt und ist so kurz wie möglich`, () => {
      const passt = (langerTerm: string, k: { lang: number; kurz: number }) => { expect(k.lang).toBeGreaterThan(0); expect(k.kurz).toBeGreaterThanOrEqual(0); expect(termGleich(langerTerm, kurzTerm(k)), langerTerm).toBe(true); expect(pruefeKurz(kurzTerm(k), k).ok).toBe(true) }
      for (let i = 0; i < 400; i++) {
        const [s1, s2, s3, s4] = lektion4Niveau(niveau, `kind${i}`)[2].stationen
        for (const a of s1.sortieren!.aufgaben) { passt(a.teile.join('+'), a); if (a.teile.length > 2) expect(pruefeKurz(a.teile.join('+'), a).fast).toBe(true) }
        for (const a of s2.saege!.aufgaben) {
          passt(a.art === 'weg' ? kurzTerm(a.ab) : a.rechnung, a.antwort)
          expect(a.ab.lang).toBeLessThan(a.ganz.lang); expect(a.ab.kurz).toBeLessThan(a.ganz.kurz); expect(a.ab.lang).toBeGreaterThan(0)
        }
        for (const a of s3.rechenweg!.aufgaben) {
          passt(a.zeilen[0], a)
          a.zeilen.forEach((z, k) => expect(termGleich(z, a.zeilen[0]), a.zeilen.join(' = ')).toBe(k < a.falsch))
          /* Nach dem Fehler rechnet das Kind richtig weiter: Es gibt nur eine falsche Zeile */
          a.zeilen.slice(a.falsch + 1).forEach((z) => expect(termGleich(z, a.zeilen[a.falsch])).toBe(true))
        }
        for (const a of s4.mauer!.aufgaben) {
          const t = a.steine.map(kurzTerm)
          for (const [o, l, r] of [[0, 1, 2], [1, 3, 4], [2, 4, 5]]) expect(termGleich(`${t[l]}+${t[r]}`, t[o])).toBe(true)
          if (a.art === 'ziehen') { expect(a.offen.every((k) => a.vorrat.includes(t[k]))).toBe(true); expect(new Set(a.offen.map((k) => t[k])).size).toBe(3); expect(a.vorrat.length).toBeGreaterThan(3) }
          /* Aus den bekannten Steinen lassen sich alle anderen ausrechnen */
          const kennt = new Set([0, 1, 2, 3, 4, 5].filter((k) => !a.offen.includes(k)))
          for (let m = 0; m < 6; m++) for (const d of [[0, 1, 2], [1, 3, 4], [2, 4, 5]]) if (d.filter((k) => kennt.has(k)).length === 2) d.forEach((k) => kennt.add(k))
          expect(kennt.size).toBe(6)
        }
      }
    })
    it(`${niveau}: Klammern auflösen: Jede Lösung stimmt, typische Fehler sind wirklich falsch`, () => {
      expect(lektion4Niveau(niveau, 'kind')).toHaveLength(niveau === 'leicht' ? 3 : 4)
      if (niveau === 'leicht') return
      for (let i = 0; i < 400; i++) {
        const [s1, s2, s4, s3] = lektion4Niveau(niveau, `kind${i}`)[3].stationen
        for (const a of [...s1.auspacken!.aufgaben, ...s4.auspacken!.aufgaben]) {
          const l = kurzTerm(a.loesung)
          expect(termGleich(a.rechnung, l), `${a.rechnung} = ${l}`).toBe(true); expect(pruefeKurz(l, a.loesung).ok).toBe(true); expect(pruefeKurz(a.rechnung, a.loesung).ok).toBe(false)
          for (const t of a.typisch) expect(termGleich(t.term, l), `${a.rechnung}: ${t.term}`).toBe(false)
          if (a.art === 'minus') expect(a.ganz! - a.inhalt.kurz - 3.4).toBeGreaterThan(1)
          if (a.art === 'satz') expect(a.muster).toBeTruthy()
        }
        for (const a of s2.packen!.aufgaben) { expect(istKlammerTerm(`${a.anzahl}(${kurzTerm(a.inhalt)})`, a.ganz)).toBe(true); expect(istKlammerTerm(`1(${kurzTerm(a.ganz)})`, a.ganz)).toBe(false) }
        const st = s3.stimmt!
        expect(new Set(st.karten.map((k) => k.links)).size).toBe(5)
        for (const k of st.karten) { expect(termGleich(k.links, k.rechts), `${k.links} = ${k.rechts}`).toBe(k.stimmt); expect(termWert(k.links, 1) === termWert(k.rechts, 1)).toBe(k.stimmt) }
        for (const a of st.aufgaben.slice(1)) expect(termGleich(a.links, kurzTerm(a.loesung))).toBe(true)
      }
    })
    it(`${niveau}: 36 Kinder einer Klasse haben verschiedene Aufgaben`, () => {
      for (const s of niveau === 'leicht' ? [0, 1, 2] : [0, 1, 2, 3]) for (const k of [0, 1, 2, 3]) {
        const alle = new Set(Array.from({ length: 36 }, (_, p) => JSON.stringify(lektion4Niveau(niveau, klassenKind('klasse'), seedsFuerPlatzL4(niveau, 'klasse', p))[s].stationen[k])))
        expect(alle.size, `Schritt ${s + 1}, Station ${k + 1}`).toBe(36)
      }
    })
  }
  it('Rückmeldung zum kurzen Term: typische Fehler', () => {
    const k = { lang: 6, kurz: 8 }
    expect(pruefeKurz('8+6n', k).ok).toBe(true)
    expect(pruefeKurz('4n+2n+8', k).fast).toBe(true)
    expect(pruefeKurz('14n', k).tipp).toContain('nicht zu den n')
    expect(pruefeKurz('5n+8', k).tipp).toContain('Zahl ohne n stimmt')
    expect(pruefeKurz('6n+7', k).tipp).toContain('Anzahl der n stimmt')
    expect(pruefeKurz('n+', k).tipp).toContain('vollständiger')
  })
})
