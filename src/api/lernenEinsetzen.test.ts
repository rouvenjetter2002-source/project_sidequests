import { describe, expect, it } from 'vitest'
import { einsetzenStation, einsetzenSchritt, lektion1Niveau } from './lernenL1'

const niveaus = ['mittel', 'schwer'] as const
const nrs = [1, 2, 3, 4, 5] as const
/** Aus der Zahlenreihe oder dem Bild: Zuwachs und Startstück */
const reihe = (d: ReturnType<typeof einsetzenStation>) => {
  const b = d.bild
  if (b.art === 'plaettchen') return { z: b.k, s0: b.s }
  if (b.art === 'zahlen') { const q = b.reihen[0].zahlen as number[]; return { z: q[1] - q[0], s0: 2 * q[0] - q[1] } }
  throw new Error('Bild')
}
const A = (r: { z: number; s0: number }, n: number) => r.s0 + r.z * n
const zahlenIn = (t: string) => (t.match(/\d+/g) ?? []).map(Number)

describe('Schritt 4: Zahlen einsetzen (e1 bis e5)', () => {
  it('Aufbau, Führung, Auswahl mit 4 verschiedenen Antworten', () => {
    for (const niveau of niveaus) for (const nr of nrs) for (let k = 0; k < 120; k++) {
      const d = einsetzenStation(nr, `kind${k % 6}`, 1 + k * 31, niveau)
      expect(d.aufgaben.length).toBeGreaterThanOrEqual(3)
      const f = d.aufgaben.map((a) => a.fuehrung)
      if (niveau === 'mittel') { expect(f[0]).toBe('zeigen'); expect(f[1]).toBe('zusammen') } else expect(f[0]).toBe('allein')
      for (const a of d.aufgaben) {
        expect(a.teile).toHaveLength(a.luecken.length + 1)
        expect(a.hinweise.length).toBeGreaterThan(0)
        if (a.fuehrung === 'zeigen') expect(a.beispiel).toBeTruthy()
        for (const l of a.luecken) if (l.art === 'wahl') {
          expect(l.optionen!.length).toBeGreaterThanOrEqual(4)
          expect(new Set(l.optionen).size).toBe(l.optionen!.length)
          expect(l.optionen!.filter((o) => o === l.richtig)).toHaveLength(1)
        }
      }
    }
  })

  it('Einstiegs-Animation (e1, e2): Zahlen stimmen mit der Reihe im Bild überein', () => {
    for (const niveau of niveaus) for (const nr of [1, 2] as const) for (let k = 0; k < 100; k++) {
      const d = einsetzenStation(nr, `kind${k % 6}`, 1 + k * 13, niveau)
      const t = reihe(d); const v = d.vorfuehrung!
      expect(v).toBeTruthy()
      expect([v.z, v.s0]).toEqual([t.z, t.s0])
      expect(v.term).toBe(`${t.z}n+${t.s0}`)
      expect(v.saetze).toHaveLength(4)
      expect(v.saetze[3]).toContain(String(t.s0 + t.z * v.fig))
      expect(v.fig).toBeGreaterThanOrEqual(1)
      expect(v.fig).toBeLessThanOrEqual(3)
      /* Die vorgeführte Figur wird in den Aufgaben nicht abgefragt */
      const abgefragt = d.aufgaben.flatMap((a) => (a.teile[0].match(/n = (\d+)/) ?? []).slice(1).map(Number))
      expect(abgefragt).not.toContain(v.fig)
    }
  })

  it('Alle Rechnungen nachgerechnet', () => {
    for (const niveau of niveaus) for (let k = 0; k < 150; k++) {
      const kind = `kind${k % 6}`, s = 1 + k * 41
      const r1 = einsetzenStation(1, kind, s, niveau); const t = reihe(r1)
      const m = Number(/Figur (\d+) wird aus n/.exec(r1.aufgaben[0].teile[0])![1])
      expect(r1.aufgaben[0].luecken.map((l) => Number(l.richtig))).toEqual([t.z, t.s0])
      expect(Number(r1.aufgaben[1].luecken[0].richtig)).toBe(A(t, m))
      const m2 = Number(/n = (\d+) ein/.exec(r1.aufgaben[2].teile[0])![1])
      expect(Number(r1.aufgaben[2].luecken[0].richtig)).toBe(A(t, m2))
      const r2 = einsetzenStation(2, kind, s, niveau); const t2 = reihe(r2)
      expect(r2.aufgaben.slice(0, 2).map((a) => Number(a.luecken[0].richtig))).toEqual([A(t2, 1), A(t2, 3)])
      const p = Number(/n = (\d+) ein/.exec(r2.aufgaben[2].teile[0])![1])
      expect(Number(r2.aufgaben[2].luecken[0].richtig)).toBe(A(t2, p))
      expect(Number(r2.aufgaben[3].luecken[0].richtig)).toBe(t2.s0)
      const r3 = einsetzenStation(3, kind, s, niveau); const t3 = reihe(r3)
      const f = /^Figur (\d+): /.exec(r3.aufgaben[0].teile[0])![1]
      expect(r3.aufgaben[0].luecken.map((l) => Number(l.richtig))).toEqual([Number(f), A(t3, Number(f))])
      const f2 = Number(/^Figur (\d+) hat/.exec(r3.aufgaben[1].teile[0])![1])
      expect(Number(r3.aufgaben[1].luecken[0].richtig)).toBe(A(t3, f2))
      expect(Number(r3.aufgaben[2].luecken[0].richtig)).toBe(t3.z)
      if (niveau === 'schwer') {
        const [kk, wertK, zweiK] = zahlenIn(r3.aufgaben[3].teile[0])
        expect(wertK).toBe(A(t3, kk))
        expect(zweiK).toBe(2 * kk)
        expect(Number(r3.aufgaben[3].luecken[0].richtig)).toBe(A(t3, zweiK))
        expect(A(t3, 2 * kk)).toBeLessThan(2 * A(t3, kk))
      }
      const r4 = einsetzenStation(4, kind, s, niveau); const t4 = reihe(r4)
      const v = zahlenIn(r4.aufgaben[0].teile[0])[0]
      expect(Number(r4.aufgaben[0].luecken[0].richtig)).toBe(v - t4.s0)
      const kA = Number(r4.aufgaben[1].luecken[0].richtig)
      expect(A(t4, kA)).toBe(v)
      const v2 = zahlenIn(r4.aufgaben[2].teile[0])[0]
      expect(A(t4, Number(r4.aufgaben[2].luecken[0].richtig))).toBe(v2)
      if (niveau === 'schwer') expect(A(t4, Number(r4.aufgaben[4].luecken[0].richtig))).toBe(zahlenIn(r4.aufgaben[4].teile[0])[0])
      const r5 = einsetzenStation(5, kind, s, niveau); const t5 = reihe(r5)
      const m5 = Number(/Figur (\d+) richtig/.exec(r5.aufgaben[0].teile[0])![1])
      expect(r5.aufgaben[0].luecken[0].richtig).toBe(`${t5.z} ⋅ ${m5} + ${t5.s0} = ${A(t5, m5)}`)
      for (const o of r5.aufgaben[0].luecken[0].optionen!.filter((x) => x !== r5.aufgaben[0].luecken[0].richtig)) expect(Number(o.split('= ')[1])).not.toBe(A(t5, m5))
      const m6 = Number(/Figur (\d+) ist/.exec(r5.aufgaben[2].teile[0])![1])
      expect(Number(r5.aufgaben[2].luecken[0].richtig)).toBe(A(t5, m6))
    }
  })

  it('Keine Malzeichen bei Buchstaben, Hinweis 1 und 2 und Tipp verraten nie die Lösung', () => {
    for (const niveau of niveaus) for (const nr of nrs) for (let k = 0; k < 100; k++) {
      const d = einsetzenStation(nr, `kind${k % 6}`, 1 + k * 59, niveau)
      expect(JSON.stringify(d), `e${nr} ${niveau}`).not.toMatch(/\dn?\s*[⋅·*]\s*n|n\s*[⋅·*]/)
      for (const a of d.aufgaben) for (const l of a.luecken) {
        if (l.art !== 'zahl' || Number(l.richtig) < 10) continue
        const re = new RegExp(`(^|[^\\d])${l.richtig}([^\\d]|$)`)
        for (const h of a.hinweise.slice(0, 2)) expect(h, `e${nr} ${niveau}`).not.toMatch(re)
        if (nr !== 5) expect(a.tipp, `e${nr} ${niveau}`).not.toMatch(re)
      }
    }
  })

  it('Jedes Kind bekommt andere Aufgaben; leicht hat keinen Schritt 4, mittel und schwer schon', () => {
    for (const niveau of niveaus) for (const nr of nrs) {
      const gesehen = new Set<string>()
      for (let k = 0; k < 30; k++) { const d = einsetzenStation(nr, `kind${k}`, 5, niveau); gesehen.add(JSON.stringify([d.bild, d.aufgaben.map((a) => [a.teile, a.luecken.map((l) => [l.richtig, [...(l.optionen ?? [])].sort()])])])) }
      expect(gesehen.size, `e${nr} ${niveau}`).toBeGreaterThanOrEqual(10)
    }
    expect(lektion1Niveau('leicht', 'k').map((x) => x.id)).not.toContain('schritt-4')
    expect(lektion1Niveau('mittel', 'k').map((x) => x.id)).toContain('schritt-4')
    expect(einsetzenSchritt('k', 'schwer', {}).stationen).toHaveLength(5)
  })
})

describe('Schritt 4: neue Aufgaben in e1 und e2 nachgerechnet', () => {
  /** Zuwachs und Startstück aus der Aufgabe: «Aus zn+s wird …» steht im Text von e1 */
  it('e1: Karten-Rechnung und e2: Tabelle stimmen mit dem Term überein', () => {
    for (const niveau of ['mittel', 'schwer'] as const) for (let k = 0; k < 150; k++) {
      const d1 = einsetzenStation(1, `kind${k % 6}`, 1 + k * 29, niveau)
      const [, z, s0] = /Aus (\d+)n\+(\d+) wird/.exec(d1.aufgaben[0].teile[0])!.map(Number) as [number, number, number]
      const karte = d1.aufgaben.find((a) => /^Für Figur \d+ rechnest du $/.test(a.teile[0]))!
      const q = Number(/Figur (\d+)/.exec(karte.teile[0])![1])
      expect(karte.luecken.map((l) => l.richtig)).toEqual([`${z} ⋅ ${q}`, `${s0}`])
      for (const l of karte.luecken) expect(karte.karten).toContain(l.richtig)
      expect(new Set(karte.karten).size).toBe(karte.karten!.length)
      const d2 = einsetzenStation(2, `kind${k % 6}`, 1 + k * 29, niveau)
      const tab = d2.aufgaben.find((a) => /^Mit \d+n\+\d+: Figur /.test(a.teile[0]))!
      const [, z2, s2] = /^Mit (\d+)n\+(\d+): /.exec(tab.teile[0])!.map(Number) as [number, number, number]
      const ps = [/Figur (\d+) hat $/.exec(tab.teile[0])![1], /Figur (\d+) hat $/.exec(tab.teile[1])![1], /Figur (\d+) hat $/.exec(tab.teile[2])![1]].map(Number)
      expect(tab.luecken.map((l) => Number(l.richtig))).toEqual(ps.map((n) => z2 * n + s2))
    }
  })

  it('e4 und e5: neue Aufgaben stimmen', () => {
    for (const niveau of ['mittel', 'schwer'] as const) for (let k = 0; k < 150; k++) {
      const d4 = einsetzenStation(4, `kind${k % 6}`, 1 + k * 31, niveau)
      const [, z, s0] = /Probe: (\d+) ⋅ \d+ \+ (\d+) = /.exec(d4.aufgaben.find((a) => /^Probe: /.test(a.teile[0]))!.teile[0])!.map(Number) as [number, number, number]
      const schritt = d4.aufgaben.find((a) => / Was rechnest du zuerst\? $/.test(a.teile[0]))
      if (schritt) {
        const zahlA = Number(/Eine Figur hat (\d+) /.exec(schritt.teile[0])![1])
        expect(schritt.luecken[0].richtig).toBe(`${zahlA} − ${s0}`)
        expect((zahlA - s0) % z).toBe(0)
        expect(new Set(schritt.luecken[0].optionen).size).toBe(4)
      }
      const gibt = d4.aufgaben.find((a) => /^Gibt es eine Figur mit /.test(a.teile[0]))
      if (gibt) {
        const n = Number(/mit (\d+) /.exec(gibt.teile[0])![1])
        expect((n - s0) % z).not.toBe(0)
        expect(gibt.luecken[0].richtig).toBe('Nein, die Zahl kommt in der Reihe nicht vor.')
      }
      const d5 = einsetzenStation(5, `kind${k % 6}`, 1 + k * 31, niveau)
      const lena = d5.aufgaben.find((a) => /^Lena rechnet/.test(a.teile[0]))!
      const [, z5, s5, erg] = /: (\d+) ⋅ \d+ \+ (\d+) = (\d+)\./.exec(lena.teile[0])!.map(Number) as [number, number, number, number]
      expect(erg).toBe(z5 * z5 + s5)
      expect(new Set(lena.luecken[0].optionen).size).toBe(4)
      const selbst = d5.aufgaben.find((a) => /^Richtig ist: /.test(a.teile[0]))!
      const [, zz, mm, ss] = /^Richtig ist: (\d+) ⋅ (\d+) \+ (\d+) = /.exec(selbst.teile[0])!.map(Number) as [number, number, number, number]
      expect(Number(selbst.luecken[0].richtig)).toBe(zz * mm + ss)
      expect(mm).not.toBe(zz)
    }
  })
})
