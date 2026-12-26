import { describe, expect, it } from 'vitest'
import { formelStimmt } from './formelUmstellen'
import { lektionSchritte, lektionSeedsFuerPlatz } from './lektionSchritte'
import { anzahlSchritte, LEKTIONEN as ALLE } from './lektionen'
import { leitStation, type Theorie, type TheorieBild } from './lernenTheorie'
import { rechnungenStimmen } from './rechnungTest'
import { termStimmt } from './termEingabe'
import { termGleich } from './termPruefen'

const LEKTIONEN = ['m6-1-figurenfolgen-terme', 'm6-2-wachsende-muster', 'm6-5-terme-alltag', 'm6-3-summen-klammern', 'm6-6-rechtecke-zahlentricks', 'm6-7-folgen-darstellen', 'm6-8-besondere-folgen', 'm6-9-mehrere-buchstaben', 'm6-10-flaechen-volumen', 'm6-11-klammern-formeln', 'm6-12-potenzen', 'm6-13-brueche', 'm6-14-formeln-umstellen', 'm6-15-flaechen-koerper', 'm6-16-begruenden', 'd15-1-einfach-zusammengesetzt']
/* Neue Lektion? Hier eintragen, dann prüft der Test sie mit */
const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const alle = (id: string, n: (typeof NIVEAUS)[number], platz: number) => lektionSchritte(id, n, 'klasse-t', 1, platz, 't', lektionSeedsFuerPlatz(id, n, 't', platz))
const texte = (t: Theorie) => [t.merke, ...[...t.plakat.schritte, ...(t.plakat.spaeter ?? [])].flatMap((s) => [s.text, ...(s.rechnung?.split(', ') ?? [])]), ...t.plakat.fehler.flatMap((f) => [f.nein, f.ja]), ...t.schritte.flatMap((s) => [s.text, ...(s.tafel ?? []), ...(s.geloest?.tafel ?? []), ...(s.frage ? [s.frage.vor + s.frage.richtig + s.frage.nach, s.frage.tipp, s.frage.danach] : [])])]

describe('Jeder Schritt läuft Theorie → Erarbeiten → Üben', () => {
  for (const id of LEKTIONEN) for (const n of NIVEAUS) {
    it(`${id} ${n}: Theorie zuerst, Reihenfolge stimmt`, () => {
      /* Auswahl «Leicht, Mittel, Schwer» und Testseite schreiben diese Zahl an */
      expect(anzahlSchritte(ALLE.find((l) => l.id === id)!, n)).toBe(alle(id, n, 0).length)
      for (const s of alle(id, n, 0)) {
        expect(s.stationen[0].phase, `${s.titel}: Theorie fehlt`).toBe('theorie')
        expect(s.stationen[0].theorie).toBeTruthy()
        const folge = s.stationen.map((x) => ['theorie', 'erarbeiten', 'ueben'].indexOf(x.phase!))
        expect(folge).toEqual([...folge].sort())
        expect(folge.filter((x) => x === 0)).toHaveLength(1)
        expect(folge).toContain(1)
      }
    })
    it(`${id} ${n}: Rechnungen, Fragen und Sprache der Theorie (30 Kinder)`, () => {
      for (let platz = 0; platz < 30; platz++) for (const s of alle(id, n, platz)) {
        const t = s.stationen[0].theorie!
        const fragen = t.schritte.filter((x) => x.frage)
        expect(fragen.length, `${s.titel}: zu wenig zum Mitdenken`).toBeGreaterThanOrEqual(2)
        /* Der obere Kasten zeigt die ganze Theorie über dieselbe Art Bild */
        const art = (b: TheorieBild) => (b.art === 'erk' ? b.bild.art : b.art)
        expect(new Set(t.schritte.flatMap((x) => [x.bild, x.geloest?.bild].filter(Boolean).map((b) => art(b!)))).size).toBe(1)
        for (const x of fragen) {
          const f = x.frage!
          if (f.art === 'zahl') expect(f.richtig).toMatch(/^\d+$/)
          else if (f.art === 'wort') { expect(f.richtig).toMatch(/^[a-zäöü]+$/); expect(`${x.text} ${f.vor} ${f.tipp}`.toLowerCase().split(/[^a-zäöü]+/)).not.toContain(f.richtig) }
          /* wie in TheorieStation.vue */
          else expect((f.formel ? formelStimmt : f.richtig.includes('n') ? termGleich : termStimmt)(f.richtig, f.richtig)).toBe(true)
          /* Tipp, Satz und Tafel verraten die Antwort nicht als Ergebnis */
          expect(`${x.text} ${f.tipp} ${(x.tafel ?? []).join(' ')}`).not.toContain(`= ${f.richtig}`+'.')
          if (f.art === 'term') expect(f.tipp + x.text).not.toContain(f.richtig)
        }
        /* Das Plakat ist die Theorie: dieselbe Art Bild, Schritte und Fehler vollständig */
        expect(t.titel).toBe(s.titel)
        expect(t.plakat.schritte.length).toBeGreaterThanOrEqual(3)
        expect(t.plakat.fehler).toHaveLength(2)
        for (const x of t.plakat.bilder) expect(art(x.bild)).toBe(art(t.schritte[0].bild))
        for (const x of texte(t)) {
          expect(x).not.toMatch(/undefined|NaN|ß|\*|·/)
          expect(x).not.toMatch(/\d ⋅ n\b|\bn ⋅(?! n\b)/)
          rechnungenStimmen(x)
        }
      }
    })
  }
  it('Theorie und erste Aufgaben zeigen dieselbe Reihe oder Ware', () => {
    for (const n of NIVEAUS) for (let platz = 0; platz < 30; platz++) {
      const st = (id: string, s: string) => alle(id, n, platz).flatMap((x) => x.stationen).find((x) => x.id === s)!
      const [l1, l2, l3] = LEKTIONEN
      expect(st(l1, 'b2').bauen!.form).toBe(st(l1, 'b1').beobachten!.form)
      expect([st(l1, 'b4').zuwachs!.s, st(l1, 'b4').zuwachs!.k]).toEqual([st(l1, 'b3').zuwachs!.s, st(l1, 'b3').zuwachs!.k])
      const reihe = (id: string, s: string) => { const b = st(id, s).regel!.bild; return b.art === 'plaettchen' ? `${b.s}|${b.k}` : b.art === 'hoelzchen' ? b.form : b.art === 'quadrat' ? b.zusatz : b.art === 'zahlen' ? b.reihen[0].zahlen[0] : '' }
      for (const [a, b] of [['c1', 'c3'], ['d1', 'd2'], ['d1', 'd3'], ...(n === 'leicht' ? [] : [['e1', 'e2']])]) expect(reihe(l1, b)).toBe(reihe(l1, a))
      expect(reihe(l2, 'w2')).toBe(reihe(l2, 'w1'))
      if (n !== 'leicht') expect(reihe(l2, 'z2')).toBe(reihe(l2, 'z1'))
      expect(st(l3, 'g1').kasse!.rede).toContain(String(st(l3, 'g1').kasse!.lieferung))
    }
    expect(leitStation(LEKTIONEN[2], 'g2')).toBe('g1')
  })
})
