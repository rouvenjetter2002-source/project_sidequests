import { describe, expect, it } from 'vitest'
import { nurWort, pruefeSpielS, spielLoesungS, spielStartS, spielTextS, type SpracheSpiel } from './spracheSpiel'
import { praesens, verbenAufgaben, VERBEN_VORLAGEN as ALLE } from './verben'
import { wortartenAufgaben, wortartenWeg } from './wortarten'

type Art<T extends SpracheSpiel['art']> = Extract<SpracheSpiel, { art: T }>
const VERBEN_VORLAGEN = ALLE.filter((v) => v.startsWith('verben1'))
const [PERSON, WER, TIPPEN, STIMMT] = VERBEN_VORLAGEN
const von = <T extends SpracheSpiel['art']>(v: string, s: number) => verbenAufgaben(v).filter((a) => a.schwierigkeit === s).map((a) => ({ a, s: a.spiel as Art<T> }))
/** Eigene Liste, unabhängig von verben.ts: Infinitiv, du, er. Die übrigen Formen sind regelmässig */
const STARK = `lesen liest liest|sehen siehst sieht|fahren fährst fährt|schlafen schläfst schläft|tragen trägst trägt|essen isst isst|geben gibst gibt|nehmen nimmst nimmt|sprechen sprichst spricht|treffen triffst trifft|werfen wirfst wirft|helfen hilfst hilft|laufen läufst läuft|fangen fängst fängt|waschen wäschst wäscht|vergessen vergisst vergisst|fallen fällst fällt|halten hältst hält|brechen brichst bricht|stehlen stiehlst stiehlt|stossen stösst stösst|lassen lässt lässt|raten rätst rät|braten brätst brät|treten trittst tritt|messen misst misst|fressen frisst frisst|wachsen wächst wächst|graben gräbst gräbt|schlagen schlägst schlägt|laden lädst lädt|blasen bläst bläst|empfehlen empfiehlst empfiehlt`
  .split('|').map((x) => x.split(' '))
const MIT_E: Record<string, [string, string]> = Object.fromEntries('arbeiten warten reden öffnen regnen baden atmen bluten rechnen landen finden zeichnen'.split(' ').map((v) => [v, [`${v.slice(0, -2)}est`, `${v.slice(0, -2)}et`]]))
/** Welche Person gehört zu diesem Satzteil? */
const PERSONEN: [RegExp, number][] = [[/ und ich$/, 3], [/^du und /i, 4], [/ und |^(die (kinder|hunde|vögel)|meine eltern|alle|viele)$/i, 5], [/^ich$/i, 0], [/^du$/i, 1], [/^wir$/i, 3], [/^ihr$/i, 4]]
const person = (wer: string) => PERSONEN.find(([r]) => r.test(wer))?.[1] ?? 2
function form(verb: string, p: number): string {
  const stark = STARK.find((x) => x[0] === verb), st = verb.replace(/e?n$/, '')
  if (p === 3 || p === 5) return verb
  if (p === 0) return /eln$/.test(verb) ? verb.replace(/eln$/, 'le') : `${st}e`
  if (p < 3 && stark) return stark[p]
  if (MIT_E[verb]) return MIT_E[verb][p === 1 ? 0 : 1]
  if (p === 1) return /[sz]$/.test(st) ? `${st}t` : `${st}st`
  return /[td]$/.test(st) ? `${st}et` : `${st}t`
}
/** Der ganze, richtige Satz jeder Aufgabe */
function saetze(v: string): string[] {
  return verbenAufgaben(v).flatMap((a) => {
    const s = a.spiel as SpracheSpiel | undefined
    if (!s) return [a.frage.split('»')[0].slice(1).replace('□', a.antworten[0].text)]
    if (s.art === 'sSatz') return s.woerter.join(' ').split(/(?<=[.?]) /)
    if (s.art === 'sKoerbe') return [a.frage.split('»')[0]]
    return [spielTextS(s, spielLoesungS(s))]
  })
}

describe('Verben und Zeitformen, Level 1', () => {
  it('24 Aufgaben pro Schwierigkeit, kein Satz doppelt', () => {
    for (const v of VERBEN_VORLAGEN) for (const s of [1, 2, 3]) expect(von(v, s), `${v} ${s}`).toHaveLength(24)
    const l = VERBEN_VORLAGEN.flatMap(saetze), alt = ['wortarten2-anmalen', 'wortarten2-verbteile', 'wortarten2-fehler'].flatMap(wortartenAufgaben).map((a) => (a.spiel?.art === 'sSatz' ? a.spiel.woerter.join(' ') : ''))
    expect(l.filter((x, i) => l.indexOf(x) !== i || alt.includes(x))).toEqual([])
    for (const t of l) expect(t).not.toMatch(/[<>{}[\]*□|~@+/]|undefined| {2}/)
  })
  it('Personalform und Infinitiv sind richtig markiert', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sSatz'>(PERSON, s)) {
      const da = x.richtig.flatMap((r, i) => (r ? [{ r, w: nurWort(x.woerter[i]), i }] : []))
      expect(da, a.id).toHaveLength(s === 1 ? 3 : 2)
      expect(new Set(da.map((d) => d.r)), a.id).toEqual(new Set(['10', '11']))
      /* Der Infinitiv steht am Satzende, die Personalform nie */
      for (const d of da) {
        expect(/[.?]$/.test(x.woerter[d.i]), `${a.id} ${d.w}`).toBe(d.r === '11')
        if (d.r === '11') expect(d.w, a.id).toMatch(/n$/)
        expect(d.w[0], a.id).toMatch(/[a-zäöü]/)
      }
      if (s < 3) expect(x.nur, a.id).toEqual(da.map((d) => d.i))
      else { expect(x.nur).toBeUndefined(); for (const d of da) expect(d.w, a.id).toMatch(/n$/) }
    }
  })
  it('Wer passt: genau die richtigen Personen passen', () => {
    for (const s of [1, 2]) for (const { a } of von(WER, s)) {
      const f = /^«□ (\S+)/.exec(a.frage)![1], verb = VERBEN(f)
      expect(a.antworten.map((x) => form(verb, person(x.text)) === f), a.id).toEqual([true, false, false, false])
      expect(a.antworten[0].feedback, a.id).toContain(`${a.antworten[0].text} ${f} `)
      a.antworten.slice(1).forEach((x) => expect(x.feedback, a.id).toContain(`«${x.text.toLowerCase()} ${form(verb, person(x.text))}»`))
    }
    for (const { a, s: x } of von<'sKoerbe'>(WER, 3)) {
      const f = /«(\S+)/.exec(a.frage)![1], verb = VERBEN(f)
      expect(x.karten, a.id).toHaveLength(6)
      expect(new Set(x.karten).size, a.id).toBe(6)
      expect(x.karten).not.toContain('sie')
      expect(x.karten.map((k) => (form(verb, person(k)) === f ? 0 : 1)), a.id).toEqual(x.richtig)
      expect(x.richtig.filter((r) => !r).length, a.id).toBeGreaterThan(1)
    }
  })
  it('Form eintippen und verbessern: die Lösung stimmt mit der eigenen Liste überein', () => {
    for (const { a, s: x } of [1, 2, 3].flatMap((s) => von<'sFall'>(TIPPEN, s)).concat(von<'sFall'>(STIMMT, 3))) {
      const wer = x.satz.split(' □')[0], verb = x.richtig[1] ? x.grund[0].slice(x.richtig[1].length) : x.grund[0]
      expect(x.richtig[0], a.id).toBe(form(verb, person(wer)))
      if (x.richtig[1]) expect(x.grund[0].startsWith(x.richtig[1]), a.id).toBe(true)
      expect(pruefeSpielS(x, x.richtig).richtig, a.id).toBe(true)
      /* Kein Tipp verrät die Lösung (bei «wir» und «sie» ist sie gleich wie der Infinitiv, der schon dasteht) */
      if (![3, 5].includes(person(wer))) for (const t of [...x.verb!.flatMap((k) => Object.values(k)), ...x.eigen!, ...a.hinweise]) expect(t.split(/[^a-zäöü]+/i), `${a.id} ${t}`).not.toContain(x.richtig[0])
      if (x.vorgabe) { expect(x.vorgabe[0], a.id).not.toBe(x.richtig[0]); expect(pruefeSpielS(x, spielStartS(x)).richtig, a.id).toBe(false) }
    }
  })
  it('Welche Form stimmt: vier verschiedene Antworten, nur eine passt', () => {
    for (const s of [1, 2]) for (const { a } of von(STIMMT, s)) {
      const wer = a.frage.slice(1).split(' □')[0], t = a.antworten.map((x) => x.text)
      const verb = VERBEN(t[0])
      expect(t[0], a.id).toBe(form(verb, person(wer)))
      expect(new Set(t).size, a.id).toBe(4)
      for (const x of a.antworten.slice(1)) {
        const zu = /passt zu «(\S+)»/.exec(x.feedback)?.[1]
        if (zu) expect(x.text, a.id).toBe(form(verb, person(zu)))
        else expect([0, 1, 2, 3, 4].map((p) => form(verb, p)), `${a.id} ${x.text}`).not.toContain(x.text)
      }
    }
  })
  it('Rückmeldungen gehen auf die Eingabe ein', () => {
    const r = (v: string, s: number, ein: string[]) => pruefeSpielS(von(v, s)[0].s, ein).rueck
    expect(r(TIPPEN, 2, ['lest'])).toBe('«lest» passt zu «ihr». Wer tut es hier?')
    expect(r(TIPPEN, 2, ['las'])).toBe('Das war gestern. Schreibe, was heute geschieht.')
    expect(r(TIPPEN, 2, ['lies'])).toBe('Der Vokal stimmt. Prüfe die Endung.')
    expect(r(TIPPEN, 2, ['xyz'])).toBe('Das ist noch nicht die richtige Form. Wer tut es hier?')
    expect(r(TIPPEN, 3, ['anhält', 'an'])).toBe('Das Verb hat zwei Teile. Der zweite gehört an den Schluss.')
    expect(r(TIPPEN, 3, ['hält', 'halten'])).toBe('Schreibe in die zweite Lücke den vorderen Teil des Verbs.')
    expect(pruefeSpielS(von(TIPPEN, 3)[0].s, [' Haelt', 'an']).richtig).toBe(true)
    expect(r(STIMMT, 3, ['esst'])).toBe('«esst» passt zu «ihr». Ersetze «mein Bruder» durch «er».')
    const p = von<'sSatz'>(PERSON, 3)[0].s, male = (i: number, f: string) => pruefeSpielS(p, p.woerter.map((_, k) => (k === i ? f : ''))).rueck
    expect(male(2, '10')).toBe('Ein Verb fehlt noch. Lies den Satz bis zum Schluss.')
    expect(male(2, '11')).toContain('Prüfe «gehen».')
    expect(male(1, '10')).toBe('«Kinder» ist hier kein Verb.')
  })
  it('Jede Erklärung hat mindestens zwei Schritte zum Mitmachen', () => {
    for (const v of VERBEN_VORLAGEN) for (const a of verbenAufgaben(v)) {
      const k = wortartenWeg(a)
      expect(k.length, a.id).toBeGreaterThan(2)
      for (const x of k.slice(0, -1)) {
        expect(x.wahl, `${a.id} ${x.titel}`).toContain(x.richtig)
        expect(new Set(x.wahl).size, `${a.id} ${x.titel}`).toBe(x.wahl!.length)
        expect(x.tipp, a.id).not.toBe('')
      }
    }
  })
})
/** Der Infinitiv zu einer Form, gesucht in allen Verben der Aufgaben */
function VERBEN(f: string): string {
  const alle = [...STARK.map((x) => x[0]), ...Object.keys(MIT_E), ...'lachen kochen singen wohnen tanzen üben klettern hören sammeln träumen schreiben bauen kommen malen suchen gehen spielen trinken basteln schwimmen fragen rennen lernen reisen sitzen'.split(' ')]
  const l = alle.filter((v) => [0, 1, 2, 3, 4].some((p) => form(v, p) === f))
  expect(l, f).toHaveLength(1)
  expect(praesens(l[0], 3)).toBe(l[0])
  return l[0]
}
