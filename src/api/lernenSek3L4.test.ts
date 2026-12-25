import { describe, expect, it, vi } from 'vitest'
import { formelFertig, formelStimmt, formelWert } from './formelUmstellen'
import { klassenKind } from './lernenL1'
import { kontrolleRaum4, legenTipp, raumNiveau, reglerTipp, seedsFuerPlatzRaum, termTipp, type RaumAufgabe, type RaumBilder } from './lernenSek3L4'
import { gartenTeich, kreisFuellen, schichten, vergroessern } from './lernenTheorieRaum'
import { FACH, RAUM7 } from './vorlagenRaum7'
import type { Aufgabe } from './types'

/* Lektion «Flächen und Körper»: rechnet alles aus Text und Bild neu nach und prüft die Sprache. */
const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 250 }, (_, i) => `kind${i}`)
const VERBOTEN = /undefined|NaN|ß|\*|·|\boben\b|\bunten\b|\blinks\b|\brechts\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|(?<![\d.])[01][a-zπ]\b|\d\.\d|\+0| {2}/
const rechne = (t: string) => { const x = t.replace(/−/g, '-').replace(/⋅/g, '*').replace(/:/g, '/'); if (!/^[\d+\-*/() ]+$/.test(x)) throw new Error(t); return Function(`return ${x}`)() as number }
const bildText = (b?: RaumBilder): string[] => (!b ? [] : b.art === 'planzeilen' ? [...b.zeilen, b.klein ?? ''] : [b.titel ?? '', b.unten ?? '', ...b.texte.map((x) => x.t)])
const worte = (a: RaumAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...bildText(a.bild), ...bildText(a.geloest), ...(a.art === 'satz' ? [a.muster] : a.art === 'zahl' ? Object.values(a.fallen) : a.art === 'wahl' ? a.antworten.flatMap((x) => [x.text, x.tipp]) : a.art === 'formel' ? a.falsch.map((x) => x.text) : a.art === 'legen' ? [...a.tipps, ...a.karten] : a.art === 'regler' ? [a.zuKlein ?? '', a.zuGross ?? '', a.tabelle?.tipp ?? '', ...a.bilder.flatMap(bildText)] : a.karten.flatMap((x) => Object.values(x.fallen)))]
/** Jede Rechnung mit Zahlen im Text stimmt, jede Gleichung mit Termen (πr² ⋅ 2r = 2πr³) auch */
const MIT = Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map((c, i) => [c, 3 + ((i * 7) % 11)]))
const termWert = (t: string) => { let p = 0; for (const s of t.trim().split(/ (?=\+ )/)) { let q = 1; for (const f of s.replace(/^\+ /, '').split(' ⋅ ')) { const w = formelWert(f, MIT); if (w === null) return null; q *= w } p += q } return p }
function gleichungen(t: string, wo: string) {
  /* Was ein Kind im Bild behauptet, darf falsch sein */
  if (/^\p{Lu}\p{Ll}+: /u.test(t)) return
  for (const m of t.matchAll(/(?<![\d⋅:+−(π] ?)(\(?\d+(?: [⋅:+−] \(?\d+\)?)+) = (\d+)(?![\dπ⋅])/g)) if (!/^[a-zπ]| [⋅+−]/.test(t.slice(m.index! + m[0].length))) expect(rechne(m[1]), `${wo}: ${m[0]}`).toBe(Number(m[2]))
  for (const m of t.matchAll(/(?<![\p{L}\d⋅+)] ?)((?:[\da-zπ²³()+]+)(?: [⋅+] [\da-zπ²³()+]+)*) = ([\da-zπ²³+−]+)(?=[\s,.]|$)(?! [⋅+−:])/gu)) { if (!/[a-zπ]/.test(m[1]) || /^[a-z]$/.test(m[1])) continue; const [x, y] = [termWert(m[1]), termWert(m[2])]; if (x !== null && y !== null && /[a-zπ]/.test(m[2])) expect(Math.abs(x - y) < 1e-6, `${wo}: ${m[0]}`).toBe(true) }
}
vi.setConfig({ testTimeout: 60000 })

describe('Eingabe mit π und Hochzahlen', () => {
  it('liest π, pi, Hochzahlen und prüft, ob der Term fertig ist', () => {
    expect(formelStimmt('pi r^2', 'πr²')).toBe(true); expect(formelStimmt('r²π', 'πr²')).toBe(true); expect(formelStimmt('2πr', 'πr²')).toBe(false)
    expect(formelStimmt('0', 'πr²')).toBe(false); expect(formelWert('4r^2-πr²', { r: 2 })).toBeCloseTo(16 - 4 * Math.PI, 9)
    for (const [e, r, ok] of [['4a²', '4a²', true], ['2a2a', '4a²', false], ['(2a)²', '4a²', false], ['4aa', '4a²', false], ['n²+3n', 'n²+3n', true], ['3n+n²', 'n²+3n', true], ['n(n+3)', 'n²+3n', false], ['n²+2n+n', 'n²+3n', false], ['πr²:2', 'πr²:2', true], ['25π', '25π', true], ['π25', '25π', true]] as const) expect(formelStimmt(e, r) && formelFertig(e, r), e).toBe(ok)
  })
})

describe('3. Sek, Lektion 4 «Flächen und Körper»', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu gerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) for (const schritt of raumNiveau(niveau, kind)) {
        const alle = schritt.stationen.map((s) => s.raum!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length >= 3).toBe(niveau === 'schwer')
        for (const st of alle) {
          expect(st.aufgaben.length).toBeGreaterThanOrEqual(3)
          for (const a of st.aufgaben) {
            const wo = `${kind} ${niveau} ${schritt.id} ${a.art} ${a.text}`
            for (const x of [st.rede, st.lob, st.bildText, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); gleichungen(x, wo) }
            for (const x of [...a.hinweise, a.tipp]) expect(x, wo).not.toContain('=')
            if (a.art === 'formel') {
              expect(termTipp(a, a.richtig)).toBeNull(); expect(formelFertig(a.richtig, a.richtig), wo).toBe(true); expect(a.falsch.length, wo).toBeGreaterThanOrEqual(2); expect(a.danach.replace(/ /g, ''), wo).toContain(a.richtig.replace(/ /g, ''))
              for (const x of a.falsch) { expect(formelWert(x.term, MIT), `${wo} ${x.term}`).not.toBeNull(); expect(x.text, wo).not.toContain(a.richtig) }
              for (const x of [a.text, a.tipp, ...a.hinweise, ...bildText(a.bild)]) expect(x.split(/[ .]/), wo).not.toContain(a.richtig)
            }
            if (a.art === 'zahl') { expect(Object.keys(a.fallen).length, wo).toBeGreaterThan(0); expect(Number.isInteger(a.richtig) && a.richtig > 0, wo).toBe(true); if (a.richtig > 25) for (const x of [a.text, ...a.hinweise, a.tipp, ...Object.values(a.fallen)]) expect(x.split(/[^\d]+/), `${wo} ${x}`).not.toContain(String(a.richtig)) }
            if (a.art === 'wahl') { expect(a.antworten[a.richtig].tipp).toBe(''); expect(a.antworten.filter((x) => !x.tipp)).toHaveLength(1); expect(new Set(a.antworten.map((x) => x.text)).size, wo).toBe(4) }
            if (a.art === 'legen') { expect(legenTipp(a, a.richtig)).toBeNull(); expect(new Set(a.karten).size, wo).toBe(a.karten.length); for (const x of a.richtig) expect(a.karten).toContain(x); expect(a.tipps).toHaveLength(a.orte.length); expect(a.karten.length).toBeGreaterThan(a.orte.length) }
            if (a.art === 'regler') { expect(reglerTipp(a, a.ziel ?? a.von, (a.tabelle?.werte ?? []).map(String))).toBeNull(); for (const x of a.tabelle?.bei ?? []) expect(x <= a.von + a.bilder.length - 1).toBe(true) }
            if (a.art === 'werte') for (const k of a.karten) expect(Number.isInteger(k.richtig) && k.richtig > 0, wo).toBe(true)
            const T = a.text
            if (a.art === 'zahl' && /Setze ([a-z]) = (\d+) ein/.test(T)) { const [, v, x] = /Setze ([a-z]) = (\d+) ein/.exec(T)!, f = bildText(a.bild).find((y) => y.startsWith('A = '))!.slice(4); expect(formelWert(f, { [v]: Number(x) }), wo).toBe(a.richtig) }
            if (a.art === 'werte' && T.startsWith('Mach die Probe')) { const [, v, x] = /mit ([a-z]) = (\d+)/.exec(T)!, f = bildText(a.bild)[0].split(' = ')[1]; expect(formelWert(f, { [v]: Number(x) }), wo).toBe(a.karten[1].richtig); expect(a.karten[0].richtig, wo).not.toBe(a.karten[1].richtig) }
            const zyl = /Der Radius ist (\d+), die Höhe (\d+)\./.exec(T); if (zyl && a.art === 'formel') expect(formelStimmt(a.richtig, `${Number(zyl[1]) ** 2 * Number(zyl[2])}π`), wo).toBe(true)
          }
        }
        const [s] = alle, t = s.garten ? gartenTeich(s.garten) : s.kreis ? kreisFuellen(s.kreis) : s.turm ? schichten(s.turm) : vergroessern(s.doppelt!)
        for (const x of [t.merke, ...t.schritte.flatMap((y) => [y.text, ...(y.tafel ?? []), ...(y.geloest?.tafel ?? []), y.frage?.tipp ?? '', y.frage?.danach ?? '']), ...[...t.plakat.schritte, ...(t.plakat.spaeter ?? [])].flatMap((y) => [y.text, y.rechnung ?? '']), ...t.plakat.fehler.flatMap((y) => [y.ja])]) { expect(x).not.toMatch(/undefined|NaN|ß|·|\bmal\b|\bplus\b|\bminus\b/); gleichungen(x, 'Theorie') }
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrolleRaum4(niveau, kind)
        expect(l.map((k) => k.id)).toEqual(niveau === 'leicht' ? ['k1', 'k3', 'k5'] : ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8'])
        for (const t of l.flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          for (const x of [t.frage, t.tipp ?? '', ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x, t.frage).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) expect(x).not.toContain('=')
          const q = t.frage, n = (re: RegExp) => { const m = re.exec(q); return m && m.slice(1) }
          let soll: string | null = null
          let m
          if ((m = n(/Quadrat mit der Seite ([a-z]) liegt ein Rechteck\. Es ist [a-z] lang und (\d+) breit/))) soll = `${m[0]}²+${m[1]}${m[0]}`
          else if ((m = n(/^Ein Rechteck hat die Seiten ([a-z]) und [a-z]\+(\d+)\. Darin fehlt ein Quadrat mit der Seite (\d+)/))) soll = `${m[0]}²+${m[1]}${m[0]}−${Number(m[2]) ** 2}`
          else if ((m = n(/Seiten ([a-z]) und [a-z]\+(\d+) liegt noch ein Quadrat mit der Seite (\d+)/))) soll = `${m[0]}²+${m[1]}${m[0]}+${Number(m[2]) ** 2}`
          else if ((m = n(/^Ein Kreis hat den Radius (\d+)/))) soll = `${Number(m[0]) ** 2}π`
          else if ((m = n(/^Ein Halbkreis hat den Radius (\d+)/))) soll = `${Number(m[0]) ** 2 / 2}π`
          else if ((m = n(/^Aus einem Quadrat mit der Seite (\d+)/))) soll = `${Number(m[0]) ** 2}−${(Number(m[0]) / 2) ** 2}π`
          else if ((m = n(/^Ein Fenster .* und (\d+) hoch/))) soll = `${2 * Number(m[0])}r+πr²:2`
          else if ((m = n(/^Ein Sportplatz .* ist (\d+) lang/))) soll = `${2 * Number(m[0])}r+πr²`
          else if ((m = n(/^Ein Zylinder hat den Radius (\d+) und die Höhe (\d+)/))) soll = `${Number(m[0]) ** 2 * Number(m[1])}π`
          else if ((m = n(/^Ein Zylinder hat den Radius r und die Höhe (\d+)r/))) soll = `${m[0]}πr³`
          else if ((m = n(/^Ein Prisma hat als Grundfläche .* Seite ([a-z])\. Die Höhe ist (\d+)/))) soll = `${m[1]}${m[0]}³`
          else if ((m = n(/^Ein Quadrat hat die Seite (\d+)([a-z])/))) soll = `${Number(m[0]) ** 2}${m[1]}²`
          else if ((m = n(/^Ein Würfel hat die Kante (\d+)([a-z])/))) soll = `${Number(m[0]) ** 3}${m[1]}³`
          else if ((m = n(/^Ein Prisma hat die Grundfläche (\d+) cm² und ist (\d+)/))) soll = String(Number(m[0]) * Number(m[1]))
          else if ((m = n(/^(?:Ein Garten ist|In eine Kiste passen) (\d+) .* sind (doppelt|dreimal)/))) soll = String(Number(m[0]) * (m[1] === 'doppelt' ? 2 : 3) ** (q.startsWith('In') ? 3 : 2))
          else if ((m = n(/^Wie gross ist diese Fläche für ([a-z]) = (\d+)/))) { const vor = l[0].teile[0].richtig; soll = String(formelWert(vor, { [m[0]]: Number(m[1]) })) }
          expect(soll, q).not.toBeNull()
          expect(formelStimmt(t.richtig, soll!), `${q} ${t.richtig}`).toBe(true)
          if (t.formel) { expect(t.fertig).toBe(true); for (const f of t.fehler!) expect(formelStimmt(f.antwort, t.richtig)).toBe(false); for (const x of [q, t.tipp ?? '', ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x.split(/[ .]/), q).not.toContain(t.richtig) }
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['3a', '3b', '3c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => raumNiveau(niveau, klassenKind(klasse), seedsFuerPlatzRaum(niveau, klasse, p)).flatMap((s) => s.stationen))
        kinder[0].forEach((s, i) => expect(new Set(kinder.map((k) => JSON.stringify(k[i]))).size, s.titel).toBe(30))
      }
    })
  }
})

describe('Neue Übungsaufgaben: Kreis, Körper, längere Seiten', () => {
  const loesung = (a: Aufgabe) => a.zahl?.term?.richtig ?? (a.zahl ? String(a.zahl.wert) : a.antworten[a.richtig].text)
  const pools = Object.entries(RAUM7).map(([k, bau]) => [k, bau('m6', 7)] as const)
  it('je mindestens 14 pro Schwierigkeit, alle verschieden, mindestens die Hälfte zum Eintippen', () => {
    for (const [k, l] of pools) {
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${k} ${s}`).toBeGreaterThanOrEqual(14)
      expect(new Set(l.map((a) => a.id)).size, k).toBe(l.length); expect(new Set(l.map((a) => a.frage)).size, k).toBe(l.length)
      expect(l.filter((a) => a.zahl).length * 2).toBeGreaterThanOrEqual(l.length)
    }
  })
  it('Lösungen aus dem Text neu gerechnet, falsche Antworten sind wirklich falsch, Sprache stimmt', () => {
    const F = Object.fromEntries(Object.entries(FACH).map(([x, y]) => [y, Number(x)]))
    for (const [, l] of pools) for (const a of l) {
      const f = a.frage, hat = (re: RegExp) => re.exec(f)?.slice(1)
      let s: string | undefined, m
      const Q = (t: string) => `(${t})²`
      if ((m = hat(/^Ein Kreis hat den Radius (\w+)[.,]/))) s = `π${Q(m[0])}`
      else if ((m = hat(/^Ein Halbkreis hat den Radius (\d+)/))) s = `${Number(m[0]) ** 2 / 2}π`
      else if ((m = hat(/^Ein Viertelkreis hat den Radius (\d+)/))) s = `${Number(m[0]) ** 2 / 4}π`
      else if ((m = hat(/Durchmesser (\d+)/))) s = `${(Number(m[0]) / 2) ** 2}π`
      else if ((m = hat(/Fenster.* und (\d+) hoch/))) s = `2r(${m[0]})+πr²:2`
      else if ((m = hat(/Sportplatz.* ist (\d+) lang/))) s = `2r(${m[0]})+πr²`
      else if ((m = hat(/^Aus einem Quadrat mit der Seite (\d+) wird/))) s = `${Number(m[0]) ** 2}−${(Number(m[0]) / 2) ** 2}π`
      else if ((m = hat(/Brett ist (\d+) lang und (\d+) breit.*Radius (\d+)/))) s = `${Number(m[0]) * Number(m[1])}−${Number(m[2]) ** 2}π`
      else if ((m = hat(/Seite (\d+)r wird ein Kreis/))) s = `(${m[0]}r)²−πr²`
      else if ((m = hat(/Scheibe hat den Radius (\w+)\..*Radius (\w+)\./))) s = `π(${m[0]})²−π(${m[1]})²`
      else if ((m = hat(/Seite ([a-z])\. Er ist (\d+) hoch/))) s = `${m[1]}${m[0]}²`
      else if ((m = hat(/Seite ([a-z])\. Seine Höhe ist (\w+)\./))) s = `${m[0]}²(${m[1]})`
      else if ((m = hat(/Grundseite ist (\w+) lang, die Höhe im Dreieck ist ([a-z])\. Das Prisma ist (\w+) hoch/))) s = `(${m[0]})(${m[1]})(${m[2]}):2`
      else if ((m = hat(/Rauminhalt (\w+)³\. Seine Grundfläche ist ein Quadrat mit der Seite ([a-z])/))) s = m[0]
      else if ((m = hat(/^Ein Zylinder hat den Radius (\d+) und den Rauminhalt (\d+)π/))) s = String(Number(m[1]) / Number(m[0]) ** 2)
      else if ((m = hat(/^Ein Zylinder hat den Radius (\w+) und die Höhe (\w+)\. (?:Jetzt )(.*)/))) { const z = m[2].match(/doppelt|dreimal|viermal|fünfmal/g)!.map((x) => F[x]); s = `π(${z[0]}r)²(${z.at(-1)}h)` }
      else if ((m = hat(/^Ein Zylinder hat den Radius (\w+) und die Höhe (\w+)\./))) s = `π(${m[0]})²(${m[1]})`
      else if ((m = hat(/^Ein Quadrat hat die Seite (\w+)\./))) s = Q(m[0])
      else if ((m = hat(/ist (\d+) \S+ gross.*Seiten sind (\S+) so lang/))) s = String(Number(m[0]) * F[m[1]] ** 2)
      else if ((m = hat(/passen (\d+) Liter.*Kanten sind (\S+) so lang/))) s = String(Number(m[0]) * F[m[1]] ** 3)
      else if ((m = hat(/^Ein Rechteck ist ([a-z]) lang und ([a-z]) breit/))) { const z = f.match(/doppelt|dreimal|viermal|fünfmal/g)!.map((x) => F[x]); s = `${z[0] * z.at(-1)!}${m[0]}${m[1]}` }
      else if ((m = hat(/^Ein Würfel hat die Kante (\w+)\./))) s = `(${m[0]})³`
      else if ((m = hat(/^Ein Quader hat die Kanten ([a-z]), ([a-z]) und ([a-z])\..* (\S+) so lang/))) s = `${F[m[3]] ** 3}${m[0]}${m[1]}${m[2]}`
      expect(s, f).toBeTruthy()
      expect(formelStimmt(loesung(a), s!), `${f} ${loesung(a)} ${s}`).toBe(true)
      for (const x of a.zahl?.term?.fehler.map((y) => y.term) ?? a.antworten.filter((_, i) => i !== a.richtig).map((y) => y.text)) if (!a.zahl || a.zahl.term) expect(formelStimmt(x, s!), `${f} ${x}`).toBe(false)
      if (a.zahl?.term) expect(formelFertig(a.zahl.term.richtig, a.zahl.term.richtig), f).toBe(true)
      for (const x of [f, ...a.hinweise, ...a.antworten.map((y) => y.feedback), ...(a.zahl?.term?.fehler ?? []).map((y) => y.text), a.zahl?.weg ?? '']) { expect(x, f).not.toMatch(/undefined|NaN|ß|·|\*|\bmal\b|\bplus\b|\bminus\b|(?<![\d.])1[a-zπ]\b|\d\.\d/); gleichungen(x, a.id) }
    }
  })
})
