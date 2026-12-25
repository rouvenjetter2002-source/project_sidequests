import { describe, expect, it, vi } from 'vitest'
import { bruchTermStatus, gleicherBruch } from './bruchTerm'
import { klassenKind } from './lernenL1'
import { bruecheNiveau, kontrolleBrueche, seedsFuerPlatzBrueche, type BandBilder, type BruchAufgabe } from './lernenSek3L2'
import { frankenTipp, karten, nennerTipp, nGekuerzt, nText, paareVon, streichTipp, teilerVon, verboteneZahl, verbotTipp, vText, ZIEL_NENNER } from './lernenSek3L2Nenner'
import { ergebnis, nennerVon, reihenTipp, schnittTipp, summenTipp, summeText, VERSCHIEDEN, ZIEL_ZUSAMMEN, type Summe } from './lernenSek3L2Zusammen'

/* Schritt 3 «Zusammenfassen» und Schritt 4 «Buchstabe im Nenner»: rechnet alles aus dem Text neu nach. */
const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 250 }, (_, i) => `kind${i}`)
const wert = (term: string, n: number): number => {
  const t = term.replace(/([nxa])²/g, '$1$1').replace(/−/g, '-').replace(/⋅/g, '*').replace(/:/g, '/').replace(/([nxa])([nxa])/g, '$1*$2').replace(/(\d)([nxa])/g, '$1*$2').replace(/[nxa]/g, `(${n})`).replace(/\s/g, '')
  if (!/^[\d+\-*/().]+$/.test(t)) throw new Error(`nicht lesbar: ${term}`)
  return Function(`return ${t}`)() as number
}
const gleich = (a: string, b: string) => [1, 4, 7, 30].every((n) => Math.abs(wert(a, n) - wert(b, n)) < 1e-9)
const VERBOTEN = /undefined|NaN|ß|\*|·|\boben\b|\bunten\b|\blinks\b|\brechts\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|\b[01][nxa]\b|\d\.\d|\+0| {2}/
const bildText = (b: BandBilder | undefined): string[] => (!b ? [] : b.art === 'terme' ? b.zeilen : b.art === 'paar' ? [...b.baender.map((x) => x.text), b.zusammen ?? ''] : b.art === 'flasche' ? [b.rest] : b.art === 'streichen' ? [b.titel, b.kurz ?? ''] : b.art === 'strahl' ? [b.titel, b.rechnung] : [])
const worte = (a: BruchAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...bildText(a.bild), ...bildText(a.geloest), ...(a.art === 'satz' ? [a.muster] : a.art === 'zahl' ? Object.values(a.fallen) : a.art === 'wahl' ? a.antworten.flatMap((x) => [x.text, x.tipp]) : a.art === 'luecken' ? a.luecken.map((l) => l.tipp) : a.art === 'werte' ? a.karten.flatMap((k) => [k.text, ...Object.values(k.fallen)]) : [])]
const BRUCH = String.raw`(?:\([^()/]*\)|\d*[nxa]²?|\d+)\/(?:\([^()/]*\)|\d*[nxa]²?|\d+)`
/** Jede Gleichung zwischen zwei Brüchen und jede Rechnung mit Zahlen im Text stimmt */
function gleichungen(text: string, wo: string) {
  for (const m of text.matchAll(new RegExp(`(${BRUCH}) = (${BRUCH})`, 'g'))) if (/[nxa]/.test(m[0])) expect(gleich(m[1], m[2]), `${wo}: ${m[0]}`).toBe(true)
  for (const m of text.matchAll(/(?<![\d⋅:+−(/] ?)(\d+(?: [⋅:+−] \d+)+) = (−?\d+)(?![\d/nxa])/g)) expect(wert(m[1], 1), `${wo}: ${m[0]}`).toBe(Number(m[2].replace('−', '-')))
}
const summe = (s: Summe, n: number) => (s.ganz ? n : 0) + s.teile.reduce((x, t) => x + ((s.ganz || t.minus ? -1 : 1) * t.c * n) / t.d, 0)
vi.setConfig({ testTimeout: 30000 })

describe('3. Sek, Lektion 2, Schritte 3 und 4', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu gerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) for (const schritt of bruecheNiveau(niveau, kind).slice(2)) {
        const alle = schritt.stationen.map((s) => s.bruch!)
        expect(alle).toHaveLength(4)
        const mitSatz = alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length
        if (niveau === 'schwer') expect(mitSatz).toBeGreaterThanOrEqual(3); else expect(mitSatz).toBe(0)
        for (const st of alle) for (const a of st.aufgaben) {
          const wo = `${kind} ${niveau} ${a.art} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); if (!(a.art === 'wahl' || a.art === 'werte' || x.includes('behauptet'))) gleichungen(x, wo) }
          for (const x of [...a.hinweise, a.tipp]) expect(x, wo).not.toContain('=')
          if (a.art === 'schnitt' || a.art === 'summe') {
            const r = ergebnis(a.s), N = nennerVon(a.s)
            for (const n of [1, 5, 12]) { expect(wert(r, n), wo).toBeCloseTo(summe(a.s, n), 9); expect(wert(summeText(a.s), n), wo).toBeCloseTo(summe(a.s, n), 9) }
            expect(bruchTermStatus(r, r), `${wo} ${r}`).toBe('richtig'); expect(a.danach).toContain(r); for (const x of [a.text, ...a.hinweise, ...bildText(a.bild)]) expect(x, wo).not.toContain(r)
            expect(summenTipp(a.s, r)).toBeNull(); expect(wert(r, 1)).toBeLessThan(1); expect(N).toBeLessThanOrEqual(12)
            if (a.art === 'schnitt') { expect(a.s.teile).toHaveLength(2); expect(schnittTipp(a.s, N, r)).toBeNull(); expect(schnittTipp(a.s, 1, r)!.nurKurz).toBe(true); for (let k = 2; k < N; k++) expect(schnittTipp(a.s, k, r) === null, `${wo} ${k}`).toBe(a.s.teile.every((t) => (t.c * k) % t.d === 0)) }
          }
          if (a.art === 'reihen') { const N = nennerVon(a.s), neu = a.s.teile.map((t) => `${(t.c * N) / t.d === 1 ? '' : (t.c * N) / t.d}${a.s.b}`); expect(reihenTipp(a.s, N, neu)).toBeNull(); expect(reihenTipp(a.s, N * 2, neu)).toContain('kleinere Zahl'); for (const t of a.s.teile) expect(N / t.d).toBeLessThanOrEqual(8); a.s.teile.forEach((t, i) => expect(gleich(`${neu[i]}/${N}`, `${t.c}${a.s.b}/${t.d}`)).toBe(true)) }
          if (a.art === 'luecken') {
            const text = a.zeilen.map((z) => z.map((g) => (typeof g === 'string' ? g : `${[g.z, g.n].map((x) => (typeof x === 'number' ? a.luecken[x].richtig : x)).join('/')}`)).join(' ').replace(/^= /, ''))
            for (const t of text.slice(1)) expect(gleich(text[0], t), `${wo} ${text}`).toBe(true)
            expect(a.luecken.length).toBeGreaterThanOrEqual(2)
            for (const l of a.luecken) expect(l.tipp.split(/[ .,]/), `${wo} ${l.tipp}`).not.toContain(l.richtig.includes(a.b) ? l.richtig : 'nie')
          }
          if (a.art === 'franken') { expect(a.zahlen).toHaveLength(4); for (const z of a.zahlen) { expect(a.geld % z).toBe(0); expect(z).toBeLessThanOrEqual(12) } expect(frankenTipp(a.geld, a.zahlen, a.zahlen.map((z) => a.geld / z))).toBeNull() }
          if (a.art === 'verboten') { const v = verboteneZahl(a.t); expect(Number.isInteger(v) && v >= 0 && v <= 10, wo).toBe(true); for (let x = 0; x <= 10; x++) expect(verbotTipp(a.t, x) === null).toBe(wert(vText(a.t).split('/')[1], x) === 0) }
          if (a.art === 'streichen' || a.art === 'nenner') {
            const auf = nText(a.t), zu = nText(nGekuerzt(a.t)); expect(gleich(auf, zu), wo).toBe(true); expect(bruchTermStatus(zu, zu)).toBe('richtig'); expect(bruchTermStatus(auf, zu)).toBe('ungekuerzt'); expect(nennerTipp(a.t, zu)).toBeNull(); expect(nennerTipp(a.t, auf)).toContain('noch der Bruch'); expect(a.danach).toContain(zu)
            for (const x of [a.text, ...a.hinweise]) expect(x).not.toContain(zu)
            if (a.art === 'streichen') { const g = teilerVon(a.t), l = karten(a.t, g), p = paareVon(l.zaehler, l.nenner); expect(g).toBeLessThanOrEqual(12); expect(gleich(`(${l.zaehler.join(' ⋅ ')})/(${l.nenner.join(' ⋅ ')})`, auf)).toBe(true); expect(streichTipp(a.t, g, p.wegZ, p.wegN, zu)).toBeNull(); expect(streichTipp(a.t, g, [], [], zu)!.text).toContain('gleiche Karten') }
          }
          if (a.art === 'werte') { const n = Number(a.text.match(/ = (\d+) aus/)![1]); for (const k of a.karten) expect(wert(k.text, n), wo).toBe(k.richtig) }
          if (a.art === 'zahl') expect(Object.keys(a.fallen).length, wo).toBeGreaterThan(0)
          if (a.art === 'wahl') {
            expect(a.antworten[a.richtig].tipp).toBe(''); expect(a.antworten.filter((x) => !x.tipp)).toHaveLength(1); expect(a.antworten).toHaveLength(4); expect(new Set(a.antworten.map((x) => x.text)).size, wo).toBe(4)
            if (a.text.startsWith('Stimmt')) { const [x, y] = (a.bild as { zeilen: string[] }).zeilen[0].split(' = '); expect(gleich(x, y), wo).toBe(a.antworten[a.richtig].text.startsWith('Ja')) }
            if (a.text.startsWith('Bei welchem')) { const v = Number(a.text.match(/Zahl (\d)/)![1]); a.antworten.forEach((x, i) => expect(wert(x.text.split('/')[1], v) === 0, `${wo} ${x.text}`).toBe(i === a.richtig)) }
          }
        }
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrolleBrueche(niveau, kind)
        expect(l.map((k) => k.id)).toEqual(niveau === 'leicht' ? ['k1', 'k3', 'k5'] : ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8'])
        for (const t of l.filter((k) => k.lernziel === ZIEL_ZUSAMMEN || k.lernziel === ZIEL_NENNER).flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          for (const x of [t.frage, t.tipp ?? '', ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) { expect(x, t.frage).not.toMatch(VERBOTEN); if (t.bruch) expect(x.replaceAll(/\d+[nxa]\//g, (y) => (t.richtig.startsWith(y) ? y : '#')), t.frage).not.toContain(t.richtig) }
          for (const x of t.hinweise!) expect(x).not.toContain('=')
          if (t.bruch) {
            const auf = t.frage.split(': ')[1]
            if (auf) expect(gleich(auf, t.richtig), t.frage).toBe(true)
            else { const b = t.frage.match(/sind ([nxa]) Liter/)![1], [x, y] = [...t.frage.matchAll(/(\d*[nxa]\/\d+) Liter/g)].map((m) => m[1]); expect(gleich(`${b} − ${x} − ${y}`, t.richtig), t.frage).toBe(true) }
            expect(bruchTermStatus(t.richtig, t.richtig), t.richtig).toBe('richtig')
            for (const f of t.fehler!) { expect(bruchTermStatus(f.antwort, t.richtig), `${t.frage} ${f.antwort}`).toBe('falsch'); expect(gleicherBruch(f.antwort, t.richtig)).toBe(false) }
          } else {
            const wie = t.frage.match(/Wie viel ist (\S+) für . = (\d+)\?/), darf = t.frage.match(/in (\S+) nicht/)
            if (wie) expect(wert(wie[1], Number(wie[2])), t.frage).toBe(Number(t.richtig)); else expect(wert(darf![1].split('/')[1], Number(t.richtig)), t.frage).toBe(0)
            expect(t.fehler!.some((f) => f.antwort === t.richtig)).toBe(false)
          }
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['3a', '3b', '3c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => bruecheNiveau(niveau, klassenKind(klasse), seedsFuerPlatzBrueche(niveau, klasse, p)).slice(2).flatMap((s) => s.stationen))
        kinder[0].forEach((s, i) => expect(new Set(kinder.map((k) => JSON.stringify(k[i]))).size, s.titel).toBe(30))
      }
    })
  }
  it('Rückmeldung zu typischen Fehlern', () => {
    const s: Summe = { b: 'n', teile: [{ c: 1, d: 2 }, { c: 1, d: 3 }] }, t = (z: string) => summenTipp(s, z)
    expect(t('2n/5')!.text).toBe(VERSCHIEDEN); expect(t('2n/6')!.text).toContain('mehr Stücke'); expect(t('10n/12')!.nurKurz).toBe(true); expect(t('5/6')!.text).toContain('Buchstabe n')
    expect(summenTipp({ ...s, teile: [{ c: 1, d: 2 }, { c: 1, d: 4 }], ganz: true }, '3n/4')!.text).toContain('schon weg')
    const k = { z: 12, d: 4, p: 0, q: 1, b: 'n' }, q = { z: 8, d: 12, p: 1, q: 2, b: 'a' }
    expect(nennerTipp(k, '3n/1')).toContain('Wo steht es nach dem Kürzen'); expect(nennerTipp(k, '3/(4n)')).toContain('nur den Zähler'); expect(nennerTipp(k, '3/1')).toContain('fehlt')
    expect(nennerTipp(q, '2/(3a)')).toBeNull(); expect(nennerTipp(q, '2/3')).toContain('fehlt'); expect(nennerTipp(q, '2a/3')).toContain('öfter'); expect(nennerTipp(q, '4/(6a)')).toContain('noch weiter')
    expect(bruchTermStatus('2a/(3a^2)', '2/(3a)')).toBe('ungekuerzt'); expect(bruchTermStatus('5/2n', '5/(2n)')).toBe('richtig'); expect(bruchTermStatus('5/(n2)', '5/(2n)')).toBe('falsch')
  })
})
