import { describe, expect, it } from 'vitest'
import { dezimalAufgaben, dezimalAuswahl, DEZIMAL_NAMEN, DEZIMAL_VORLAGEN, dezimalWeg } from './dezimalAufgaben'
import { besteVerteilung, dez, gefaerbt, liesT, nurDezimal, pruefeSpielD, spielBereitD, spielLoesungD, spielStartD, verteilungen, type DezimalSpiel } from './dezimalSpiel'
import { eingabeStimmt } from './erklaerungAufgabe'
import type { Aufgabe } from './types'

const alle = DEZIMAL_VORLAGEN.map((v): [string, Aufgabe[]] => [v, dezimalAufgaben(v)])
const stufe = (n: number) => alle.filter(([v]) => v.startsWith(`dezimal${n}-`))
const spielVon = (a: Aufgabe) => a.spiel as DezimalSpiel
const WERT: Record<string, number> = { Einer: 1000, Einern: 1000, Zehntel: 100, Zehnteln: 100, Hundertstel: 10, Hundertsteln: 10, Tausendstel: 1 }
const SCHOKO: Record<string, number> = { Tafel: 1000, Tafeln: 1000, Reihe: 100, Reihen: 100, Stückchen: 10 }
/** Alle Zahlen eines Textes in Tausendsteln */
const zahlenIn = (t: string) => [...t.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Math.round(Number(m[0]) * 1000))
/** Wert einer Karte in Tausendsteln: {5|8}, 58% oder 0.6 */
const kartenWert = (t: string) => { const b = t.match(/^\{(\d+)\|(\d+)\}$/); return b ? (Number(b[1]) * 1000) / Number(b[2]) : t.endsWith('%') ? Number(t.slice(0, -1)) * 10 : Number(t) * 1000 }
const SCHRITT: Record<string, number> = { Ganze: 1000, Zehntel: 100, Hundertstel: 10 }
/** Rundet mit Ziffern statt mit Rechnen: die Ziffer rechts von der gesuchten Stelle entscheidet */
const gerundet = (t: number, schritt: number) => { const text = String(t).padStart(4, '0'), n = String(schritt).length - 1; return (Number(text.slice(0, -n)) + (Number(text.at(-n)) >= 5 ? 1 : 0)) * schritt }
/** Rechnet die Lösung unabhängig aus dem Fragetext (oder dem Bild) neu aus, in Tausendsteln */
function nachgerechnet(a: Aufgabe): number {
  const s = spielVon(a), f = a.frage
  if (f.startsWith('Welche Zahl liegt genau')) { const [x, y] = zahlenIn(f); return (x + y) / 2 }
  if (f.startsWith('Runde ')) { const [, x, auf] = f.match(/^Runde ([\d.]+) auf (\w+)\.$/)!; return gerundet(Math.round(Number(x) * 1000), SCHRITT[auf]) }
  if (f.includes('solche Zahl?')) {
    const stellen = f.includes('hat zwei Ziffern') ? 10 : 1, regeln = [...f.matchAll(/[Aa]uf (\w+) gerundet (?:ergibt sie )?([\d.]+\d)/g)].map((m) => [SCHRITT[m[1]], Math.round(Number(m[2]) * 1000)])
    expect(regeln.length).toBe(a.schwierigkeit! - 1)
    const passt = Array.from({ length: 10000 / stellen }, (_, i) => i * stellen).filter((x) => regeln.every(([s, z]) => gerundet(x, s) === z))
    return f.includes('kleinste') ? passt[0] : passt.at(-1)!
  }
  if (f.startsWith('Wie viele Zahlen')) { const [x, y] = zahlenIn(f.split('?')[0]); let n = 0; for (let k = x + 1; k < y; k++) if (k.toString().at(-1) !== '0') n++; return n * 1000 }
  if (s.art === 'dZahl' && s.schoko) return s.schoko.t * 1000 + s.schoko.r * 100 + s.schoko.s * 10
  if (s.art === 'dZahl' && s.skala) { const { von, gross, teile, wert } = s.skala, strich = gross / teile; expect((wert - von) % strich).toBe(0); expect(wert).toBeGreaterThan(von); expect(wert).toBeLessThan(von + 2 * gross); return wert }
  if (s.art === 'dZahl' && s.ziffer) { const [, z, zahl] = f.match(/Ziffer (\d) in ([\d.]+) wert/)!, nach = zahl.split('.')[1].indexOf(z); expect(s.ziffer.text[s.ziffer.stelle]).toBe(z); return Number(z) * [100, 10][nach] }
  if (s.art === 'dLegen') return Math.round(Number(f.match(/Lege ([\d.]+)\./)![1]) * 1000)
  if (s.art === 'dSchieben') { const [, zahl, k, von, zu] = f.match(/liegt ([\d.]+)\. Schiebe (ein|zwei) Plättchen von den (\w+) zu den (\w+)\./)!; return Math.round(Number(zahl) * 1000) + (k === 'ein' ? 1 : 2) * (WERT[zu] - WERT[von]) }
  if (s.art === 'dVerteilen') {
    const [, k, art, , g] = f.match(/alle (\d) Plättchen .* Lege die (kleinste|grösste) Zahl, die (grösser|kleiner) als ([\d.]+) ist/)!, werte: number[] = []
    for (let e = 0; e <= +k; e++) for (let z = 0; z <= +k - e; z++) werte.push(e * 1000 + z * 100 + (+k - e - z) * 10)
    return art === 'kleinste' ? Math.min(...werte.filter((w) => w > +g * 1000)) : Math.max(...werte.filter((w) => w < +g * 1000))
  }
  if (f.includes('Funkspruch')) return [...f.matchAll(/(\d+) (Einer|Zehntel|Hundertstel|Tausendstel)/g)].reduce((x, m) => x + Number(m[1]) * WERT[m[2]], 0)
  return [...f.split('Du hast')[1].matchAll(/(\d+) (Reihen?|Stückchen)/g)].reduce((x, m) => x + Number(m[1]) * SCHOKO[m[2]], 0)
}
const erreicht = (a: Aufgabe): number => {
  const s = spielVon(a), l = spielLoesungD(s)
  return s.art === 'dZahl' ? liesT(l[0]) : s.art === 'dSchieben' ? liesT(l[3]) : Number(l[0]) * 1000 + Number(l[1]) * 100 + Number(l[2]) * 10
}

describe('Dezimalzahlen', () => {
  it('genug verschiedene Aufgaben', () => {
    for (const [v, l] of alle) {
      expect(DEZIMAL_NAMEN[v]).toBeTruthy()
      for (const g of [1, 2, 3]) { const m = l.filter((a) => a.schwierigkeit === g); expect(m.length, `${v} ${g}`).toBeGreaterThanOrEqual(30); expect(new Set(m.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size).toBe(m.length) }
    }
    for (const s of [1, 2, 3]) { const n = stufe(s).reduce((x, [, l]) => x + l.length, 0); expect(n).toBeGreaterThanOrEqual(400); expect(n).toBeLessThanOrEqual(600) }
  })
  it.each([...stufe(1), ...[...stufe(2), ...stufe(3)].map(([v, l]): [string, Aufgabe[]] => [v, l.filter((a) => a.spiel && spielVon(a).art === 'dZahl')]).filter(([, l]) => l.length)])('%s: Lösung nachgerechnet, Rückmeldungen stimmen', (_, l) => {
    for (const a of l) {
      const s = spielVon(a), wert = nachgerechnet(a), start = spielStartD(s)
      expect(erreicht(a), a.frage).toBe(wert)
      expect(pruefeSpielD(s, spielLoesungD(s)).richtig, a.frage).toBe(true)
      expect(spielBereitD(s, start)).toBe(false); expect(pruefeSpielD(s, start).richtig).toBe(false)
      if (s.art === 'dZahl' || s.art === 'dSchieben') {
        const mit = (x: string) => pruefeSpielD(s, s.art === 'dZahl' ? [x] : [...start.slice(0, 3), x])
        expect(mit(dez(wert).replace('.', ',')).richtig).toBe(true)
        if (dez(wert).includes('.')) expect(mit(`${dez(wert)}0`).richtig).toBe(true)
        expect(new Set(s.fehler.map((f) => f.wert)).size).toBe(s.fehler.length)
        for (const f of s.fehler) { const p = mit(dez(f.wert)); expect(p.richtig, a.frage).toBe(false); expect(p.rueck).toBe(f.text) }
        for (const t of [s.tipp, ...s.fehler.map((f) => f.text), ...a.hinweise]) expect(t.match(/\d+(\.\d+)?/g)?.map(Number) ?? [], `${a.frage} ${t}`).not.toContain(wert / 1000)
      }
    }
  })
  it('Siegerpodest', () => {
    for (const a of dezimalAufgaben('dezimal2-podest')) {
      if (a.schwierigkeit === 1) {
        const w = a.antworten.map((x) => zahlenIn(x.text)[0])
        expect(w[a.richtig]).toBe(Math.max(...w)); expect(new Set(w).size).toBe(4); expect(a.mischen).toBe(true)
        a.antworten.forEach((x, i) => { if (i !== a.richtig) { expect(x.feedback).not.toContain(dez(w[a.richtig])); if (x.feedback!.includes('mehr Ziffern')) expect(dez(w[i]).length).toBeGreaterThan(dez(w[a.richtig]).length) } })
        continue
      }
      const s = spielVon(a), l = spielLoesungD(s)
      expect(pruefeSpielD(s, l).richtig).toBe(true); expect(spielBereitD(s, l)).toBe(true); expect(spielBereitD(s, spielStartD(s))).toBe(false)
      if (s.art === 'dOrdnen') {
        const w = l.map((x) => Math.round(Number(x) * 1000)); for (let i = 1; i < w.length; i++) expect(w[i]).toBeGreaterThan(w[i - 1]); expect([...w].sort()).toEqual([...s.zahlen].sort())
        const p = pruefeSpielD(s, s.zahlen.map(dez)), [x, y] = zahlenIn(p.rueck); expect(p.richtig).toBe(false); expect(x).toBeGreaterThan(y)
      } else {
        const [, oben, , unten] = zahlenIn(a.frage), [, vor, nach] = a.frage.match(/(\d\.)□(\d)\sm/)!, passt = Array.from({ length: 10 }, (_, z) => z).filter((z) => { const w = Math.round(Number(`${vor}${z}${nach}`) * 1000); return w < oben && w > unten })
        expect(l.flatMap((x, i) => (x ? [i] : []))).toEqual(passt); expect(passt.length).toBeGreaterThanOrEqual(2)
        const eine = l.map((x, i) => (i === passt[0] ? x : '')); expect(pruefeSpielD(s, eine)).toMatchObject({ richtig: false, rueck: 'Das stimmt, aber es gibt noch eine andere Ziffer.' })
        expect(pruefeSpielD(s, l.map((_, i) => (i === passt.at(-1)! + 1 ? '1' : ''))).rueck).toContain('weiter als Platz 1')
      }
    }
  })
  it('Zahlen legen: Es gibt genau eine beste Zahl', () => {
    const reihen = (l: string[]): string[][] => (l.length ? l.flatMap((x, i) => reihen(l.filter((_, k) => k !== i)).map((r) => [x, ...r])) : [[]])
    for (const a of dezimalAufgaben('dezimal2-karten')) {
      const s = spielVon(a), ziffern = a.frage.match(/Karten ([\d, und]+?) die/)![1].match(/\d/g)!, ziel = Number(a.frage.match(/bei (\d) liegt/)?.[1]), wert = (l: string[]) => Math.round(Number(`${l[0]}.${l.slice(1).join('')}`) * 1000)
      const abstand = (l: string[]) => (a.frage.includes('grösste') ? -wert(l) : a.frage.includes('kleinste') ? wert(l) : Math.abs(wert(l) - ziel * 1000)), sortiert = reihen(ziffern).sort((x, y) => abstand(x) - abstand(y))
      expect(abstand(sortiert[0])).toBeLessThan(abstand(sortiert[1])); expect(spielLoesungD(s), a.frage).toEqual(sortiert[0])
      for (const r of sortiert) { const p = pruefeSpielD(s, r); expect(p.richtig).toBe(r === sortiert[0]); if (r !== sortiert[0] && !Number.isNaN(ziel)) expect(p.rueck).toContain(`Deine Zahl ist ${dez(abstand(r))} von ${ziel} entfernt`) }
    }
  })
  it('Dazwischen: Jede Zahl zwischen den Grenzen zählt', () => {
    for (const a of dezimalAufgaben('dezimal2-zwischen').filter((x) => x.schwierigkeit === 1)) {
      const s = spielVon(a), [x, y] = zahlenIn(a.frage), t = x / 1000
      for (const gut of [t + 0.01, t + 0.05, t + 0.037, t + 0.0999]) expect(pruefeSpielD(s, [gut.toFixed(4)]).richtig).toBe(true)
      expect(pruefeSpielD(s, [dez(x)]).rueck).toContain('Grenze'); expect(pruefeSpielD(s, [dez(y + 10)]).rueck).toContain('grösser'); expect(pruefeSpielD(s, [dez(x - 1)]).rueck).toContain('kleiner')
      expect(pruefeSpielD(s, spielLoesungD(s)).richtig).toBe(true)
    }
  })
  it('Zähler: immer gleich weit, die Tipps verraten nichts', () => {
    for (const a of dezimalAufgaben('dezimal2-zaehler')) {
      const s = spielVon(a) as Extract<DezimalSpiel, { art: 'dFolge' }>, l = spielLoesungD(s), w = [...s.da, ...l.map((x) => Math.round(Number(x) * 1000))]
      expect(new Set(w.slice(1).map((x, i) => x - w[i])).size).toBe(1); expect(pruefeSpielD(s, l).richtig).toBe(true); expect(s.fehlt).toHaveLength(a.schwierigkeit === 1 ? 1 : 2)
      for (const f of s.fehler) { const p = pruefeSpielD(s, [dez(f.wert), ...l.slice(1)]); expect(p.richtig).toBe(false); expect(p.rueck).toBe(f.text); expect(zahlenIn(f.text)).not.toContain(s.fehlt[0]) }
      if (l.length > 1) expect(pruefeSpielD(s, [l[0], '0']).rueck).toContain('Die erste Zahl stimmt')
    }
  })
  it('Runden: Die Kugel liegt zwischen den richtigen Zahlen, 8 zählt wie 8.0', () => {
    for (const a of dezimalAufgaben('dezimal3-kugel')) {
      const s = spielVon(a) as Extract<DezimalSpiel, { art: 'dZahl' }>
      expect(!!s.huegel).toBe(a.schwierigkeit === 1)
      if (s.huegel) { expect(s.huegel.a).toBeLessThan(s.huegel.x); expect(s.huegel.b).toBeGreaterThan(s.huegel.x); expect([s.huegel.a, s.huegel.b]).toContain(s.wert) }
      expect(spielLoesungD(s)[0].split('.')[1]?.length ?? 0, a.frage).toBe(a.frage.includes('Ganze') ? 0 : a.frage.includes('Zehntel') ? 1 : 2)
      expect(pruefeSpielD(s, [String(s.wert / 1000)]).richtig).toBe(true)
    }
  })
  it('Karten antippen: genau die passenden, die Tipps stimmen', () => {
    for (const a of [...dezimalAufgaben('dezimal3-rueckwaerts'), ...dezimalAufgaben('dezimal3-kleider')].filter((x) => spielVon(x).art === 'dWaehle')) {
      const s = spielVon(a) as Extract<DezimalSpiel, { art: 'dWaehle' }>, ziel = kartenWert(a.frage.match(/(?:gerundet|viel wie) (\{\d+\|\d+\}|[\d.]+%|\d+(?:\.\d+)?)/)![1])
      const passt = s.karten.map((k) => (a.frage.includes('gerundet') ? gerundet(Math.round(kartenWert(k)), 100) : kartenWert(k))).map((w) => Math.abs(w - ziel) < 1e-6), l = spielLoesungD(s)
      expect(l.map(Boolean), a.frage).toEqual(passt); expect(new Set(s.karten).size).toBe(s.karten.length); expect(passt.filter(Boolean).length).toBeGreaterThanOrEqual(2)
      expect(pruefeSpielD(s, l).richtig).toBe(true); expect(spielBereitD(s, spielStartD(s))).toBe(false)
      const eine = passt.indexOf(true); expect(pruefeSpielD(s, l.map((_, i) => (i === eine ? '1' : '')))).toMatchObject({ richtig: false, rueck: s.fehlt })
      s.karten.forEach((_, i) => { if (!passt[i]) expect(pruefeSpielD(s, l.map((x, k) => (k === i ? '1' : x)))).toMatchObject({ richtig: false, rueck: s.rueck[i] }) })
      s.karten.forEach((k, i) => { if (passt[i]) for (const t of s.rueck) expect(t.split(/[\s,]+/).map((w) => w.replace(/\.$/, '')), `${a.frage} ${t}`).not.toContain(k) })
    }
  })
  it('Hunderterfeld: Kästchen, Dezimalzahl und Rest', () => {
    for (const a of dezimalAufgaben('dezimal3-feld')) {
      const s = spielVon(a), l = spielLoesungD(s), w = kartenWert(a.frage.match(/Färbe (\S+) des/)?.[1] ?? '0')
      expect(pruefeSpielD(s, l).richtig).toBe(true); expect(spielBereitD(s, l)).toBe(true); expect(spielBereitD(s, spielStartD(s))).toBe(false)
      if (s.art === 'dFeld') {
        expect(gefaerbt(l[0]) * 10).toBeCloseTo(w); if (l.length > 1) expect(liesT(l[1])).toBeCloseTo(w)
        const andere = l[0].split('').reverse().join(''); expect(pruefeSpielD(s, [andere, ...l.slice(1)]).richtig).toBe(true)
        const mehr = l[0].replace('0', '1'); expect(pruefeSpielD(s, [mehr, ...l.slice(1)]).richtig).toBe(false)
        if (l.length > 1) expect(pruefeSpielD(s, [l[0], '0.999']).rueck).toContain('Das Feld stimmt')
      } else if (s.art === 'dProzent') {
        const [, blau, gelb] = a.frage.match(/sind ([\d.]+) blau und (\S+) /)!, rest = 1000 - kartenWert(blau) - kartenWert(gelb)
        expect(liesT(l[0])).toBeCloseTo(rest); expect(Number(l[1])).toBeCloseTo(rest / 10); expect(rest).toBeGreaterThan(0)
        for (const f of [...s.fehler.map((x) => x.text), s.tipp, ...a.hinweise]) expect(zahlenIn(f), `${a.frage} ${f}`).not.toContain(rest)
        for (const f of s.fehler) expect(pruefeSpielD(s, [dez(f.wert), l[1] + '1'])).toMatchObject({ richtig: false, rueck: f.text })
        expect(pruefeSpielD(s, [l[0], '0']).rueck).toContain('Prozent heisst')
      }
    }
  })
  it('Karten mit Brüchen und Prozent ordnen', () => {
    for (const a of dezimalAufgaben('dezimal3-kleider').filter((x) => x.schwierigkeit === 3)) {
      const s = spielVon(a) as Extract<DezimalSpiel, { art: 'dOrdnen' }>, l = spielLoesungD(s), w = l.map(kartenWert)
      expect(s.texte!.map(kartenWert)).toEqual(s.zahlen); expect([...l].sort()).toEqual([...s.texte!].sort())
      for (let i = 1; i < w.length; i++) expect(w[i]).toBeGreaterThan(w[i - 1])
      expect(pruefeSpielD(s, l).richtig).toBe(true); expect(pruefeSpielD(s, s.texte!)).toMatchObject({ richtig: false, rueck: expect.stringContaining('Schreibe beide als Dezimalzahl') })
    }
  })
  it('Schokolade: Jede Art, die Zahl zu legen, zählt', () => {
    const s: DezimalSpiel = { art: 'dLegen', wert: 1200 }
    for (const ein of [['1', '2', ''], ['', '12', ''], ['1', '1', '10']]) expect(pruefeSpielD(s, ein).richtig).toBe(true)
    expect(pruefeSpielD(s, ['1', '', '2']).rueck).toContain('Eine Reihe ist 0.1')
  })
  it('Verteilen: Alle Plättchen müssen liegen', () => {
    const s = { art: 'dVerteilen', k: 4, ziel: 'kleinste', grenze: 1000 } as const
    expect(besteVerteilung(s)).toEqual([1, 0, 3]); expect(verteilungen(4)).toHaveLength(15)
    expect(pruefeSpielD(s, ['1', '', '1']).rueck).toContain('alle 4 Plättchen')
    expect(pruefeSpielD(s, ['', '4', '']).rueck).toContain('kleiner als 1')
    expect(pruefeSpielD(s, ['1', '3', '']).rueck).toContain('kleinere')
  })
  it('Eingabe', () => { expect(nurDezimal('1,3a.4')).toBe('1,34'); expect(nurDezimal('.5')).toBe('.5'); expect(liesT('0.70')).toBe(700); expect(liesT('.')).toBeNaN(); expect(liesT('')).toBeNaN() })
  it.each(alle)('%s: Erklärungen', (_, l) => {
    for (const a of l) {
      const karten = dezimalWeg(a)
      expect(karten.length).toBeGreaterThanOrEqual(2); expect(karten.length).toBeLessThanOrEqual(3)
      for (const k of karten.slice(0, -1)) {
        if (k.art === 'wahl') { expect(k.wahl).toContain(k.richtig); expect(new Set(k.wahl).size).toBe(k.wahl!.length) }
        else { expect(k.richtig, `${a.frage} ${k.auftrag}`).toMatch(/^\d+(\.\d+)?$/); expect(eingabeStimmt(k, k.richtig.replace('.', ','))).toBe(true) }
        expect(k.tipp.match(/\d+(\.\d+)?/g) ?? [], `${k.auftrag} ${k.tipp}`).not.toContain(k.richtig)
      }
    }
  })
  it('Vier Antworten für das Quiz', () => {
    const l = dezimalAuswahl()
    expect(l.length).toBeGreaterThan(100)
    for (const a of l) { expect(new Set(a.antworten.map((x) => liesT(x.text))).size).toBe(4); expect(liesT(a.antworten[0].text), a.frage).toBe(nachgerechnet({ ...a, spiel: { art: 'dZahl', wert: 0, einheit: '', fehler: [], tipp: '', ...(/Ziffer \d/.test(a.frage) ? { ziffer: { text: a.frage.match(/Ziffer (\d)/)![1], stelle: 0 } } : {}) } })) }
  })
})
