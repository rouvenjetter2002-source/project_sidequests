import { describe, expect, it, vi } from 'vitest'
import { formelStimmt, formelWert } from './formelUmstellen'
import { klassenKind } from './lernenL1'
import { beideTipp, formelTipp, kontrolleUmstellen, KM_MAX, naechste, ketteTipp, seedsFuerPlatzUmstellen, stand, stellTippL3, umstellenNiveau, type FormelBilderL3, type UmstellAufgabe } from './lernenSek3L3'
import { hinUndZurueck, korbWaage, taxiPreis, veloTour } from './lernenTheorieUmstellen'

/* Lektion «Formeln umstellen»: rechnet alles aus dem Text neu nach und prüft die Sprache. */
const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 250 }, (_, i) => `kind${i}`)
const VERBOTEN = /undefined|NaN|ß|\*|·|\boben\b|\bunten\b|\blinks\b|\brechts\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|\b[01][a-z]\b|\d\.\d|\+0| {2}/
const PROBEN = [0, 1, 2].map((k) => Object.fromEntries('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((c, j) => [c, 2 + ((j * 5 + k * 3) % 11) + k])))
/** Gilt R = rechts, dann ergibt «ziel = loesung» wieder den Wert von ziel */
const umgestellt = (f: string, ziel: string, loesung: string) => { const [R, rechts] = f.split(' = '); return PROBEN.every((p) => { const r = formelWert(rechts, p); return r !== null && Math.abs((formelWert(loesung, { ...p, [R]: r }) ?? NaN) - p[ziel]) < 1e-9 }) }
const rechne = (t: string) => { const x = t.replace(/−/g, '-').replace(/⋅/g, '*').replace(/:/g, '/'); if (!/^[\d+\-*/() ]+$/.test(x)) throw new Error(t); return Function(`return ${x}`)() as number }
const bildText = (b?: FormelBilderL3): string[] => (!b ? [] : b.art === 'zeilen' ? [...b.zeilen, b.klein ?? ''] : b.art === 'balken' ? [b.titel ?? '', ...[...b.ganz, ...b.teile].map((s) => s.text)] : [b.titel ?? '', ...b.knoten, ...b.hin, ...b.zurueck, ...b.rueckKnoten])
const worte = (a: UmstellAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...bildText(a.bild), ...bildText(a.geloest), ...(a.art === 'satz' ? [a.muster] : a.art === 'zahl' ? Object.values(a.fallen) : a.art === 'wahl' ? a.antworten.flatMap((x) => [x.text, x.tipp]) : a.art === 'formel' ? a.falsch.map((x) => x.text) : a.art === 'felder' ? a.karten.flatMap((x) => [x.text, x.tipp]) : a.art === 'werte' ? a.karten.flatMap((x) => Object.values(x.fallen)) : [])]
/** Jede Rechnung mit Zahlen im Text stimmt */
function gleichungen(t: string, wo: string) { for (const m of t.matchAll(/(?<![\d⋅:+−(] ?)(\(?\d+(?: [⋅:+−] \(?\d+\)?)+) = (\d+)(?![\d⋅])/g)) if (!/^[a-z]/.test(t.slice(m.index! + m[0].length))) expect(rechne(m[1]), `${wo}: ${m[0]}`).toBe(Number(m[2])) }
const erste = (a: UmstellAufgabe) => (a.bild.art === 'zeilen' ? a.bild.zeilen[0] : '')
vi.setConfig({ testTimeout: 30000 })

describe('3. Sek, Lektion 3 «Formeln umstellen»', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu gerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) for (const schritt of umstellenNiveau(niveau, kind)) {
        const alle = schritt.stationen.map((s) => s.umstellen!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length >= 3).toBe(niveau === 'schwer')
        for (const st of alle) {
          expect(st.aufgaben.length).toBeGreaterThanOrEqual(3)
          for (const a of st.aufgaben) {
            const wo = `${kind} ${niveau} ${schritt.id} ${a.art} ${a.text}`
            for (const x of [st.rede, st.lob, st.bildText, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); if (!/bedeutet|jeden? /.test(x)) expect(x, wo).not.toMatch(/\d ⋅ [a-z]\b(?! \d)/); gleichungen(x, wo) }
            for (const x of [...a.hinweise, a.tipp]) expect(x, wo).not.toContain('=')
            if (a.art === 'formel') {
              expect(formelTipp(a, a.richtig)).toBeNull(); expect(a.falsch.length, wo).toBeGreaterThanOrEqual(3); expect(a.danach).toContain(a.richtig)
              const f = erste(a), ziel = a.vor[0]
              if (!f.includes('…')) expect(umgestellt(f, ziel, a.richtig), `${wo} ${f} ${a.richtig}`).toBe(true)
              for (const x of a.falsch) { expect(formelWert(x.term, PROBEN[0]) !== null || /[a-z]/.test(x.term), wo).toBe(true); expect(formelStimmt(x.term, a.richtig)).toBe(false); expect(x.text, wo).not.toContain(a.richtig) }
              for (const x of [a.text, a.tipp, ...a.hinweise]) expect(x, wo).not.toContain(a.richtig)
            }
            if (a.art === 'beide') for (const l of a.folgen) {
              const f = `${a.links} = ${a.rechts}`
              l.forEach((s, i) => {
                expect(PROBEN.every((p) => { const r = formelWert(a.rechts, p)!; return Math.abs(formelWert(s.links, { ...p, [a.links]: r })! - formelWert(s.rechts, p)!) < 1e-9 }), `${wo} ${s.links} = ${s.rechts}`).toBe(true)
                const getan = l.slice(0, i).map((x) => x.op)
                expect(beideTipp(a, getan, s.op)).toBeNull(); expect(a.groessen).toContain(s.op.slice(2))
                for (const z of '+−⋅:') for (const g of a.groessen) { const t = beideTipp(a, getan, `${z} ${g}`); if (!naechste(a.folgen, getan).some((x) => x.op === `${z} ${g}`)) { expect(t, wo).toBeTruthy(); expect(t).not.toMatch(/undefined/) } }
              })
              expect(l.at(-1)!.rechts).toBe(a.ziel); expect(umgestellt(f, a.ziel, l.at(-1)!.links), wo).toBe(true); expect(stand(a, l.map((x) => x.op)).rechts).toBe(a.ziel)
            }
            if (a.art === 'kette') {
              const f = bildText(a.bild)[0], [R, rhs] = f.split(' = ')
              for (const x of [3, 7]) { const tun = (w: number, op: string) => ({ '+': w + Number(op.slice(2)), '−': w - Number(op.slice(2)), '⋅': w * Number(op.slice(2)), ':': w / Number(op.slice(2)) })[op[0]]!; const y = a.hin.reduce(tun, x); expect(y).toBeCloseTo(formelWert(rhs, { [a.knoten[0]]: x })!, 9); expect(a.rueck.reduce(tun, y)).toBeCloseTo(x, 9) }
              expect(R).toBe(a.knoten[2]); expect(ketteTipp(a, a.rueck)).toBeNull(); expect(ketteTipp(a, [...a.rueck].reverse())).toContain('Reihenfolge'); expect(new Set(a.karten).size, wo).toBe(4)
            }
            if (a.art === 'preis') { expect(a.zahlen).toHaveLength(3); for (const x of a.zahlen) expect(x).toBeLessThanOrEqual(KM_MAX) }
            if (a.art === 'stellen') { const n = (a.ziel - a.s) / a.j; expect(Number.isInteger(n) && n >= 2 && n <= KM_MAX, wo).toBe(true); expect(stellTippL3(a, n)).toBeNull(); expect(stellTippL3(a, n - 1)).toContain('wenig') }
            if (a.art === 'zahl') { expect(Object.keys(a.fallen).length, wo).toBeGreaterThan(0); expect(a.richtig, wo).toBeGreaterThan(0); for (const x of [a.text, ...a.hinweise, a.tipp, ...Object.values(a.fallen)]) expect(x.split(/[^\d]+/), `${wo} ${x}`).not.toContain(a.richtig > 25 ? String(a.richtig) : 'nie') }
            if (a.art === 'wahl') { expect(a.antworten[a.richtig].tipp).toBe(''); expect(a.antworten.filter((x) => !x.tipp)).toHaveLength(1); expect(new Set(a.antworten.map((x) => x.text)).size, wo).toBe(4) }
            if (a.art === 'felder') expect(new Set(a.karten.map((k) => k.fach)).size).toBe(2)
            if (a.art === 'werte' && a.text.startsWith('Mach die Probe')) {
              const [, v, x] = a.text.match(/mit (\S) = (\d+)/)!, [f, beh] = (a.bild as { zeilen: string[] }).zeilen, [R, rhs] = f.split(' = '), w = formelWert(rhs, { [v]: Number(x) })!
              expect(a.karten[0].richtig, wo).toBe(w); const b = formelWert(beh.split(' = ')[1], { [R]: w })!; expect(a.karten[1].richtig, wo).toBe(b); expect(Number.isInteger(b) && b > 0 && w > 0, `${wo} ${b}`).toBe(true)
              expect(b === Number(x), wo).toBe(umgestellt(f, v, beh.split(' = ')[1]))
            }
            if (a.art === 'werte' && !a.text.startsWith('Mach die Probe')) for (const k of a.karten) expect(Number.isInteger(k.richtig) && k.richtig > 0).toBe(true)
          }
        }
        const [s] = alle, t = s.taxi ? taxiPreis(s.taxi) : s.korb ? korbWaage(s.korb) : s.velo ? veloTour(s.velo) : hinUndZurueck(s.kette!)
        for (const x of [t.merke, ...t.schritte.flatMap((y) => [y.text, ...(y.tafel ?? []), ...(y.geloest?.tafel ?? []), y.frage?.tipp ?? '', y.frage?.danach ?? '']), ...[...t.plakat.schritte, ...(t.plakat.spaeter ?? [])].flatMap((y) => [y.text, y.rechnung ?? '']), ...t.plakat.fehler.flatMap((y) => [y.nein, y.ja])]) { expect(x).not.toMatch(/undefined|NaN|ß|·|\bmal\b|\bplus\b|\bminus\b|\d\.\d/); gleichungen(x, 'Theorie') }
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrolleUmstellen(niveau, kind)
        expect(l.map((k) => k.id)).toEqual(niveau === 'leicht' ? ['k1', 'k3', 'k5'] : ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8'])
        for (const t of l.flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          for (const x of [t.frage, t.tipp ?? '', ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x, t.frage).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) expect(x).not.toContain('=')
          if (t.formel) {
            for (const x of [t.frage, t.tipp ?? '', ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x, t.frage).not.toContain(t.richtig)
            for (const f of t.fehler!) expect(formelStimmt(f.antwort, t.richtig)).toBe(false)
            const f = t.frage.match(/([A-Za-z]) = ([\da-z+−:]*[\da-z])/)
            if (f) expect(umgestellt(f[0], t.etikett![0], t.richtig), `${t.frage} ${t.richtig}`).toBe(true)
          } else { expect(Number(t.richtig)).toBeGreaterThan(0); expect(t.fehler!.some((f) => f.antwort === t.richtig)).toBe(false) }
          const p = t.frage.match(/P = ([\da-z+−]+) Franken.*?(?:für|zahlst) (\d+) Franken/); if (p && !t.formel) { const b = p[1].match(/[a-z]/)![0]; expect(formelWert(p[1], { [b]: Number(t.richtig) }), t.frage).toBe(Number(p[2])) }
          const e = t.frage.match(/^([A-Z]) = (\S+) ist.*Setze (.*) ein\./); if (e) expect(formelWert(e[2], Object.fromEntries([...e[3].matchAll(/([a-z]) = (\d+)/g)].map((m) => [m[1], Number(m[2])]))), t.frage).toBe(Number(t.richtig))
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['3a', '3b', '3c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => umstellenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzUmstellen(niveau, klasse, p)).flatMap((s) => s.stationen))
        kinder[0].forEach((s, i) => expect(new Set(kinder.map((k) => JSON.stringify(k[i]))).size, s.titel).toBe(30))
      }
    })
  }
})
