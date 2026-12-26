import { describe, expect, it, vi } from 'vitest'
import { formelFertig, formelStimmt, formelWert } from './formelUmstellen'
import { klassenKind } from './lernenL1'
import { begruendenNiveau, kontrolleBegruenden, seedsFuerPlatzBegruenden } from './lernenSek3L5'
import { legenTipp, reglerTipp, termTipp, type RaumAufgabe, type RaumBilder } from './lernenSek3L4'
import { gehoertZu, lernzielVon } from './lernziele'
import type { Aufgabe } from './types'
import { BEGRUENDEN7 } from './vorlagenBegruenden7'
import { paareLegen, randUmQuadrat, ziffernTauschen, zweiUngeradeZahlen } from './lernenTheorieBegruenden'

/* Lektion «Begründen mit Termen»: rechnet alles aus Text und Bild neu nach und prüft die Sprache. */
const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 200 }, (_, i) => `kind${i}`)
const VERBOTEN = /undefined|NaN|ß|\*|·|\boben\b|\bunten\b|\blinks\b|\brechts\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|(?<![\d.])[01][a-z]\b|\d\.\d|\+0| {2}/
const MIT = Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map((c, i) => [c, 3 + ((i * 7) % 11)]))
/** Rechnet einen Term mit Zahlen für die Buchstaben aus. null: kein Term */
function wert(t: string): number | null {
  const x = t.replace(/ /g, '').replace(/−/g, '-').replace(/⋅/g, '*').replace(/:/g, '/').replace(/([\da-z)²])(?=[a-z(])/g, '$1*').replace(/([a-z²)])(?=\d)/g, '$1*').replace(/²/g, '**2').replace(/[a-z]/g, (c) => String(MIT[c]))
  if (!/^[\d+\-*/()]+$/.test(x)) return null
  try { return Function(`return ${x}`)() as number } catch { return null }
}
const STUECK = String.raw`(?:\([\da-z²+−]+\)²?|[\da-z²()+−]+)`
/** Jede Gleichung im Text stimmt. Was ein Kind behauptet («Name: …»), darf falsch sein */
function gleichungen(t: string, wo: string) {
  if (/^\p{Lu}\p{Ll}+: /u.test(t)) return
  for (const m of t.matchAll(new RegExp(`(?<![\\p{L}\\d⋅:+−(=] ?)(${STUECK}(?: [⋅:+−] ${STUECK})*) = (${STUECK}(?: [⋅:+−] ${STUECK})*)(?=[\\s,.]|$)`, 'gu'))) {
    /* «n = 5» und «37 = 2n+1» sind keine Rechnungen, sondern Angaben */
    if (/[a-z]/.test(m[1]) !== /[a-z]/.test(m[2]) || /^[a-z]$/.test(m[1])) continue
    const [x, y] = [wert(m[1]), wert(m[2])]
    if (x !== null && y !== null) expect(x, `${wo}: ${m[0]}`).toBe(y)
  }
}
const bildText = (b?: RaumBilder): string[] => (!b ? [] : b.art === 'planzeilen' ? [...b.zeilen, b.klein ?? ''] : [b.titel ?? '', b.unten ?? '', ...b.texte.map((x) => x.t)])
const worte = (a: RaumAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...bildText(a.bild), ...bildText(a.geloest), ...(a.art === 'satz' ? [a.muster] : a.art === 'zahl' ? Object.values(a.fallen) : a.art === 'wahl' ? a.antworten.flatMap((x) => [x.text, x.tipp]) : a.art === 'formel' ? a.falsch.map((x) => x.text) : a.art === 'legen' ? [...a.tipps, ...a.karten] : a.art === 'regler' ? [a.zuKlein ?? '', a.zuGross ?? '', a.tabelle?.tipp ?? '', ...a.bilder.flatMap(bildText)] : a.karten.flatMap((x) => Object.values(x.fallen)))]
vi.setConfig({ testTimeout: 60000 })

describe('3. Sek, Lektion 5 «Begründen mit Termen»', () => {
  it('der Prüfer selbst erkennt falsche Gleichungen', () => {
    for (const t of ['2n + 2n + 2 = 4n+3', '(n+1)² − n² = 2n+2', '10a − a = 8a', '47 + 74 = 122']) expect(() => gleichungen(t, 'x'), t).toThrow()
    for (const t of ['2n + 2n + 2 = 4n+2', '(n+1)² − n² = 2n+1', '11a+11b = 11(a+b)', 'n = 5 und 37 = 2n+1']) gleichungen(t, 'x')
  })
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu gerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) for (const schritt of begruendenNiveau(niveau, kind)) {
        const alle = schritt.stationen.map((s) => s.raum!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length >= 3).toBe(niveau === 'schwer')
        for (const st of alle) {
          expect(st.aufgaben.length).toBeGreaterThanOrEqual(3)
          for (const a of st.aufgaben) {
            const wo = `${kind} ${niveau} ${schritt.id} ${a.art} ${a.text}`
            for (const x of [st.rede, st.lob, st.bildText, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); gleichungen(x, wo) }
            for (const x of [...a.hinweise, a.tipp]) expect(x.replace(/\b[a-z] = \d+/g, ''), wo).not.toContain('=')
            if (a.art === 'formel') {
              expect(termTipp(a, a.richtig)).toBeNull(); expect(formelFertig(a.richtig, a.richtig), wo).toBe(true); expect(a.falsch.length, wo).toBeGreaterThanOrEqual(2); expect(a.danach.replace(/ /g, ''), wo).toContain(a.richtig); expect(a.richtig.length, wo).toBeLessThanOrEqual(14)
              for (const x of a.falsch) { expect(formelWert(x.term, MIT), `${wo} ${x.term}`).not.toBeNull(); expect(x.text.split(/[ .?]/), wo).not.toContain(a.richtig) }
              for (const x of [a.text, a.tipp, ...a.hinweise, ...bildText(a.bild)]) expect(x.split(/[ .?]/), wo).not.toContain(a.richtig)
            }
            if (a.art === 'zahl') { expect(Object.keys(a.fallen).length, wo).toBeGreaterThan(0); expect(Number.isInteger(a.richtig) && a.richtig > 0, wo).toBe(true); if (a.richtig > 25) for (const x of [a.text, ...a.hinweise, a.tipp, ...Object.values(a.fallen), ...bildText(a.bild)]) expect(x.split(/[^\d]+/), `${wo} ${x}`).not.toContain(String(a.richtig)) }
            if (a.art === 'wahl') { expect(a.antworten[a.richtig].tipp).toBe(''); expect(a.antworten.filter((x) => !x.tipp)).toHaveLength(1); expect(new Set(a.antworten.map((x) => x.text)).size, wo).toBe(4) }
            if (a.art === 'legen') { expect(legenTipp(a, a.richtig)).toBeNull(); expect(new Set(a.karten).size, wo).toBe(a.karten.length); for (const x of a.richtig) expect(a.karten).toContain(x); expect(a.tipps).toHaveLength(a.orte.length); expect(a.karten.length).toBeGreaterThan(a.orte.length) }
            if (a.art === 'regler') { expect(reglerTipp(a, a.ziel ?? a.von, (a.tabelle?.werte ?? []).map(String))).toBeNull(); for (const x of a.tabelle?.bei ?? []) expect(x <= a.von + a.bilder.length - 1).toBe(true) }
            if (a.art === 'werte') for (const k of a.karten) { expect(Number.isInteger(k.richtig) && k.richtig > 0, wo).toBe(true); const w = /^\d+ \+ \d+$/.test(k.text) ? wert(k.text) : null; if (w !== null) expect(k.richtig).toBe(w) }
            /* Zahlen aus dem Text neu rechnen */
            const T = a.text, hat = (re: RegExp) => re.exec(T)?.slice(1).map(Number)
            let m
            if (a.art === 'zahl' && (m = hat(/^Um wie viel ist (\d+)² grösser als (\d+)²/))) expect(a.richtig, wo).toBe(m[0] ** 2 - m[1] ** 2)
            if (a.art === 'zahl' && (m = hat(/^Um wie viel ist (\d+)² kleiner als (\d+)²/))) expect(a.richtig, wo).toBe(m[1] ** 2 - m[0] ** 2)
            if (a.art === 'zahl' && (m = hat(/^Zwei Nachbarzahlen geben zusammen (\d+)/))) expect(a.richtig + a.richtig + 1, wo).toBe(m[0])
            if (a.art === 'zahl' && (m = hat(/^Die Zahl (\d+) ist ungerade/))) expect(2 * a.richtig + 1, wo).toBe(m[0])
            if (a.art === 'zahl' && (m = hat(/grössere ist um (\d+) grösser/))) expect((a.richtig + 1) ** 2 - a.richtig ** 2, wo).toBe(m[0])
            if (a.art === 'zahl' && (m = hat(/^Setze [a-z] = (\d+) ein/))) { const f = bildText(a.bild).find((y) => /^\d[a-z][+−]\d$/.test(y))!; expect(formelWert(f, { [/[a-z]/.exec(f)![0]]: m[0] }), wo).toBe(a.richtig) }
            if (a.art === 'zahl' && /^\d+ [+−] \d+ = $/.test(a.vor)) expect(wert(a.vor.slice(0, -3)), wo).toBe(a.richtig)
            const oft = a.art === 'zahl' && T.includes('Trick') ? null : a.art === 'zahl' && a.bild.art === 'planzeilen' && /^\d\d [+−] \d\d$/.test(a.bild.zeilen[0]) ? wert(a.bild.zeilen[0]) : null
            if (oft !== null && a.art === 'zahl') expect(a.richtig, wo).toBe(oft)
            if (a.art === 'wahl' && (m = hat(/^Zwischen einer Zahl und der getauschten Zahl ist der Unterschied (\d+)/))) { const u = (z: string) => Math.abs(Number(z) - Number(z.split('').reverse().join(''))); expect(a.antworten.filter((x) => u(x.text) === m![0]).map((x) => x.text), wo).toEqual([a.antworten[a.richtig].text]) }
          }
        }
        const [s] = alle, t = s.paar ? paareLegen(s.paar) : s.summe ? zweiUngeradeZahlen(s.summe) : s.ziffern ? ziffernTauschen(s.ziffern) : randUmQuadrat(s.rand!)
        for (const x of [t.merke, ...t.schritte.flatMap((y) => [y.text, ...bildText(y.bild as RaumBilder), ...bildText(y.geloest?.bild as RaumBilder | undefined), ...(y.tafel ?? []), y.frage?.tipp ?? '', y.frage?.danach ?? '']), ...[...t.plakat.schritte, ...(t.plakat.spaeter ?? [])].flatMap((y) => [y.text, y.rechnung ?? '']), ...t.plakat.fehler.map((y) => y.ja)]) { expect(x).not.toMatch(VERBOTEN); gleichungen(x, 'Theorie') }
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrolleBegruenden(niveau, kind)
        expect(l.map((k) => k.id)).toEqual(niveau === 'leicht' ? ['k1', 'k3', 'k5'] : ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8'])
        for (const t of l.flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          for (const x of [t.frage, t.tipp ?? '', ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x, t.frage).not.toMatch(VERBOTEN)
          for (const x of t.hinweise!) expect(x).not.toContain('=')
          const q = t.frage, n = (re: RegExp) => re.exec(q)?.slice(1)
          if (t.art === 'wahl') {
            expect(t.antworten).toHaveLength(4); expect(new Set(t.antworten).size).toBe(4); expect(t.fehler).toHaveLength(3)
            if (q.includes('widerlegen')) {
              const zahlen = (x: string) => x.split(' + ').map(Number), summe = (x: string) => zahlen(x).reduce((p, y) => p + y, 0), stimmt = (x: string) => (q.includes('durch 4') ? summe(x) % 4 === 0 : q.includes('durch 3') ? summe(x) % 3 === 0 : summe(x) % 2 === 0)
              expect(t.antworten!.filter((x) => !stimmt(x)), q).toEqual([t.antworten![Number(t.richtig)]])
              for (const x of t.antworten!) { const z = zahlen(x); if (q.includes('geraden Zahlen') && !q.includes('ungeraden')) expect(z.every((y) => y % 2 === 0)).toBe(true); if (q.includes('ungeraden')) expect(z.every((y) => y % 2 === 1)).toBe(true); if (q.includes('Nachbar')) expect(z.every((y, i) => !i || y === z[i - 1] + 1)).toBe(true) }
            } else expect(t.antworten![Number(t.richtig)]).toBe('Sie ist immer gerade.')
            continue
          }
          let soll: string | null = null, m
          if ((m = n(/^2([a-z]) ist eine gerade Zahl/))) soll = `2${m[0]}+1`
          else if ((m = n(/^Die Zahl (\d+) ist ungerade/))) soll = String((Number(m[0]) - 1) / 2)
          else if ((m = n(/^Drei ungerade Zahlen .* heisst 2([a-z])\+1/))) soll = `2${m[0]}+1+2+2`
          else if ((m = n(/^Teilst du eine Zahl durch (\d+), bekommst du ([a-z]) und den Rest (\d+)/))) soll = `${m[0]}${m[1]}+${m[2]}`
          else if ((m = n(/^Zwei ungerade Zahlen.* heissen (\S+) und (\S+?)\. /))) soll = `${m[0]}+${m[1]}`
          else if ((m = n(/^Eine Zahl hat ([a-z]) Zehner und ([a-z]) Einer/))) soll = `10${m[0]}+${m[1]}`
          else if ((m = n(/^Zähle die Zahl (\d)(\d) und/))) soll = String(Number(m[0] + m[1]) + Number(m[1] + m[0]))
          else if ((m = n(/^Zähle (\S+) und (\S+) zusammen/))) soll = `${m[0]}+${m[1]}`
          else if ((m = n(/erste Ziffer um (\d) grösser/))) soll = String(Number(`${Number(m[0]) + 1}1`) - Number(`1${Number(m[0]) + 1}`))
          else if ((m = n(/geben zusammen (\d+)\. Wie gross ist die Summe der beiden/))) soll = String(Number(m[0]) / 11)
          else if ((m = n(/^Um wie viel ist (\d+)² grösser als (\d+)²/))) soll = String(Number(m[0]) ** 2 - Number(m[1]) ** 2)
          else if ((m = n(/^Ein Quadrat hat die Seite ([a-z])\. Die Seite wird um (\d) länger/))) soll = `(${m[0]}+${m[1]})²−${m[0]}²`
          else if ((m = n(/^Du weisst: (\d+)² .* ist (\d+)² kleiner/))) soll = String(Number(m[0]) ** 2 - Number(m[1]) ** 2)
          else if ((m = n(/^Schreibe (\(\S+\)²) ohne/))) soll = m[0]
          expect(soll, q).not.toBeNull()
          expect(formelStimmt(t.richtig, soll!), `${q} ${t.richtig}`).toBe(true)
          if (t.formel) { expect(t.fertig).toBe(true); for (const f of t.fehler!) expect(formelStimmt(f.antwort, t.richtig)).toBe(false); for (const x of [q, t.tipp ?? '', ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x.split(/[ .]/), q).not.toContain(t.richtig) }
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['3a', '3b', '3c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => begruendenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzBegruenden(niveau, klasse, p)).flatMap((s) => s.stationen))
        expect(kinder[0].filter((_, i) => new Set(kinder.map((k) => JSON.stringify(k[i]))).size < 30).map((s) => s.titel)).toEqual([])
      }
    })
  }
})

describe('Neue Übungsaufgaben: Begründen mit Termen', () => {
  const loesung = (a: Aufgabe) => a.zahl?.term?.richtig ?? (a.zahl ? String(a.zahl.wert) : a.antworten[a.richtig].text)
  const pools = Object.entries(BEGRUENDEN7).map(([k, bau]) => [k, bau('m6', 7)] as const)
  it('je mindestens 14 pro Schwierigkeit, alle verschieden, auf mittel und schwer meistens zum Eintippen', () => {
    for (const [k, l] of pools) {
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${k} ${s}`).toBeGreaterThanOrEqual(14)
      expect(new Set(l.map((a) => a.id)).size, k).toBe(l.length); expect(new Set(l.map((a) => a.frage)).size, k).toBe(l.length)
      expect(l.filter((a) => a.zahl).length, k).toBeGreaterThanOrEqual(14)
    }
    const alle = pools.flatMap(([, l]) => l)
    expect(alle.filter((a) => a.zahl).length * 2).toBeGreaterThan(alle.length)
  })
  it('gehören zu Lernziel 7.1 und zu genau einem Teilziel, aber nicht zur Lektion der 1. Sek', () => {
    for (const [, l] of pools) for (const a of l) {
      expect(lernzielVon(a.vorlage)?.id).toBe('tv-7-1'); expect(gehoertZu(a, 'tv-7-1')).toBe(false)
      expect(['zahlen', 'gerade', 'ziffern', 'quadrat'].filter((x) => gehoertZu(a, `tv-7-1-${x}`)), a.id).toHaveLength(1)
    }
    expect(gehoertZu({ vorlage: 'beweis-koerbe' }, 'tv-7-1')).toBe(true)
  })
  it('Lösungen aus dem Text neu gerechnet, falsche Antworten sind wirklich falsch, Sprache stimmt', () => {
    const immer = (t: string, ok: (x: number) => boolean) => { const L = /[a-z]/.exec(t)![0]; return Array.from({ length: 30 }, (_, i) => formelWert(t, { [L]: i + 1 })!).every(ok) }
    for (const [, l] of pools) for (const a of l) {
      const f = a.frage, hat = (re: RegExp) => re.exec(f)?.slice(1)
      let s: string | undefined, m
      let pruef: ((x: string) => boolean) | undefined
      const tauscht = (z: string) => Number(z.split('').reverse().join(''))
      if ((m = hat(/^Es liegen ([a-z]) Paare und ein/))) s = `2${m[0]}+1`
      else if ((m = hat(/^Es liegen ([a-z]) Paare da/))) s = `2${m[0]}`
      else if ((m = hat(/^Die Zahl (\d+) ist ungerade/))) s = String((Number(m[0]) - 1) / 2)
      else if ((m = hat(/^Teilst du eine Zahl durch (\d+), bekommst du ([a-z]) und den Rest (\d+)/))) s = `${m[0]}${m[1]}+${m[2]}`
      else if ((m = hat(/^Mit (\d+)[a-z]\+(\d+) .* entsteht die Zahl (\d+)/))) s = String((Number(m[2]) - Number(m[1])) / Number(m[0]))
      else if ((m = hat(/immer durch (\d+) teilbar\?/))) { const k = Number(m[0]); pruef = (x) => immer(x, (y) => y % k === 0) }
      else if (/immer eine gerade Zahl/.test(f)) pruef = (x) => immer(x, (y) => y % 2 === 0)
      else if (/immer eine ungerade Zahl/.test(f)) pruef = (x) => immer(x, (y) => y % 2 === 1)
      else if ((m = hat(/direkt aufeinander\. Die erste heisst ([a-z])\. Wie heisst die dritte/))) s = `${m[0]}+2`
      else if ((m = hat(/direkt vor ([a-z]) kommt/))) s = `${m[0]}−1`
      else if ((m = hat(/^2([a-z])\+(\d+) ist eine (gerade|ungerade) Zahl/))) { expect(m[2]).toBe(Number(m[1]) % 2 ? 'ungerade' : 'gerade'); s = `2${m[0]}+${m[1]}+2` }
      else if ((m = hat(/Die mittlere heisst (\S+)\. /))) s = `${m[0]}−2`
      else if ((m = hat(/^(\d+)([a-z]) ist durch \d+ teilbar/))) s = `${m[0]}${m[1]}+${m[0]}`
      else if ((m = hat(/^Du zählst die Zahlen (\S+) und (\S+) zusammen/))) { const e = m.filter((x) => x.endsWith('+1')).length; pruef = (x) => x === `Sie ist immer ${e % 2 ? 'ungerade' : 'gerade'}.` }
      else if ((m = hat(/^Eine Summe hat (\S+) Plättchen/))) s = `(${m[0]}):2`
      else if ((m = hat(/^Du legst (\d+) und (\d+) Plättchen/))) s = String((Number(m[0]) + Number(m[1])) / 2)
      else if ((m = hat(/^Zähle (?:die Zahlen )?(\S+[a-z]\S*) und (\S+[a-z]\S*) zusammen/))) s = `${m[0]}+${m[1]}`
      else if ((m = hat(/^Drei Zahlen folgen direkt aufeinander\. Die erste heisst (\S+)\. Schreibe/))) s = `3(${m[0]})+3`
      else if ((m = hat(/^Drei ungerade Zahlen folgen aufeinander\. Die erste heisst (\S+)\. Schreibe/))) s = `3(${m[0]})+6`
      else if ((m = hat(/^Eine Zahl hat (\w) Hunderter, (\d) Zehner und (\w) Einer/))) s = `100${m[0]}+10(${m[1]})+${m[2]}`
      else if ((m = hat(/^Eine Zahl hat (\w) Zehner und (\w) Einer/))) s = `10(${m[0]})+${m[1]}`
      else if ((m = hat(/^Eine Zahl heisst 10([a-z])\+([a-z])/))) s = `10${m[1]}+${m[0]}`
      else if ((m = hat(/Zehnerziffer ([a-z])\. Die Einerziffer ist um (\d) grösser/))) s = `10${m[0]}+${m[0]}+${m[1]}`
      else if ((m = hat(/^Zähle die Zahl (\d+) und/))) s = String(Number(m[0]) + tauscht(m[0]))
      else if ((m = hat(/^Ziehe von (\d+) die/))) s = String(Number(m[0]) - tauscht(m[0]))
      else if ((m = hat(/geben zusammen (\d+)\. .* um (\d) grösser/))) { const [S, D] = m.map(Number), z = Array.from({ length: 90 }, (_, i) => String(i + 10)).filter((x) => Number(x) + tauscht(x) === S && Number(x[0]) - Number(x[1]) === D); expect(z, f).toHaveLength(1); s = z[0] }
      else if ((m = hat(/^Ein Quadrat hat die Seite (\S+)\. Die Seite wird um (\d+) länger/))) s = `(${m[0]}+${m[1]})²−(${m[0]})²`
      else if ((m = hat(/^Ein Quadrat hat die Seite (\S+)\. Schreibe seine/))) s = `(${m[0]})²`
      else if ((m = hat(/^Um wie viel ist (\d+)² grösser als (\d+)²/))) s = String(Number(m[0]) ** 2 - Number(m[1]) ** 2)
      else if ((m = hat(/Wie gross ist (\d+)²\?/))) s = String(Number(m[0]) ** 2)
      else if ((m = hat(/^Zwei Quadratzahlen.* um (\d+) grösser/))) { const U = Number(m[0]); s = String(Array.from({ length: 99 }, (_, i) => i).find((n) => (n + 1) ** 2 - n ** 2 === U)) }
      const andere = a.zahl?.term?.fehler.map((y) => y.term) ?? (a.zahl ? [] : a.antworten.filter((_, i) => i !== a.richtig).map((y) => y.text))
      if (pruef) { expect(pruef(loesung(a)), f).toBe(true); for (const x of andere) expect(pruef(x), `${f} ${x}`).toBe(false) }
      else {
        expect(s, f).toBeTruthy()
        expect(formelStimmt(loesung(a), s!), `${f} ${loesung(a)} ${s}`).toBe(true)
        for (const x of andere) expect(formelStimmt(x, s!), `${f} ${x}`).toBe(false)
      }
      if (a.zahl?.term) { expect(formelFertig(a.zahl.term.richtig, a.zahl.term.richtig), f).toBe(true); expect(a.zahl.term.richtig.length, f).toBeLessThanOrEqual(14) }
      for (const x of [f, ...a.hinweise, ...a.antworten.map((y) => y.feedback), ...(a.zahl?.term?.fehler ?? []).map((y) => y.text), a.zahl?.weg ?? '']) { expect(x, f).not.toMatch(VERBOTEN); gleichungen(x, a.id) }
    }
  })
})
