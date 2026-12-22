import { describe, expect, it } from 'vitest'
import { eingabeStimmt, erklaerungFuer, hatMitmachErklaerung } from './erklaerungAufgabe'
import { GRUND6_VORLAGEN, grundStufe6, maschinenZiel, passende, spielLoesung6 } from './grundStufe6'
import { pruefeSpiel, spielLoesung } from './grundSpiel'
import type { ErkKarte } from './erklaerungKarte'
import type { GrundBild6 } from './erklaerungGrund6'
import type { GrundSpiel6 } from './types'

const alle = GRUND6_VORLAGEN.flatMap((v) => grundStufe6(v))
const wege = alle.map((a) => ({ a, s: a.spiel as GrundSpiel6, karten: erklaerungFuer(a)!.karten, weg: erklaerungFuer(a)!.karten.slice(0, -1) }))
const glatt = (t: string) => t.replace(/\u00a0/g, ' ')
const bildVon = (k: ErkKarte): GrundBild6 | null => (k.bild?.art === 'grund6' ? k.bild.g : null)
describe('Erklärungen zu Grundoperationen, Level 6', () => {
  it('jede Aufgabe hat eine Erklärung mit höchstens 5 Schritten und einer neuen Aufgabe am Schluss', () => {
    expect(alle.length).toBe(480)
    for (const { a, s, karten } of wege) {
      expect(hatMitmachErklaerung(a), a.id).toBe(true)
      expect(karten.length, a.id).toBeGreaterThanOrEqual(3)
      expect(karten.length, a.id).toBeLessThanOrEqual(6)
      expect(karten.filter((k) => k.neu).length, a.id).toBe(1)
      const n = karten[karten.length - 1].spiel as GrundSpiel6
      expect(JSON.stringify(n), a.id).not.toBe(JSON.stringify(s))
      expect(n.art, a.id).toBe(s.art)
      expect(pruefeSpiel(n, spielLoesung(n)).richtig, a.id).toBe(true)
    }
  })
  it('alle Rechnungen in den Texten stimmen', () => {
    let n = 0
    for (const { a, weg } of wege) for (const k of weg) for (const t of [k.loesung, k.auftrag].map(glatt)) for (const satz of t.match(/\d[\d ·:+−=]*\d/g) ?? []) {
      const glieder = satz.split(' = ')
      if (glieder.length < 2) continue
      const werte = glieder.map((x) => new Function(`return ${x.replace(/·/g, '*').replace(/:/g, '/').replace(/−/g, '-')}`)() as number)
      for (const w of werte) expect(w, `${a.id}: ${t}`).toBeCloseTo(werte[0], 9)
      n++
    }
    expect(n).toBeGreaterThan(1000)
  })
  it('der Weg führt zur Lösung der Aufgabe', () => {
    for (const { a, s, weg } of wege) {
      const l = spielLoesung6(s)
      const antworten = weg.map((k) => k.richtig)
      const letzte = antworten[antworten.length - 1]
      if (s.art === 'maschine') { expect(letzte, a.id).toBe(l[0]); expect(antworten.filter((x) => /^\d+$/.test(x)), a.id).toEqual([...l].reverse()) }
      else if (s.art === 'regel') { expect(antworten, a.id).toEqual(expect.arrayContaining(l)); expect(letzte, a.id).toBe(String(s.paare[2][1])) }
      else if (s.art === 'schloss') expect(letzte, a.id).toBe(l.join(''))
      else if (s.art === 'waage') expect(letzte, a.id).toBe(l[0])
      else if (s.art === 'tausch') expect(antworten.slice(-2), a.id).toEqual(l)
      else expect(antworten, a.id).toEqual(expect.arrayContaining(l))
    }
  })
  it('Schloss: Nur eine Zahl zur Auswahl passt, und sie bleibt im Sieb', () => {
    for (const { a, s, weg } of wege) {
      if (s.art !== 'schloss') continue
      const letzte = weg[weg.length - 1]
      expect(letzte.wahl!.filter((x) => passende(s.saetze).includes(Number(x))), a.id).toEqual([letzte.richtig])
      for (const k of weg) {
        const b = bildVon(k)
        if (b?.art !== 'schloss') throw new Error(a.id)
        expect(b.saetze.some((x) => x.an), a.id).toBe(true)
        if (b.bleibt) expect(b.bleibt, `${a.id} ${k.titel}`).toContain(passende(s.saetze)[0])
        if (b.bleibt) for (const x of b.bleibt) expect(b.zahlen!.map((z) => z.n), a.id).toContain(x)
        if (k.art === 'mehr') expect(k.richtig, a.id).toBe(b.bleibt!.join(','))
      }
    }
  })
  it('Waage: Was gerade steht, ist gleich schwer, was kippt, kippt zur schweren Seite', () => {
    for (const { a, s, weg } of wege) for (const k of weg) {
      const b = bildVon(k)
      if (b?.art !== 'waage' || (s.art !== 'waage' && s.art !== 'tausch')) continue
      const [kugel, wuerfel] = s.art === 'tausch' ? spielLoesung6(s).map(Number) : [0, Number(spielLoesung6(s)[0])]
      for (const w of b.waagen) for (const danach of [false, true]) {
        const [li, re] = [danach && w.nach ? w.nach : w.links, w.rechts].map((x) => (x.w - (danach ? x.weg?.w ?? 0 : 0)) * wuerfel + (x.k ?? 0) * kugel + (x.kg && !(danach && x.weg?.kg) ? parseInt((danach && x.kg.d) || x.kg.t) : 0))
        expect(Math.sign(re - li), `${a.id} ${k.titel} ${danach}`).toBe(w.kipp?.[danach ? 1 : 0] ?? 0)
      }
    }
  })
  it('das Bild zeigt die gesuchte Zahl erst nach der Antwort', () => {
    for (const { a, weg } of wege) for (const k of weg) {
      const b = bildVon(k)!
      if (k.art !== 'zahl') continue
      if (b.art === 'film') expect([...b.werte, ...b.hin].some((x) => x.d?.replace(/[+−] /, '') === k.richtig), `${a.id} ${k.titel}`).toBe(true)
      if (b.art === 'symbole' && k.titel.startsWith('Das Zeichen')) expect(b.werte.filter((x) => x.d === k.richtig && !x.t).length, `${a.id} ${k.titel}`).toBe(1)
    }
    for (const { a, s, weg } of wege) if (s.art === 'maschine') for (const k of weg) { const b = bildVon(k); if (b?.art === 'film') expect(b.werte[b.werte.length - 1].t, a.id).toBe(String(maschinenZiel(s))) }
  })
  it('Texte: keine Lücken, richtige Einzahl, Tipp vorhanden, richtige Antwort wird erkannt', () => {
    for (const { a, karten } of wege) for (const k of karten) {
      if (k.art === 'spiel') continue
      for (const t of [k.titel, k.auftrag, k.tipp, k.loesung, k.lob, ...(k.wahl ?? [])].map(glatt)) {
        expect(t, `${a.id} ${k.titel}`).not.toMatch(/NaN|undefined|Infinity|null|ß|-\d|\d\.\d|\.\.|  /)
        expect(t, `${a.id} ${k.titel}`).not.toMatch(/(^|[^\d·] )1 (Kugeln|Schritte|Zahlen)\b|\b0 (Kugeln|Würfel|kg)\b|[^r]\. [a-zäöü]/)
      }
      expect(k.tipp, `${a.id} ${k.titel}`).not.toBe('')
      expect(eingabeStimmt(k, k.richtig), `${a.id} ${k.titel}`).toBe(true)
      if (k.wahl) { expect(k.wahl, a.id).toContain(k.richtig); expect(new Set(k.wahl).size, a.id).toBe(k.wahl.length); expect(k.wahl.length, a.id).toBeGreaterThan(1) }
    }
  })
  it('der Tipp nach dem ersten Fehler verrät die Antwort nicht', () => {
    const verrat: string[] = []
    for (const { a, weg } of wege) for (const k of weg) {
      if (k.art === 'zahl') {
        const genannt = [...glatt(k.auftrag).matchAll(/\d+/g)].map((x) => x[0])
        /* «in 3 gleiche Teile» und «von 6 bis 12» dürfen zufällig so gross sein wie das Ergebnis */
        if ((glatt(k.tipp).replace(/in \d gleiche|von \d+ bis/g, '').match(/\d+/g) ?? []).some((z) => z === k.richtig && !genannt.includes(z))) verrat.push(`${a.id} ${k.titel}: ${k.tipp} (${k.richtig})`)
        if (a.vorlage === 'grund6-schloss' && genannt.includes(k.richtig)) verrat.push(`${a.id} Auftrag: ${k.auftrag} (${k.richtig})`)
      }
      if (k.art === 'wahl') for (const w of k.wahl!) if (w !== k.richtig) {
        const t = k.tippZu?.(w) || k.tipp
        expect(t, a.id).not.toMatch(/undefined|NaN/)
        expect(k.tippZu ? k.tippZu(w) : 'x', `${a.id} ${w}`).not.toBe('')
        if (/^\d+$/.test(k.richtig) && glatt(t).split(/\D+/).includes(k.richtig)) verrat.push(`${a.id} ${w}: ${t}`)
      }
    }
    expect(verrat).toEqual([])
  })
})
