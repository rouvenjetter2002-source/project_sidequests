import { describe, expect, it, vi } from 'vitest'
import type { ErkBild } from './erklaerungKarte'
import { wortSchluessel } from './spracheSpiel'
import { klassenKind } from './lernenL1'
import { kontrolleSaetze } from './lernenSaetzeKontrolle'
import { saetzeNiveau, seedsFuerPlatzSaetze, type SatzAufgabe } from './lernenSaetzeL1'
import { EINFACHE, GRUND, grundSatz, HAUPTSAETZE, MITTE, NEBENSAETZE, PERSONEN, personSatz, VORNAMEN, ZWEITEILIG } from './saetzeBank'
import type { Gefuege } from './nebensatzSatz'
import { teilStimmt, wortStimmt } from './teilPruefen'

/* Deutsch, Lektion «Einfache und zusammengesetzte Sätze»: löst alle Aufgaben aus dem Satzvorrat neu und prüft die Sprache. */
vi.setConfig({ testTimeout: 60000 })
const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 150 }, (_, i) => `kind${i}`)
const VERBOTEN = /undefined|NaN|ß|\*|~|\||\boben\b|\bunten\b|\blinks\b|\brechts\b| {2}|\.\.|,,| ,/
/** Satz → Aufbau, unabhängig von der Station */
const alleSaetze: Gefuege[] = [...EINFACHE.flat(), ...NEBENSAETZE.flat(), ...HAUPTSAETZE.flat(), ...MITTE, ...ZWEITEILIG, ...GRUND.flat().flatMap((g) => [grundSatz(g, 'denn'), grundSatz(g, 'weil')]), ...PERSONEN.flatMap((p) => VORNAMEN.map((n) => personSatz(p, n)))]
const ohne = (t: string) => t.replace(/[.,]/g, '').toLowerCase()
const BANK = new Map(alleSaetze.map((g) => [ohne(g.text), g]))
const finde = (t: string) => { const g = BANK.get(ohne(t)); expect(g, t).toBeDefined(); return g! }
const verben = (g: Gefuege) => g.teile.flatMap((x) => (x.v < 0 ? [] : [x.w[x.v].replace(/,/g, '')]))
const anzahl = (t: string) => verben(finde(t)).length
const bildSatz = (b?: ErkBild) => (b?.art === 'teilsaetze' ? b.teile.map((t) => t.w.join(' ')).join(' ') : '')
const texte = (a: SatzAufgabe): string[] => [a.text, a.danach, a.rede ?? '', ...a.hinweise, ...(a.saetze ?? []), ...('tipps' in a ? a.tipps : []), ...(a.art === 'koerbe' ? a.karten.flatMap((k) => [k.text, k.tipp]) : a.art === 'wahl' ? a.antworten.flatMap((x) => [x.text, x.tipp]) : a.art === 'wort' ? [a.tipp, ...Object.values(a.fallen)] : a.art === 'schilder' ? a.teile.flatMap((x) => [x.text, x.tipp]) : a.art === 'satz' ? [a.muster] : [])]

describe('Deutsch, Lektion «Einfache und zusammengesetzte Sätze»', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu bestimmt, Sprache geprüft`, () => {
      for (const kind of KINDER) for (const schritt of saetzeNiveau(niveau, kind)) for (const s of schritt.stationen) {
        const st = s.satz!
        expect(st.aufgaben.length).toBeGreaterThanOrEqual(2)
        for (const a of st.aufgaben) {
          const wo = `${kind} ${niveau} ${s.id} ${a.art} ${a.text}`
          for (const x of [st.rede, st.lob, st.bildText, ...texte(a)]) expect(x, wo).not.toMatch(VERBOTEN)
          expect(new Set(a.hinweise).size, wo).toBe(2)
          if (a.art === 'tippen') {
            const g = finde(a.woerter.join(' ')), da = a.richtig.map((k) => a.woerter[k].replace(/[.,]$/, ''))
            if (a.farbe === 'verb') expect(da.map((x) => x.toLowerCase()), wo).toEqual(verben(g).map((x) => x.toLowerCase()))
            else expect(da.length, wo).toBe(g.teile.filter((x) => x.neben === (a.farbe === 'neben')).reduce((n, x) => n + x.w.length, 0))
            a.woerter.forEach((_, k) => { if (!a.richtig.includes(k)) expect(a.tipps[k], wo).toBeTruthy() })
          }
          if (a.art === 'schneiden') { const g = finde(a.woerter.join(' ')); let n = -1; expect(a.grenzen, wo).toEqual(g.teile.slice(0, -1).map((x) => (n += x.w.length))); for (const k of a.grenzen) expect(a.woerter[k], `${wo}: Komma verrät die Grenze`).not.toMatch(/,$/) }
          if (a.art === 'wahl') { expect(a.antworten.filter((x) => !x.tipp), wo).toHaveLength(1); expect(a.antworten[a.richtig].tipp).toBe(''); expect(new Set(a.antworten.map((x) => x.text)).size, wo).toBe(4); for (const x of [...a.hinweise, ...a.antworten.map((y) => y.tipp)]) expect(x, wo).not.toContain(a.antworten[a.richtig].text) }
          if (a.art === 'wort') {
            for (const x of a.richtig) expect(Object.keys(a.fallen).map(wortSchluessel), wo).not.toContain(wortSchluessel(x))
            if (a.zahl) expect(a.richtig, wo).toEqual([String(anzahl(bildSatz(a.bild)))])
            if (a.vor === 'Personalform:') expect(verben(finde(bildSatz(a.bild))), wo).toContain(a.richtig[0])
            if (!a.zahl && a.vor !== 'Einleitewort:') for (const x of [a.tipp, ...a.hinweise, ...Object.values(a.fallen)]) expect(x, wo).not.toContain(`«${a.richtig[0]}»`)
          }
          if (a.art === 'koerbe') {
            expect(new Set(a.karten.map((k) => k.korb)), wo).toEqual(new Set([0, 1])); expect(new Set(a.karten.map((k) => k.text)).size, wo).toBe(a.karten.length)
            for (const k of a.karten) {
              if (a.koerbe[0] === 'einfacher Satz') expect(k.korb, k.text).toBe(anzahl(k.text) > 1 ? 1 : 0)
              if (a.koerbe[0] === 'zwei Hauptsätze') expect(k.korb, k.text).toBe(finde(k.text).teile.some((x) => x.neben) ? 1 : 0)
              if (a.koerbe[0] === 'Personalform') expect(a.saetze!.some((t) => verben(finde(t)).some((v) => v.toLowerCase() === k.text.toLowerCase())), k.text).toBe(k.korb === 0)
            }
          }
          if (a.art === 'bauen') { expect(finde(`${a.vor} ${a.richtig.join(' ')}`).teile[1].neben, wo).toBe(true); expect([...a.karten].sort()).toEqual([...a.richtig].sort()) }
          if (a.art === 'schilder') for (const x of a.teile) { const w = x.text.split(' '), g = finde(bildSatz(a.bild)), t = g.teile.find((y) => y.text === x.text)!; expect(x.neben, wo).toBe(t.neben); if (x.neben && t.starr.length === 0) expect(w[w.length - 1], wo).toBe(t.w[t.v]) }
        }
      }
    })
    it(`${niveau}: zwei Stationen nacheinander werden nicht gleich bedient, 30 Kinder haben verschiedene Aufgaben`, () => {
      const kind = klassenKind('t'), alle = Array.from({ length: 30 }, (_, p) => saetzeNiveau(niveau, kind, seedsFuerPlatzSaetze(niveau, 't', p)).flatMap((s) => s.stationen))
      alle[0].forEach((s, i) => expect(new Set(alle.map((k) => JSON.stringify(k[i]))).size, s.id).toBe(30))
      for (const s of saetzeNiveau(niveau, kind)) s.stationen.slice(1).forEach((x, i) => expect(x.satz!.aufgaben[0].art === s.stationen[i].satz!.aufgaben[0].art && x.satz!.aufgaben[1].art === s.stationen[i].satz!.aufgaben[1].art, x.id).toBe(false))
    })
    it(`${niveau}: Lernkontrolle, jede Lösung wird erkannt, jeder Platz hat andere Sätze`, () => {
      const plaetze = Array.from({ length: 30 }, (_, p) => kontrolleSaetze(niveau, '', 1, p, 't'))
      expect(new Set(plaetze.map((x) => JSON.stringify(x))).size).toBe(30)
      for (const l of [...plaetze, ...KINDER.map((k) => kontrolleSaetze(niveau, k))]) {
        expect(l.map((k) => k.id)).toEqual(niveau === 'leicht' ? ['k1', 'k3', 'k5'] : ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8'])
        for (const t of l.flatMap((k) => k.teile)) {
          for (const x of [t.frage, t.tipp ?? '', ...t.hinweise!, ...(t.fehler ?? []).map((f) => f.text), ...(t.antworten ?? [])]) expect(x, t.frage).not.toMatch(VERBOTEN)
          if (t.art !== 'worte') expect(teilStimmt(t, t.richtig), t.frage).toBe(true)
          if (t.art === 'wahl') expect(new Set(t.antworten).size, t.frage).toBe(4)
          if (t.art === 'worte') { const g = finde(t.worte!.join(' ')); if (t.frage.includes('Personalformen')) expect(t.richtig.split(',').map((k) => t.worte![Number(k)].replace(/[.,]$/, '').toLowerCase())).toEqual(verben(g).map((x) => x.toLowerCase())) }
          if (t.art === 'zahl') expect(t.richtig, t.frage).toBe(String(anzahl(/«(.+?)»/.exec(t.frage)![1])))
          if (t.art === 'wort') { for (const f of t.fehler ?? []) expect(wortStimmt(f.antwort, t.richtig), t.frage).toBe(false); for (const x of [t.tipp!, ...t.hinweise!]) expect(x, t.frage).not.toContain(`«${t.richtig}»`) }
        }
      }
    })
  }
  it('im Hauptsatz steht (ausser um einen eingeschobenen Nebensatz herum) nie die Personalform am Schluss, im Nebensatz immer: Sonst passt die Regel nicht zum Satz', () => {
    const falsch = alleSaetze.filter((g) => !MITTE.includes(g)).flatMap((g) => g.teile.filter((x) => x.v >= 0 && !(x.neben ? x.v === x.w.length - 1 : x.v < x.w.length - 1)).map((x) => x.text))
    expect([...new Set(falsch)]).toEqual([])
  })
  it('geschriebene Antworten: Grossschreibung, Punkt und Abstände zählen nicht', () => {
    expect(wortStimmt(' Er  krank ist. ', 'er krank ist')).toBe(true)
    expect(wortStimmt('er ist krank', 'er krank ist')).toBe(false)
  })
})
