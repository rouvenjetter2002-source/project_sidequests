import { describe, expect, it, vi } from 'vitest'
import { klassenKind } from './lernenL1'
import { kontrollePotenzen, pot, potenzenNiveau, seedsFuerPlatzPotenzen, type PotenzAufgabe } from './lernenSek3L1'
import { kuerzTipp, lueckenTipp, teil, teilErgebnis, teilText, teilTipp, wegTeile, wegTeilText, wegTeilTipp, zeilenText, ZIEL_TEILEN } from './lernenSek3L1Teilen'
import { termStimmt } from './termEingabe'

const NIVEAUS = ['mittel', 'schwer'] as const
const KINDER = Array.from({ length: 300 }, (_, i) => `kind${i}`)
const HOCH = '⁰¹²³⁴⁵⁶⁷⁸⁹'
/** Unabhängig nachrechnen: aus «12a⁵ : (3a²)» wird eine Rechnung mit grossen ganzen Zahlen. Geht eine Teilung nicht auf, kommt null */
function wert(term: string, n: number): bigint | null {
  const js = term.replace(/[anx]/g, 'v').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (h) => `**${[...h].map((z) => HOCH.indexOf(z)).join('')}n`).replace(/(?<!\*\*|\d)(\d+)(?!\d|n)/g, '$1n').replace(/(\d)n(?=[v(])/g, '$1n*').replace(/v/g, `${n}n`).replace(/⋅/g, '*').replace(/:/g, '/').replace(/−/g, '-')
  if (!/^[\dn*+\-/() ]+$/.test(js)) return null
  try {
    if (js.includes('/') && !Number.isInteger((0, eval)(js.replace(/(\d)n/g, '$1')))) return null
    return (0, eval)(js) as bigint
  } catch { return null }
}
const gleich = (s: string, t: string) => [2, 3, 5].every((n) => { const w = wert(s, n); return w !== null && w === wert(t, n) })
const VERBOTEN = /undefined|NaN|ß|\*|·|\boben\b|\blinks\b|\brechts\b|\d{4}|(?<!-)\bmal\b|\bplus\b|\bminus\b|(?<![\d.])[01][nax]\b|(?<![¹²³⁴⁵⁶⁷⁸⁹])⁰/
const worte = (a: PotenzAufgabe): string[] => [a.text, a.tipp, a.danach, ...a.hinweise, a.rede ?? '', ...(a.art === 'satz' ? [a.muster] : a.art === 'zahl' ? [a.vor, a.nach, ...Object.values(a.fallen)] : a.art === 'wahl' ? a.antworten.map((x) => x.tipp) : a.art === 'probe' ? a.zeilen.flatMap((z) => [...z.fallen.flatMap((f) => Object.values(f)), ...(z.sonst ?? [])]) : [])]
/** Jede Gleichung im Text neu rechnen */
let gerechnet = 0
const gleichungen = (x: string, wo: string) => { for (const satz of x.split(/ und |, |(?<=[a-zäöü\d]): (?=[\d]+ : )|\. /)) { const s = satz.split(' = ').map((t) => t.replace(/\.$/, '')); if (s.length > 1 && s.every((t) => wert(t, 3) !== null)) { gerechnet++; for (let i = 1; i < s.length; i++) expect(wert(s[0], 3), `${wo}: ${x}`).toBe(wert(s[i], 3)) } } }
const paarweise = (l: string[]) => new Set(l).size === l.length
vi.setConfig({ testTimeout: 30000 })

describe('3. Sek, Lektion 1, Schritt 4: Potenzen teilen', () => {
  it('der Prüfrechner rechnet richtig', () => {
    expect(wert('a⁵ : a²', 2)).toBe(8n); expect(wert('12a⁵ : (3a²)', 2)).toBe(32n); expect(wert('a² ⋅ a⁵ : a³', 3)).toBe(81n); expect(wert('a² : a⁵', 2)).toBeNull(); expect(wert('32 : 4', 1)).toBe(8n); expect(wert('a¹² : a¹⁰', 3)).toBe(9n)
  })
  it('leicht hat diesen Schritt nicht', () => { expect(potenzenNiveau('leicht', 'x')).toHaveLength(3); expect(kontrollePotenzen('leicht', 'x').some((k) => k.lernziel === ZIEL_TEILEN)).toBe(false) })
  for (const niveau of NIVEAUS) {
    it(`${niveau}: Lösungen neu gerechnet, Sprache geprüft`, () => {
      for (const kind of KINDER) {
        const alle = potenzenNiveau(niveau, kind)[3].stationen.map((s) => s.potenz!)
        expect(alle).toHaveLength(4)
        expect(alle.filter((s) => s.aufgaben.some((a) => a.art === 'satz')).length).toBe(niveau === 'schwer' ? 3 : 0)
        const b = alle[0].teilen!, erste = alle[0].aufgaben[0]
        expect(paarweise([b.p - b.q, b.q, b.p / b.q].map(String))).toBe(true)
        expect(erste.art === 'kuerzen' && erste.b === b.b && erste.teilung.z.e === b.p && erste.teilung.n.e === b.q).toBe(true)
        for (const st of alle) for (const a of st.aufgaben) {
          const wo = `${kind} ${niveau} ${a.text}`
          for (const x of [st.rede, st.lob, ...worte(a)]) { expect(x, wo).not.toMatch(VERBOTEN); if (a.art !== 'satz') gleichungen(x, wo) }
          for (const x of [...a.hinweise, a.tipp]) expect(x.replace(/[anx] = \d/g, ''), wo).not.toContain('=')
          if (a.art === 'kuerzen' || (a.art === 'potenz' && a.teilung)) {
            const L = a.art === 'kuerzen' ? a.b : a.p.b, t = a.teilung!, r = teilErgebnis(L, t), T = teilText(L, t), k = (t.z.k ?? 1) / (t.n.k ?? 1), e = t.z.e - t.n.e
            expect(gleich(T, r), wo).toBe(true)
            if (a.art === 'potenz') expect(gleich(a.text.replace(/^Schreibe (.+) so kurz.*/, '$1'), r), wo).toBe(true)
            expect(teilTipp(r, L, t), wo).toBeNull()
            for (const x of [a.text, ...a.hinweise]) expect(x.split(/[ .?]/), wo).not.toContain(r)
            const falsch = e === 0 ? ['0', L, pot(L, 2), '2'] : [teil(L, { k, e: t.z.e + t.n.e }), ...(t.z.e % t.n.e === 0 ? [teil(L, { k, e: t.z.e / t.n.e })] : []), `${e}${L}`, teil(L, { k: k + 1, e }), teil(L, { k, e: e + 1 }), '7', ...(k > 1 ? [teil(L, { k: (t.z.k ?? 1) - (t.n.k ?? 1), e }), pot(L, e)] : [])]
            for (const x of falsch) { const y = teilTipp(x, L, t); expect(y, `${wo} ${x}`).not.toBeNull(); expect(y!.text).not.toMatch(VERBOTEN); expect(y!.text.split(/[ .,?]/), `${wo} ${x}`).not.toContain(r) }
            if (a.art === 'kuerzen') { expect(t.z.e).toBeLessThanOrEqual(7); const m = Math.min(t.z.e, t.n.e); expect(kuerzTipp(m, m, L, t)).toBeNull(); expect(kuerzTipp(m, m - 1, L, t)).toContain('gleich viele'); expect(kuerzTipp(m - 1, m - 1, L, t)).toContain('Paare') }
          }
          if (a.art === 'probe') {
            for (const z of a.zeilen) a.spalten.forEach((x, k) => { expect(Number(wert(z.text, x)), `${wo} ${z.text}`).toBe(z.werte[k]); expect(z.fallen[k][z.werte[k]]).toBeUndefined(); expect(z.werte[k]).toBeLessThan(1000) })
            expect(a.zeilen).toHaveLength(4)
            if (a.spalten.length === 2) expect(a.zeilen[2].werte).toEqual(a.zeilen[3].werte); else expect(a.zeilen[2].werte).not.toEqual(a.zeilen[3].werte)
          }
          if (a.art === 'wahl') {
            expect(paarweise(a.antworten.map((x) => x.text)), wo).toBe(true); expect(a.antworten).toHaveLength(4)
            const m = a.text.match(/zu (.+)\?$/) ?? a.text.match(/wie (.+)\?$/)
            if (m) a.antworten.forEach((x, i) => expect(gleich(x.text, m[1]), `${wo} ${x.text}`).toBe(i === a.richtig))
            else { const s = a.antworten[a.richtig].text.match(/^(.+) ist beide Male gleich viel wie (.+)\.$/)!; expect(gleich(s[1], s[2]), wo).toBe(true); const u = a.antworten.map((x) => x.text.match(/^(.+) ist gleich viel wie (.+)\.$/)).find(Boolean)!; expect(gleich(u[1], u[2]), wo).toBe(false) }
          }
          if (a.art === 'weg') {
            let e = 0
            a.teile.forEach((t, i) => { if (!i) e = t.e; else if (t.z) e += t.z === '⋅' ? t.e : -t.e; else expect(t.e, wo).toBe(e); expect(t.e, wo).toBeGreaterThan(1) })
            const gut = a.teile.map((t) => String(t.e)), offen = a.teile.flatMap((t, i) => (t.offen ? [i] : []))
            expect(offen.length).toBeGreaterThan(1); expect(wegTeilTipp(gut, a.b, a.teile)).toBeNull()
            for (const i of offen) for (const d of [-1, 1]) { const x = wegTeilTipp(gut.map((g, k) => (k === i ? String(Number(g) + d) : g)), a.b, a.teile)!; expect(x, wo).toBeTruthy(); expect(x).not.toMatch(VERBOTEN); if (i > 0 && !a.teile[i].z && !a.teile[i - 1].offen) expect(x).toContain(d < 0 ? 'mehr' : 'weniger') }
            expect(gleich(a.danach.split(' = ')[0], a.danach.split(' = ')[1]), wo).toBe(true)
          }
          if (a.art === 'luecken') {
            const gut = Object.fromEntries(a.zeilen.map((z, i) => [z.karte, i]))
            expect(a.karten).toHaveLength(4); expect(paarweise(a.karten.map((k) => teil(a.b, k))), wo).toBe(true); expect(Object.keys(gut)).toHaveLength(3)
            expect(lueckenTipp(gut, a.b, a.zeilen, a.karten)).toBeNull()
            /* Nur eine Karte passt in jede Lücke */
            a.zeilen.forEach((z, i) => a.karten.forEach((k, j) => {
              expect(gleich(zeilenText(a.b, z, k), teil(a.b, z.erg)), `${wo} ${zeilenText(a.b, z, k)}`).toBe(j === z.karte)
              if (j !== z.karte && !a.zeilen.slice(0, i).some((y) => y.karte === j)) { const x = lueckenTipp({ ...Object.fromEntries(a.zeilen.slice(0, i).map((y, m) => [y.karte, m])), [j]: i }, a.b, a.zeilen, a.karten); expect(x, wo).toBeTruthy(); expect(x).not.toMatch(VERBOTEN); if (x!.includes('nicht ')) gleichungen(x!.replace(/ ist (.+), nicht.*/, ' = $1'), wo) }
            }))
          }
          if (a.art === 'zahl') { const m = a.text.match(/Setze [nax] = (\d+) ein\. Wie viel ist (.+)\?/)!; expect(Number(wert(m[2], Number(m[1]))), wo).toBe(a.richtig); expect(a.richtig).toBeLessThan(1000) }
        }
      }
      expect(gerechnet).toBeGreaterThan(1000)
    })
    it(`${niveau}: Lernkontrolle neu gerechnet, drei Hinweise ohne Lösung`, () => {
      for (const kind of KINDER) {
        const l = kontrollePotenzen(niveau, kind).filter((k) => k.lernziel === ZIEL_TEILEN)
        expect(l.map((k) => k.id)).toEqual(['k7', 'k8']); expect(kontrollePotenzen(niveau, kind)).toHaveLength(8)
        for (const t of l.flatMap((k) => k.teile)) {
          expect(t.hinweise).toHaveLength(3); expect(t.fehler!.length, t.frage).toBeGreaterThanOrEqual(2)
          expect(paarweise(t.fehler!.map((f) => f.antwort)), t.frage).toBe(true)
          for (const x of [t.frage, ...t.hinweise!, ...t.fehler!.map((f) => f.text)]) { expect(x, t.frage).not.toMatch(VERBOTEN); expect(x.length).toBeGreaterThan(5) }
          for (const x of [...t.hinweise!, ...t.fehler!.map((f) => f.text)]) expect(x.split(/[ .]/), `${t.frage} ${x}`).not.toContain(t.richtig)
          for (const x of t.hinweise!) expect(x).not.toContain('=')
          const wie = t.frage.match(/Wie viel ist (.+) für [nax] = (\d+)\?/)
          if (t.art === 'term') {
            expect(gleich(t.frage.match(/^Schreibe [^:]+: ([^.]+)\./)![1], t.richtig!), t.frage).toBe(true)
            for (const f of t.fehler!) expect(termStimmt(f.antwort, t.richtig!), `${t.frage} ${f.antwort}`).toBe(false)
          } else if (wie) expect(String(wert(wie[1], Number(wie[2]))), t.frage).toBe(t.richtig)
          else { const [li, re] = t.frage.replace(/^.*?\? /, '').split(' = '), ein = (x: string) => li.replace(/ hoch \?/, [...x].map((z) => HOCH[Number(z)]).join('')); expect(gleich(ein(t.richtig!), re), t.frage).toBe(true); for (const f of t.fehler!) expect(gleich(ein(f.antwort), re), t.frage).toBe(false) }
        }
      }
    })
    it(`${niveau}: 30 Kinder, keine zwei mit derselben Aufgabe`, () => {
      for (const klasse of ['3a', '3b', '3c']) {
        const kinder = Array.from({ length: 30 }, (_, p) => potenzenNiveau(niveau, klassenKind(klasse), seedsFuerPlatzPotenzen(niveau, klasse, p))[3].stationen)
        for (let i = 0; i < 4; i++) expect(new Set(kinder.map((s) => JSON.stringify(s[i]))).size, kinder[0][i].titel).toBe(30)
      }
    })
  }
  it('Rückmeldungen', () => {
    const t = { z: { e: 6 }, n: { e: 2 } }, u = { z: { k: 12, e: 5 }, n: { k: 3, e: 2 } }, x = (e: string) => teilTipp(e, 'a', t)
    expect(x('a^4')).toBeNull(); expect(x('a^3')!.text).toBe('Nimm Paare weg. Wie viele a verschwinden im Zähler?'); expect(x('a^8')!.text).toContain('mehr als vorher'); expect(x('4a')!.text).toContain('Summe'); expect(x('x^4')!.text).toContain('heisst hier a')
    expect(teilTipp('4a^3', 'a', u)).toBeNull(); expect(teilTipp('9a^3', 'a', u)!.text).toContain('teilst du'); expect(teilTipp('a^3', 'a', u)!.text).toContain('Teile noch')
    const eins = { z: { e: 4 }, n: { e: 4 } }; expect(teilTipp('1', 'a', eins)).toBeNull(); expect(teilTipp('0', 'a', eins)!.text).toContain('nicht 0')
    const l = wegTeile(2, [['⋅', 5], [':', 3]], [2, 4]); expect(l.map((y) => wegTeilText('a', y))).toEqual(['a²', '⋅ a⁵', 'a⁷', ': a³', 'a⁴'])
    expect(wegTeilTipp(['', '', '10', '', '4'], 'a', l)).toBe('Nach dem Schritt «⋅ a⁵» sind es weniger a. Beim Rechnen mit ⋅ zählst du die Hochzahlen zusammen.')
  })
})
