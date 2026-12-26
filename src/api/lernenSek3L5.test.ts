import { describe, expect, it, vi } from 'vitest'
import { formelFertig, formelStimmt, formelWert } from './formelUmstellen'
import { klassenKind } from './lernenL1'
import { begruendenNiveau, kontrolleBegruenden, seedsFuerPlatzBegruenden } from './lernenSek3L5'
import { legenTipp, reglerTipp, termTipp, type RaumAufgabe, type RaumBilder } from './lernenSek3L4'
import { paareLegen, randUmQuadrat, ziffernTauschen, zweiUngeradeZahlen } from './lernenTheorieBegruenden'

/* Lektion «Begründen mit Termen»: rechnet alles aus Text und Bild neu nach und prüft die Sprache. */
const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 200 }, (_, i) => `kind${i}`)
export const VERBOTEN = /undefined|NaN|ß|\*|·|\boben\b|\bunten\b|\blinks\b|\brechts\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|(?<![\d.])[01][a-z]\b|\d\.\d|\+0| {2}/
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
