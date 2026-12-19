import { describe, expect, it } from 'vitest'
import { station1Beobachten, station1Schwerer, station2Bauen, station3Zuwachs, station4Fest, station5Vorhersage, station6Fehler, station7Rueckwaerts, station8Eigene, station9Abschluss, station9Leicht, regelStation, REGLER_MAX } from './lernenL1'
import { hoelzchenAnzahl, hoelzchenPlaetze, hoelzchenZuwachs } from './hoelzchen'

describe('Station «Genau hinschauen»', () => {
  it('hat fünf Aussagen, die Wahrheit stimmt (nachgerechnet) und jede Aufgabe ist neu', () => {
    const gesehen = new Set<string>()
    for (let k = 0; k < 200; k++) {
      const b = station1Beobachten(`kind${k % 7}`, 1 + k)
      const an = (n: number) => hoelzchenAnzahl(b.form, n)
      const z = hoelzchenZuwachs(b.form)
      expect(b.aussagen).toHaveLength(5)
      const wahr = b.aussagen.filter((a) => a.richtig).length
      expect(wahr >= 2 && wahr <= 3).toBe(true)
      expect(new Set(b.aussagen.map((a) => a.text)).size).toBe(5)
      for (const a of b.aussagen) {
        let m = /^Figur (\d+) hat (\d+) Hölzchen\.$/.exec(a.text)
        if (m) expect(Number(m[2]) === an(Number(m[1]))).toBe(a.richtig)
        m = /^Von Figur (\d+) zu Figur (\d+) kommen (\d+) Hölzchen dazu\.$/.exec(a.text)
        if (m) expect(Number(m[3]) === an(Number(m[2])) - an(Number(m[1]))).toBe(a.richtig)
        m = /^Figur 3 hat (\d+) Hölzchen mehr als Figur 1\.$/.exec(a.text)
        if (m) expect(Number(m[1]) === an(3) - an(1)).toBe(a.richtig)
        if (/doppelt so viele/.test(a.text)) expect(an(3) === 2 * an(1)).toBe(a.richtig)
        if (/gleich viele Hölzchen\.$/.test(a.text) && /^Alle/.test(a.text)) expect(a.richtig).toBe(false)
        expect(z > 0).toBe(true)
      }
      gesehen.add(b.aussagen.map((a) => a.text).sort().join('|') + b.form)
    }
    expect(gesehen.size).toBeGreaterThan(60)
  })
})

describe('Station 1 für mittel und schwer', () => {
  for (const niveau of ['mittel', 'schwer'] as const) {
    it(`${niveau}: jede Aussage ist nachgerechnet richtig oder falsch markiert`, () => {
      const gesehen = new Set<string>()
      for (let k = 0; k < 200; k++) {
        const b = station1Schwerer(`kind${k % 5}`, 1 + k * 13, niveau)
        const an = (n: number) => hoelzchenAnzahl(b.form, n)
        const alle = Array.from({ length: 120 }, (_, i) => an(i + 1))
        expect(b.aussagen).toHaveLength(niveau === 'schwer' ? 6 : 5)
        const wahr = b.aussagen.filter((a) => a.richtig).length
        expect(wahr >= 2 && wahr <= 4).toBe(true)
        expect(new Set(b.aussagen.map((a) => a.text)).size).toBe(b.aussagen.length)
        for (const a of b.aussagen) {
          let m = /^Figur (\d+) hat (\d+) Hölzchen\.$/.exec(a.text)
          if (m) expect(Number(m[2]) === an(Number(m[1]))).toBe(a.richtig)
          m = /^Figur (\d+) hat (\d+) Hölzchen mehr als Figur (\d+)\.$/.exec(a.text)
          if (m) expect(Number(m[2]) === an(Number(m[1])) - an(Number(m[3]))).toBe(a.richtig)
          m = /^Von Figur (\d+) zu Figur (\d+) kommen (\d+) Hölzchen dazu\.$/.exec(a.text)
          if (m) expect(Number(m[3]) === an(Number(m[2])) - an(Number(m[1]))).toBe(a.richtig)
          m = /^Figur (\d+) hat doppelt so viele Hölzchen wie Figur (\d+)\.$/.exec(a.text)
          if (m) expect(an(Number(m[1])) === 2 * an(Number(m[2]))).toBe(a.richtig)
          m = /^Die Figur mit (\d+) Hölzchen ist Figur (\d+)\.$/.exec(a.text)
          if (m) expect(an(Number(m[2])) === Number(m[1])).toBe(a.richtig)
          m = /^Es gibt eine Figur mit (\d+) Hölzchen\.$/.exec(a.text)
          if (m) expect(alle.includes(Number(m[1]))).toBe(a.richtig)
        }
        gesehen.add(b.aussagen.map((a) => a.text).sort().join('|'))
      }
      expect(gesehen.size).toBeGreaterThan(120)
    })
  }
})

describe('Zahlen bleiben überschaubar', () => {
  it('in mittel und schwer kommt keine Figur über 13 und keine Zahl über 80 vor', () => {
    for (const niveau of ['mittel', 'schwer'] as const) {
      for (let k = 0; k < 200; k++) {
        const b = station1Schwerer(`kind${k % 5}`, 1 + k * 13, niveau)
        for (const a of b.aussagen) for (const m of a.text.match(/\d+/g) ?? []) expect(Number(m)).toBeLessThanOrEqual(80)
        for (const m of b.aussagen.map((a) => /Figur (\d+)/.exec(a.text)?.[1]).filter(Boolean)) expect(Number(m)).toBeLessThanOrEqual(18)
      }
    }
  })
})

describe('Station 2 «Die nächste Figur bauen»', () => {
  for (const niveau of ['leicht', 'mittel', 'schwer'] as const) {
    it(`${niveau}: Hölzchenzahl stimmt mit den Plätzen des Legefelds überein`, () => {
      const gesehen = new Set<string>()
      for (let k = 0; k < 150; k++) {
        const b = station2Bauen(`kind${k % 6}`, 1 + k * 7, niveau)
        const plaetze = (n: number) => hoelzchenPlaetze(b.form, n).filter((p) => p.fig <= n).length
        /* Erste Frage: alle Hölzchen der gelegten Figur oder nur die neuen (Unterschied zur vorigen Figur) */
        const nurNeue = b.fragen[0].text.startsWith('Vergleiche mit Figur')
        expect(b.fragen[0].richtig).toBe(nurNeue ? plaetze(b.n) - plaetze(b.n - 1) : plaetze(b.n))
        expect(Math.max(...b.zeige)).toBeLessThan(b.n)
        expect(b.n).toBeLessThanOrEqual(7)
        expect(b.fragen).toHaveLength(niveau === 'leicht' ? 1 : 2)
        if (niveau === 'mittel') expect(b.fragen[1].richtig).toBe(plaetze(b.n - 1))
        if (niveau === 'schwer') expect(b.fragen[1].richtig).toBe(hoelzchenAnzahl(b.form, Number(/Figur (\d+) hat/.exec(b.lob)?.[1] ?? /Figur (\d+)\?/.exec(b.fragen[1].text)?.[1])))
        for (const f of b.fragen) {
          expect(f.fehler.every((x) => x.antwort !== String(f.richtig))).toBe(true)
          expect(f.richtig).toBeLessThanOrEqual(60)
          expect(f.hinweise.join(' ')).not.toContain(String(f.richtig) + ' ')
        }
        gesehen.add(`${b.form}${b.n}${b.fragen[1]?.text ?? ''}`)
      }
      expect(gesehen.size).toBeGreaterThanOrEqual(8)
    })
  }
})

describe('Station 3 «Was kommt dazu?»', () => {
  for (const niveau of ['leicht', 'mittel', 'schwer'] as const) {
    it(`${niveau}: Zuwachs und Folgezahlen stimmen, Zahlen bleiben überschaubar, Aufgaben wechseln`, () => {
      const gesehen = new Set<string>()
      const zuwaechse = new Set<number>()
      for (let k = 0; k < 200; k++) {
        const b = station3Zuwachs(`kind${k % 9}`, 1 + k * 11, niveau)
        const A = (m: number) => b.s + b.k * m
        expect(b.fragen[0].richtig).toBe(b.k)
        expect(b.k).toBeGreaterThanOrEqual(2)
        expect(b.fragen).toHaveLength(niveau === 'schwer' ? 5 : 4)
        for (const f of b.fragen) {
          expect(f.richtig).toBeLessThanOrEqual(64)
          expect(f.fehler.every((x) => x.antwort !== String(f.richtig))).toBe(true)
        }
        expect(b.fragen[b.fragen.length - 2].richtig).toBe(b.k)
        const wahl = b.fragen[b.fragen.length - 1]
        expect(wahl.art).toBe('wahl')
        expect(new Set(wahl.optionen).size).toBe(4)
        expect(wahl.optionen![wahl.richtig]).toBe('die Plättchen, die bei jeder neuen Figur dazukommen')
        const zahlen = (t: string) => (t.match(/\d+/g) ?? []).map(Number)
        const [fig, plaettchen, ziel] = zahlen(b.fragen[1].text)
        expect(plaettchen).toBe(A(fig))
        expect(b.fragen[1].richtig).toBe(A(ziel))
        if (niveau === 'schwer') {
          const [fig2, pl2, ziel2] = zahlen(b.fragen[2].text)
          expect(pl2).toBe(A(fig2))
          expect(b.fragen[2].richtig).toBe(A(ziel2))
        }
        zuwaechse.add(b.k)
        gesehen.add(`${b.s}-${b.k}-${b.n}`)
      }
      expect(gesehen.size).toBeGreaterThanOrEqual(8)
      expect(zuwaechse.size).toBeGreaterThanOrEqual(3)
    })
  }
})

describe('Station 4 «Was bleibt gleich?»', () => {
  for (const niveau of ['leicht', 'mittel', 'schwer'] as const) {
    it(`${niveau}: Startstück, Zuwachs und Folgezahlen stimmen, Aufgaben wechseln`, () => {
      const gesehen = new Set<string>()
      for (let k = 0; k < 200; k++) {
        const b = station4Fest(`kind${k % 9}`, 1 + k * 13, niveau)
        const A = (m: number) => b.s + b.k * m
        expect(b.modus).toBe('fest')
        expect(b.einfarbig).toBe(niveau !== 'leicht')
        expect(b.s).toBeGreaterThanOrEqual(2)
        expect(b.fragen[0].richtig).toBe(b.k)
        expect(b.fragen).toHaveLength(niveau === 'schwer' ? 5 : 4)
        expect(b.fragen[b.fragen.length - 2].richtig).toBe(b.s)
        const wahl4 = b.fragen[b.fragen.length - 1]
        expect(wahl4.art).toBe('wahl')
        expect(new Set(wahl4.optionen).size).toBe(4)
        expect(wahl4.optionen![wahl4.richtig]).toBe('die Plättchen, die in jeder Figur gleich bleiben')
        const zahlen = (t: string) => (t.match(/\d+/g) ?? []).map(Number)
        const [fig, pl, ziel] = zahlen(b.fragen[1].text)
        expect(pl).toBe(A(fig))
        expect(b.fragen[1].richtig).toBe(A(ziel))
        if (niveau === 'schwer') expect(b.fragen[2].richtig).toBe(zahlen(b.fragen[2].text)[0] * b.k)
        for (const f of b.fragen) {
          expect(f.richtig).toBeLessThanOrEqual(64)
          expect(f.fehler.every((x) => x.antwort !== String(f.richtig))).toBe(true)
        }
        gesehen.add(`${b.s}-${b.k}`)
      }
      expect(gesehen.size).toBeGreaterThanOrEqual(8)
    })
  }
})

describe('Station 5 «Vorhersagen und prüfen»', () => {
  for (const niveau of ['leicht', 'mittel', 'schwer'] as const) {
    it(`${niveau}: Rechenfragen stimmen, Zahlen passen zum Regler, Aufgaben wechseln`, () => {
      const gesehen = new Set<string>()
      for (let k = 0; k < 200; k++) {
        const b = station5Vorhersage(`kind${k % 9}`, 1 + k * 17, niveau)
        const A = (m: number) => b.s + b.k * m
        expect(b.m).toBeLessThanOrEqual(REGLER_MAX)
        expect(b.fragen).toHaveLength(niveau === 'schwer' ? 2 : 1)
        const [x] = (b.fragen[0].text.match(/Figur (\d+)/) ?? []).slice(1).map(Number)
        expect(x).toBeLessThanOrEqual(REGLER_MAX)
        expect(x).toBeGreaterThan(b.m)
        expect(b.fragen[0].richtig).toBe(A(x))
        expect(b.fragen[0].regler).toBe(x)
        expect(A(REGLER_MAX)).toBeLessThanOrEqual(70)
        if (niveau === 'schwer') {
          const y = Number(b.fragen[1].text.match(/Figur (\d+)/)![1])
          expect(y).toBeGreaterThan(REGLER_MAX)
          expect(b.fragen[1].richtig).toBe(A(y))
          expect(b.fragen[1].regler).toBeUndefined()
        }
        for (const f of b.fragen) expect(f.fehler.every((e) => e.antwort !== String(f.richtig))).toBe(true)
        gesehen.add(`${b.s}-${b.k}-${b.m}-${x}`)
      }
      expect(gesehen.size).toBeGreaterThanOrEqual(10)
    })
  }
})

describe('Station 5: Rechenweg am Schluss', () => {
  it('Schritte, Summe und Ergebnis stimmen', () => {
    for (const niveau of ['leicht', 'mittel', 'schwer'] as const) {
      for (let k = 0; k < 100; k++) {
        const b = station5Vorhersage(`kind${k % 9}`, 1 + k * 19, niveau)
        const w = b.weg
        expect(w.von).toBe(b.m)
        expect(w.vonAnzahl).toBe(b.s + b.k * w.von)
        expect(w.schritte).toBe(w.ziel - w.von)
        expect(w.summe).toBe(w.schritte * b.k)
        expect(w.ergebnis).toBe(w.vonAnzahl + w.summe)
        expect(w.ergebnis).toBe(b.s + b.k * w.ziel)
        expect(w.schritte).toBeLessThanOrEqual(6)
      }
    }
  })
})

describe('Station 6 «Wer hat den Fehler gemacht?»', () => {
  for (const niveau of ['leicht', 'mittel', 'schwer'] as const) {
    it(`${niveau}: genau eine Zahl passt nicht, Lösungen stimmen, Aufgaben wechseln`, () => {
      const gesehen = new Set<string>()
      for (let k = 0; k < 200; k++) {
        const b = station6Fehler(`kind${k % 9}`, 1 + k * 23, niveau)
        const diffs = b.werte.slice(1).map((w, i) => w - b.werte[i])
        /* Zuwachs = der häufigste Unterschied; ohne die falsche Zahl ist die Reihe gleichmässig */
        const ohne = b.werte.filter((_, i) => i !== b.fehlerIndex)
        const figOhne = b.figuren.filter((_, i) => i !== b.fehlerIndex)
        const zuwachs = (ohne[1] - ohne[0]) / (figOhne[1] - figOhne[0])
        ohne.forEach((w, i) => expect(w - ohne[0]).toBe(zuwachs * (figOhne[i] - figOhne[0])))
        const wahr = b.werte[0] - zuwachs * b.figuren[0] + zuwachs * b.figuren[b.fehlerIndex]
        expect(b.werte[b.fehlerIndex]).not.toBe(wahr)
        expect(diffs.some((x) => x !== zuwachs)).toBe(true)
        expect(b.fragen[0].richtig).toBe(wahr)
        expect(b.fragen[1].art).toBe('wahl')
        expect(b.fragen[1].optionen).toHaveLength(4)
        expect(new Set(b.fragen[1].optionen).size).toBe(4)
        expect(b.fragen[1].fehler).toHaveLength(3)
        if (niveau !== 'leicht') {
          const x = Number(b.fragen[2].text.match(/Figur (\d+)/)![1])
          expect(b.fragen[2].richtig).toBe(wahr - zuwachs * b.figuren[b.fehlerIndex] + zuwachs * x)
        }
        for (const f of b.fragen) if (f.art === 'zahl') expect(f.fehler.every((e) => e.antwort !== String(f.richtig))).toBe(true)
        expect(Math.max(...b.werte)).toBeLessThanOrEqual(99)
        gesehen.add(b.werte.join(','))
      }
      expect(gesehen.size).toBeGreaterThanOrEqual(40)
    })
  }
})

describe('Station 7 «Rückwärts denken»', () => {
  for (const niveau of ['leicht', 'mittel', 'schwer'] as const) {
    it(`${niveau}: Figurnummern und Rechenweg stimmen, Aufgaben wechseln`, () => {
      const gesehen = new Set<string>()
      for (let k = 0; k < 200; k++) {
        const b = station7Rueckwaerts(`kind${k % 9}`, 1 + k * 29, niveau)
        const A = (m: number) => b.s + b.k * m
        const zahlen = (x: string) => (x.match(/\d+/g) ?? []).map(Number)
        expect(b.anzahl).toBe(A(b.n))
        expect(b.fragen[0].richtig).toBe(b.n)
        expect(zahlen(b.fragen[0].text)[0]).toBe(b.anzahl)
        expect(b.fragen[1].richtig).toBe(b.anzahl - b.s)
        expect(b.fragen[2].richtig).toBe((b.anzahl - b.s) / b.k)
        expect(Number.isInteger(b.fragen[2].richtig)).toBe(true)
        expect(b.fragen).toHaveLength(niveau === 'leicht' ? 4 : 5)
        if (niveau === 'leicht') {
          const q = b.fragen[3]
          expect(q.art).toBe('wahl')
          expect(q.optionen![q.richtig]).toBe('Zuerst das Startstück abziehen, dann teilen.')
          expect(new Set(q.optionen).size).toBe(4)
        }
        if (niveau !== 'leicht') {
          const q = b.fragen[3]
          expect(zahlen(q.text)[0]).toBe(A(q.richtig))
          expect(q.richtig).not.toBe(b.n)
        }
        if (niveau !== 'leicht') {
          const q = b.fragen[4]
          const Z = zahlen(q.text)[0]
          expect((Z - b.s) % b.k).not.toBe(0)
          expect(q.optionen![q.richtig]).toMatch(/^Nein/)
          expect(new Set(q.optionen).size).toBe(4)
        }
        for (const f of b.fragen) if (f.art === 'zahl') expect(f.fehler.every((e) => e.antwort !== String(f.richtig))).toBe(true)
        gesehen.add(`${b.s}-${b.k}-${b.n}`)
      }
      expect(gesehen.size).toBeGreaterThanOrEqual(10)
    })
  }
})

describe('Station 8 «Deine eigene Reihe»', () => {
  for (const niveau of ['leicht', 'mittel', 'schwer'] as const) {
    it(`${niveau}: Sollzahlen und Rechnungen stimmen, alles passt aufs Feld`, () => {
      const gesehen = new Set<string>()
      for (let k = 0; k < 200; k++) {
        const b = station8Eigene(`kind${k % 9}`, 1 + k * 31, niveau)
        const A = (m: number) => b.s + b.k * m
        const zahlen = (x: string) => (x.match(/\d+/g) ?? []).map(Number)
        expect(b.sollAnzahl).toEqual([A(1), A(2), A(3)])
        expect(b.sollAnzahl[2]).toBeLessThanOrEqual(b.spalten * b.zeilen)
        const m = zahlen(b.fragen[0].text)[0]
        expect(b.fragen[0].richtig).toBe(A(m))
        expect(b.offen.muster).toContain(`= ${A(m)}`)
        expect(b.fragen).toHaveLength(niveau === 'leicht' ? 1 : niveau === 'mittel' ? 2 : 3)
        if (niveau !== 'leicht') { const q = b.fragen[1]; expect(zahlen(q.text)[0]).toBe(A(q.richtig)); expect(q.richtig).not.toBe(m) }
        if (niveau === 'schwer') { const q = b.fragen[2]; const T = zahlen(q.text)[0]; expect(A(q.richtig)).toBeGreaterThan(T); expect(A(q.richtig - 1)).toBeLessThanOrEqual(T) }
        for (const f of b.fragen) expect(f.fehler.every((e) => e.antwort !== String(f.richtig))).toBe(true)
        gesehen.add(`${b.s}-${b.k}-${m}`)
      }
      expect(gesehen.size).toBeGreaterThanOrEqual(10)
    })
  }
})

describe('Station 9 «Das hast du gelernt»', () => {
  for (const niveau of ['leicht', 'mittel', 'schwer'] as const) {
    it(`${niveau}: Lückensätze sind lösbar, Rechnungen stimmen, Aufgaben wechseln`, () => {
      const gesehen = new Set<string>()
      for (let k = 0; k < 200; k++) {
        const b = station9Abschluss(`kind${k % 9}`, 1 + k * 37, niveau)
        const A = (m: number) => b.s + b.k * m
        expect(b.saetze).toHaveLength(niveau === 'leicht' ? 3 : niveau === 'mittel' ? 4 : 5)
        for (const s of b.saetze) {
          expect(s.teile).toHaveLength(s.richtig.length + 1)
          expect(new Set(s.optionen).size).toBe(s.optionen.length)
          expect(s.optionen.length).toBeGreaterThanOrEqual(4)
          s.richtig.forEach((w) => expect(s.optionen).toContain(w))
        }
        const zahlen = (x: string) => (x.match(/\d+/g) ?? []).map(Number)
        const q = b.fragen[0]
        const [s0, k0, m] = zahlen(q.text)
        expect([s0, k0]).toEqual([b.s, b.k])
        expect(q.richtig).toBe(A(m))
        if (niveau === 'schwer') { const q2 = b.fragen[1]; expect(zahlen(q2.text)[0]).toBe(A(q2.richtig)) }
        for (const f of b.fragen) expect(f.fehler.every((e) => e.antwort !== String(f.richtig))).toBe(true)
        gesehen.add(`${b.s}-${b.k}-${m}`)
      }
      expect(gesehen.size).toBeGreaterThanOrEqual(10)
    })
  }
})

describe('Station 9, leicht: passt zum Lernplakat', () => {
  it('Zuwachs, nächste Figur und Tabelle stimmen; Formen und Lücken wechseln', () => {
    const gesehen = new Set<string>()
    for (let k = 0; k < 300; k++) {
      const b = station9Leicht(`kind${k % 9}`, 1 + k * 41)
      const A = (n: number) => hoelzchenAnzahl(b.form, n)
      expect(b.z).toBe(hoelzchenZuwachs(b.form))
      expect(b.tabelle).toEqual([1, 2, 3, 4, 5].map(A))
      expect(A(2) - A(1)).toBe(b.z)
      expect(b.fragen).toHaveLength(3)
      expect(b.fragen[0].optionen![b.fragen[0].richtig]).toBe('immer gleich viel')
      expect(b.fragen[1].richtig).toBe(b.z)
      expect(b.fragen[2].richtig).toBe(A(b.n + 1))
      expect(b.anzahlN).toBe(A(b.n))
      expect(b.leer).toHaveLength(2)
      expect(new Set(b.leer).size).toBe(2)
      b.leer.forEach((i) => expect(i >= 1 && i <= 4).toBe(true))
      for (const f of b.fragen) expect(f.fehler.every((e) => e.antwort !== String(f.richtig))).toBe(true)
      gesehen.add(`${b.form}-${b.n}-${b.leer.join(',')}`)
    }
    expect(gesehen.size).toBeGreaterThanOrEqual(15)
  })
})

describe('Schritt 2: Die Regel beschreiben (c1 bis c8)', () => {
  const niveaus = ['leicht', 'mittel', 'schwer'] as const
  it('Führung: leicht ohne, mittel zeigen/zusammen, schwer allein; vorgegebene Lücken sind richtig und nicht alle', () => {
    for (const niveau of niveaus) for (const nr of [1, 2, 3, 4, 5, 6, 7, 8] as const) for (let k = 0; k < 100; k++) {
      const d = regelStation(nr, `kind${k % 5}`, 1 + k * 71, niveau)
      const f = d.aufgaben.map((a) => a.fuehrung)
      if (niveau === 'leicht') expect(f.every((x) => x === undefined)).toBe(true)
      if (niveau === 'mittel') { expect(f[0]).toBe('zeigen'); expect(f[1]).toBe('zusammen') }
      if (niveau === 'schwer') expect(f[0]).toBe('allein')
      for (const a of d.aufgaben) {
        if (a.vorgabe) expect(a.vorgabe.length).toBeLessThan(a.luecken.length)
        if (a.fuehrung === 'zeigen') expect(a.vorgabe || a.beispiel).toBeTruthy()
        if (a.frei) { expect(a.frei.muster.length).toBeGreaterThan(20); expect(a.luecken).toHaveLength(0) }
      }
    }
  })
  it('Mittel und schwer: mehr Eingabe als Auswahl, weit entfernte Figur in c2 stimmt', () => {
    for (let k = 0; k < 200; k++) {
      for (const niveau of ['mittel', 'schwer'] as const) {
        const c2 = regelStation(2, `kind${k % 5}`, 1 + k * 73, niveau)
        const far = [...c2.aufgaben].reverse().find((a) => /Figur \d+ hat/.test(a.teile[0]))!
        const m = Number(/Figur (\d+) hat/.exec(far.teile[0])![1])
        expect(m).toBeGreaterThanOrEqual(niveau === 'mittel' ? 8 : 11)
        if (c2.bild.art !== 'zahlen') throw new Error('Zahlen erwartet')
        const zahlen = (c2.bild.reihen[0].zahlen as (number | null)[])
        const dz = Number(c2.aufgaben[1].luecken[0].richtig)
        /* Aus der Reihe nachgerechnet: Figur 6 plus Sprünge mal Zuwachs */
        const sechs = c2.aufgaben[0].imBild!.includes(5) ? Number(c2.aufgaben[0].luecken[c2.aufgaben[0].imBild!.indexOf(5)].richtig) : (zahlen[5] as number)
        expect(Number(far.luecken[0].richtig)).toBe(sechs + (m - 6) * dz)
        const c1 = regelStation(1, `kind${k % 5}`, 1 + k * 79, niveau)
        expect(c1.aufgaben.filter((a) => !a.antippen)[1].luecken[0].art).toBe('zahl')
      }
    }
  })
  it('Lücken sind lösbar: Auswahl enthält die richtige Antwort genau einmal, keine doppelten Antworten, Sätze passen zu den Lücken', () => {
    for (const niveau of niveaus) for (const nr of [1, 2, 3, 4, 5, 6, 7, 8] as const) for (let k = 0; k < 150; k++) {
      const d = regelStation(nr, `kind${k % 7}`, 1 + k * 37, niveau)
      expect(d.aufgaben.length).toBeGreaterThanOrEqual(niveau === 'leicht' && nr !== 3 ? 2 : 1)
      for (const a of d.aufgaben) {
        if (!a.bogen) expect(a.teile).toHaveLength(a.luecken.length + 1)
        expect(a.hinweise.length).toBeGreaterThan(0)
        if (a.karten) {
          /* Kartenstapel: jede richtige Antwort liegt als eigene Karte bereit, keine Karte doppelt */
          expect(new Set(a.karten).size).toBe(a.karten.length)
          for (const l of a.luecken) expect(l.art).toBe('karte')
          const gebraucht = a.luecken.map((l) => l.richtig)
          expect(new Set(gebraucht).size).toBe(gebraucht.length)
          for (const r of gebraucht) expect(a.karten).toContain(r)
          expect(a.karten.length).toBeGreaterThan(a.luecken.length)
        }
        if (a.bogen) {
          expect(a.luecken).toHaveLength(5)
          expect(new Set(a.luecken.map((l) => l.richtig)).size).toBe(1)
        }
        for (const l of a.luecken) {
          if (l.art === 'wahl') {
            expect(l.optionen!.length).toBeGreaterThanOrEqual(4)
            expect(new Set(l.optionen).size).toBe(l.optionen!.length)
            expect(l.optionen!.filter((o) => o === l.richtig)).toHaveLength(1)
          } else if (l.art === 'zahl') expect(Number.isInteger(Number(l.richtig))).toBe(true)
        }
      }
    }
  })
  it('c1: gezählte Zahlen und Zuwachs stimmen mit der Reihe überein', () => {
    for (const niveau of niveaus) for (let k = 0; k < 200; k++) {
      const d = regelStation(1, `kind${k % 5}`, 1 + k * 53, niveau)
      const [zaehlen, zuwachs, start] = d.aufgaben.filter((a) => !a.antippen)
      const m = Number(/Figur (\d+)/.exec(zaehlen.teile[0])![1])
      const A1 = Number(zaehlen.luecken[0].richtig)
      const A2 = Number(zaehlen.luecken[1].richtig)
      expect(Number(zuwachs.luecken[0].richtig)).toBe(A2 - A1)
      expect(zuwachs.teile[0]).toContain(`Figur ${m} zu Figur ${m + 1}`)
      if (d.bild.art === 'plaettchen') {
        expect(A1).toBe(d.bild.s + d.bild.k)
        expect(Number(zuwachs.luecken[0].richtig)).toBe(d.bild.k)
        expect(Number(start.luecken[0].richtig)).toBe(d.bild.s)
      } else {
        expect(d.bild.art).toBe('hoelzchen')
        if (d.bild.art === 'hoelzchen') { expect(A1).toBe(hoelzchenAnzahl(d.bild.form, m)); expect(A2 - A1).toBe(hoelzchenZuwachs(d.bild.form)); expect(d.bild.bis).toBe(m + 1) }
      }
    }
  })
  it('c2: fehlende Zahlen ergeben eine gleichmässige Reihe, mindestens zwei Nachbarn sind sichtbar', () => {
    for (const niveau of niveaus) for (let k = 0; k < 200; k++) {
      const d = regelStation(2, `kind${k % 5}`, 1 + k * 59, niveau)
      if (d.bild.art !== 'zahlen') throw new Error('Zahlenreihe erwartet')
      const zahlen = d.bild.reihen[0].zahlen
      const fehl = d.aufgaben[0].luecken.map((l) => Number(l.richtig))
      let j = 0
      const voll = zahlen.map((v) => (v === null ? fehl[j++] : v))
      const dz = voll[1] - voll[0]
      voll.forEach((v, i) => { if (i > 0) expect(v - voll[i - 1]).toBe(dz) })
      expect(Number(d.aufgaben[1].luecken[0].richtig)).toBe(dz)
      /* Die Lücken stehen direkt in der Reihe: eine Lücke pro Fragezeichen, in dieser Reihenfolge */
      const imBild = d.aufgaben[0].imBild ?? []
      expect(imBild).toEqual(zahlen.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0))
      expect(imBild.length).toBe(d.aufgaben[0].luecken.length)
      expect(d.aufgaben[0].auftragText).toBeTruthy()
      expect(zahlen.some((v, i) => v !== null && i < 5 && zahlen[i + 1] !== null)).toBe(true)
      if (niveau !== 'leicht') expect(Number(d.aufgaben[2].luecken[0].richtig)).toBe(voll[0] - dz)
    }
  })
  it('c3: die ganze Regel stimmt mit der Reihe, Zahlwörter stimmen mit den Zahlen', () => {
    for (const niveau of niveaus) for (let k = 0; k < 200; k++) {
      const d = regelStation(3, `kind${k % 5}`, 1 + k * 61, niveau)
      const letzte = d.aufgaben[d.aufgaben.length - 1]
      const ganz = letzte.frei ? letzte.frei.muster : letzte.luecken[0].richtig
      if (niveau === 'schwer') expect(letzte.frei).toBeTruthy()
      const woerter = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn']
      if (d.bild.art === 'plaettchen') {
        expect(ganz).toContain(`Das Startstück hat ${d.bild.s} Plättchen.`)
        expect(ganz).toContain(`kommen ${d.bild.k} dazu`)
        if (d.aufgaben[0].luecken[0].art === 'zahl') {
          expect(Number(d.aufgaben[0].luecken[0].richtig)).toBe(d.bild.k)
          expect(Number(d.aufgaben[1].luecken[0].richtig)).toBe(d.bild.s)
        } else {
          expect(d.aufgaben[0].luecken[0].richtig.startsWith(woerter[d.bild.k] ?? '')).toBe(true)
          expect(d.aufgaben[1].luecken[0].richtig.startsWith(d.bild.s === 1 ? 'einem' : woerter[d.bild.s])).toBe(true)
        }
      } else if (d.bild.art === 'hoelzchen') {
        expect(ganz).toContain(`beginnt mit ${hoelzchenAnzahl(d.bild.form, 1)} Hölzchen`)
        expect(ganz).toContain(`kommen ${hoelzchenZuwachs(d.bild.form)} dazu`)
      }
    }
  })
  it('c4: die schneller wachsende Reihe ist die mit dem grösseren Zuwachs, nicht mit den grösseren Zahlen; Startstück stimmt', () => {
    for (const niveau of niveaus) for (let k = 0; k < 300; k++) {
      const d = regelStation(4, `kind${k % 5}`, 1 + k * 67, niveau)
      if (d.bild.art !== 'zahlen') throw new Error('Zahlenreihen erwartet')
      const [A, B] = d.bild.reihen.map((r) => r.zahlen as number[])
      const kA = A[1] - A[0]
      const kB = B[1] - B[0]
      expect(kA).not.toBe(kB)
      expect(d.aufgaben[0].luecken[0].richtig).toBe(kA > kB ? 'Reihe A' : 'Reihe B')
      expect(Number(d.aufgaben[1].luecken[0].richtig)).toBe(kA)
      expect(Number(d.aufgaben[1].luecken[1].richtig)).toBe(kB)
      /* Der Denkfehler lockt: Die langsamere Reihe beginnt höher */
      const schnell = kA > kB ? A : B
      const langsam = kA > kB ? B : A
      expect(langsam[0]).toBeGreaterThan(schnell[0])
      if (niveau !== 'leicht') {
        const sA = A[0] - kA
        const sB = B[0] - kB
        expect(d.aufgaben[2].luecken[0].richtig).toBe(sA > sB ? 'Reihe A' : 'Reihe B')
      }
    }
  })
  it('Aufgaben wechseln von Kind zu Kind', () => {
    for (const niveau of niveaus) for (const nr of [1, 2, 3, 4, 5, 6, 7, 8] as const) {
      const gesehen = new Set<string>()
      for (let k = 0; k < 30; k++) { const d = regelStation(nr, `kind${k}`, 5, niveau); gesehen.add(JSON.stringify([d.bild, d.aufgaben.map((a) => a.luecken.map((l) => [l.richtig, [...(l.optionen ?? [])].sort()]))])) }
      expect(gesehen.size).toBeGreaterThanOrEqual(10)
    }
  })
})
