import { describe, expect, it, vi } from 'vitest'
import { bruchTermStatus, gleicherBruch } from './bruchTerm'
import { klassenKind } from './lernenL1'
import { bruecheNiveau, kontrolleBrueche, seedsFuerPlatzBrueche, type BruchAufgabe } from './lernenSek3L2'
import { gekuerzt, groesste, klebTipp, kText, kuerzTipp, teilerTipp, ZIEL_KUERZEN, type KTerm } from './lernenSek3L2Kuerzen'

const NIVEAUS = ['leicht', 'mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
/** Rechnet einen Term aus, unabhängig vom Bau der Aufgaben */
const wert = (term: string, n: number): number => {
  const t = term.replace(/−/g, '-').replace(/⋅/g, '*').replace(/:/g, '/').replace(/(\d)([nxa])/g, '$1*$2').replace(/[nxa]/g, `(${n})`).replace(/\s/g, '')
  if (!/^[\d+\-*/().]+$/.test(t)) return NaN
  return Function(`return ${t}`)() as number
}
/** Zahlen eines Bruchs «(4n+6)/8» von Hand gelesen */
const lies = (text: string) => { const m = text.match(/^\(?(\d*)[nxa](?:\+(\d+))?\)?\/(\d+)$/)!; return [Number(m[1] || 1), Number(m[2] ?? 0), Number(m[3])] }
const kuerzbar = (text: string) => { const l = lies(text); return Array.from({ length: 60 }, (_, i) => i + 2).some((k) => l.every((x) => x % k === 0)) }
const gleich = (a: string, b: string) => [1, 4, 7, 30].every((n) => Math.abs(wert(a, n) - wert(b, n)) < 1e-9)
const VERBOTEN = /undefined|NaN|ß|\*|·|-\d|\boben\b|\bunten\b|\blinks\b|\brechts\b|\d{4}|\bmal\b|\bplus\b|\bminus\b|\b[01][nxa]\b|\d\.\d|\+0/
const worte = (a: BruchAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...(a.art === 'satz' ? [a.muster] : a.art === 'zahl' ? Object.values(a.fallen) : a.art === 'felder' ? a.karten.flatMap((k) => [k.text, k.tipp]) : a.art === 'wahl' ? a.antworten.flatMap((x) => [x.text, x.tipp]) : [])]
/** Jede Gleichung zwischen Brüchen und jede Teilung im Text stimmt */
function gleichungen(text: string, wo: string) {
  for (const m of text.matchAll(/(\S+\/\d+) = (\S+\/\d+)/g)) expect(gleich(m[1], m[2].replace(/\.$/, '')), `${wo}: ${m[0]}`).toBe(true)
  for (const m of text.matchAll(/(\d*[nxa]?) : (\d+) = (\d*[nxa]?)/g)) expect(gleich(`${m[1]}/${m[2]}`, m[3]), `${wo}: ${m[0]}`).toBe(true)
}
vi.setConfig({ testTimeout: 20000 })

describe('3. Sek, Lektion 2, Schritt 2: Kürzen', () => {
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu gerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const alle = bruecheNiveau(niveau, kind)[1].stationen.map((s) => s.bruch!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBe(niveau === 'schwer' ? 4 : 0)
        for (const st of alle) for (const a of st.aufgaben) {
          const wo = `${kind} ${niveau} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); gleichungen(x, wo) }
          for (const x of [...a.hinweise, a.tipp]) expect(x, wo).not.toContain('=')
          if (niveau === 'leicht') expect(worte(a).join(' '), wo).not.toMatch(/\([nxa\d]+\+/)
          if (a.art === 'kleben' || a.art === 'teiler' || a.art === 'bruch') {
            const auf = kText(a.t), zu = kText(gekuerzt(a.t)), k = groesste(a.t)
            expect(kuerzbar(auf), wo).toBe(true); expect(kuerzbar(zu), wo).toBe(false); expect(gleich(auf, zu), wo).toBe(true); expect(a.danach).toContain(zu); expect(gekuerzt(a.t).d, wo).toBeGreaterThan(1)
            expect(kuerzTipp(a.t, zu)).toBeNull(); expect(kuerzTipp(a.t, auf)).toContain('noch der Bruch')
            for (const x of [a.text, ...a.hinweise]) expect(x).not.toContain(zu)
            if (a.art === 'kleben') { expect(a.t.d).toBeLessThanOrEqual(12); expect(k).toBeLessThanOrEqual(6); expect(a.t.a).toBeLessThan(a.t.d); expect(klebTipp(a.t, k, zu)).toBeNull(); expect(klebTipp(a.t, k, auf)).not.toBeNull(); expect(klebTipp(a.t, 1, zu)).not.toBeNull() }
            if (a.art === 'teiler') { expect(k).toBeLessThanOrEqual(12); for (let x = 1; x <= 12; x++) expect(teilerTipp(a.t, x) === null, `${wo} ${x}`).toBe(x === k) }
          }
          if (a.art === 'felder') { expect(new Set(a.karten.map((k) => k.text)).size, wo).toBe(a.karten.length); for (const k of a.karten) expect(kuerzbar(k.text), `${wo} ${k.text}`).toBe(k.fach === 1) }
          if (a.art === 'zahl') { const m = a.text.match(/ist (\S+) für . = (\d+)\?/)!; expect(wert(m[1], Number(m[2])), wo).toBe(a.richtig); expect(Object.keys(a.fallen).length).toBeGreaterThan(1) }
          if (a.art === 'wahl') {
            expect(a.antworten[a.richtig].tipp).toBe(''); expect(a.antworten.filter((x) => !x.tipp)).toHaveLength(1); expect(new Set(a.antworten.map((x) => x.text)).size, wo).toBe(a.antworten.length)
            if (a.nummern) {
              const auf = a.text.match(/kürzt (\S+)\. In/)![1], ergebnis = a.antworten[3].text.replace('Ergebnis: ', ''), k = Number(a.antworten[0].text.match(/\d+/)![0]), [x, z, d] = lies(auf)
              expect(gleich(auf, ergebnis), wo).toBe(false)
              const zeile = [a.antworten[1].text, a.antworten[2].text].map((t) => t.split(', also ')), zaehler = zeile[0].at(-1)!.split(/ = |Zähler: /).at(-1)!, nenner = zeile[1][0].split(' = ').at(-1)!
              /* Die angegebene Zeile ist wirklich die erste falsche */
              const zaehlerOk = [x, z].every((v) => v % k === 0) && gleich(zaehler, `(${x}n+${z})/${k}`), nennerOk = Number(nenner) === d / k
              expect(a.richtig, `${wo} ${a.antworten.map((t) => t.text)}`).toBe(zaehlerOk ? 2 : 1); if (zaehlerOk) expect(nennerOk).toBe(false)
            }
          }
        }
      }
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrolleBrueche(niveau, kind).filter((k) => k.lernziel === ZIEL_KUERZEN)
        expect(l.map((k) => k.id)).toEqual(niveau === 'leicht' ? ['k3'] : ['k3', 'k4'])
        for (const t of l.flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          for (const x of [t.frage, t.tipp ?? '', ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) { expect(x, t.frage).not.toMatch(VERBOTEN); if (t.art !== 'wahl') expect(x).not.toContain(t.bruch ? t.richtig : '=') }
          for (const x of t.hinweise!) expect(x).not.toContain('=')
          if (t.bruch) { const auf = t.frage.split(': ')[1]; expect(gleich(auf, t.richtig), t.frage).toBe(true); expect(kuerzbar(t.richtig)).toBe(false); expect(t.tipp).toMatch(/dieselbe Zahl/); for (const f of t.fehler!) { expect(bruchTermStatus(f.antwort, t.richtig), `${t.frage} ${f.antwort}`).toBe('falsch'); expect(gleicherBruch(f.antwort, t.richtig)).toBe(false) } }
          else if (t.art === 'zahl') { const [a, , d] = lies(t.frage.match(/kürzt (\S+)\. /)![1]); expect(Math.max(...Array.from({ length: d }, (_, i) => i + 1).filter((k) => a % k === 0 && d % k === 0))).toBe(Number(t.richtig)); expect(t.fehler!.some((f) => f.antwort === t.richtig)).toBe(false) }
          else { expect(new Set(t.antworten).size, String(t.antworten)).toBe(4); t.antworten!.forEach((x, i) => expect(kuerzbar(x), x).toBe(String(i) !== t.richtig)) }
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['3a', '3b', '3c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => bruecheNiveau(niveau, klassenKind(klasse), seedsFuerPlatzBrueche(niveau, klasse, p))[1].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
      }
    })
  }
  it('Rückmeldung zu typischen Fehlern', () => {
    const t: KTerm = { a: 4, z: 6, d: 8, b: 'n' }, e: KTerm = { a: 4, z: 0, d: 8, b: 'n' }
    expect(kText(gekuerzt(t))).toBe('(2n+3)/4')
    expect(kuerzTipp(t, '(3+2n)/4')).toBeNull()
    expect(kuerzTipp(t, '(2n+6)/4')).toContain('Die 6 gehört auch zum Zähler')
    expect(kuerzTipp(t, '(4n+3)/4')).toContain('4n gehört auch zum Zähler')
    expect(kuerzTipp(t, '(2n+3)/8')).toContain('nur den Zähler geteilt')
    expect(kuerzTipp(e, '4n/2')).toContain('nur den Nenner geteilt')
    expect(kuerzTipp(e, '2n/4')).toContain('es geht noch weiter')
    expect(kuerzTipp(e, '1/2')).toContain('Buchstabe n')
    expect(kuerzTipp({ ...e, d: 6 }, '2n/4')).toContain('ziehst nichts ab')
    expect(klebTipp(e, 3, '1/2')).toContain('bleiben Stücke übrig')
    expect(klebTipp({ ...e, a: 2 }, 4, 'n/2')).toContain('nur zum Teil gefärbt')
    expect(klebTipp(e, 2, '2n/4')).toContain('noch weiter')
    expect(gleicherBruch('(2+n)/3', '(n+2)/3')).toBe(true)
    expect(gleicherBruch('2n/6', 'n/3')).toBe(false)
  })
})
