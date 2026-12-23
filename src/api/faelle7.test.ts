import { describe, expect, it } from 'vitest'
import { faelleAufgaben } from './faelle'
import { nurWort, pruefeSpielS, spielBereitS, spielLoesungS, spielStartS, spielTextS, type SpracheSpiel } from './spracheSpiel'

type Art<T extends SpracheSpiel['art']> = Extract<SpracheSpiel, { art: T }>
const V = ['faelle7-gleich', 'faelle7-wer', 'faelle7-endungen', 'faelle7-fehler'], FRUEHER = ['faelle2-antippen', 'faelle2-form', 'faelle3-antippen', 'faelle3-form', 'faelle3-luecken', 'faelle4-antippen', 'faelle5-anmalen', 'faelle5-bauen', 'faelle6-form', 'faelle6-wo', 'faelle6-bild', 'faelle6-sortieren']
const von = <T extends SpracheSpiel['art']>(v: string, s: number) => faelleAufgaben(v).filter((a) => a.schwierigkeit === s).map((a) => ({ a, s: a.spiel as Art<T> }))
function satz(a: ReturnType<typeof faelleAufgaben>[number]): string {
  const s = a.spiel as SpracheSpiel | undefined
  if (/«.*\.»/.test(a.frage) && !a.frage.includes('□')) return a.frage.split('»')[0].slice(1)
  if (!s) return a.frage.includes('□') ? a.frage.split('»')[0].slice(1).replace('□', a.antworten[0].text) : a.antworten[0].text
  return s.art === 'sSatz' ? s.woerter.join(' ') : s.art === 'sKoerbe' ? '' : spielTextS(s, spielLoesungS(s)).replace(/ \((Dativ|Akkusativ)\)$/, '')
}
const einzeln = (t: string) => t.split(/(?<=\.) /)
/** Eigene Listen, unabhängig von faelle7.ts */
const DAT = ['aus', 'bei', 'mit', 'nach', 'seit', 'von', 'zu'], AKK = ['durch', 'für', 'gegen', 'ohne', 'um']
/** Welche Fälle kann ein Satzteil haben? Das Begleitwort allein genügt: 0 Nominativ bis 3 Genitiv */
const BEGLEIT: Record<string, number[]> = { der: [0, 2, 3], den: [1, 2], dem: [2], des: [3], die: [0, 1], das: [0, 1] }
function kann(teil: string): number[] {
  const a = teil.toLowerCase().split(' ')[0]
  if (BEGLEIT[a]) return BEGLEIT[a]
  const e = /^(?:ein|mein|dein|sein|ihr|unser)(e|er|en|em|es|)$/.exec(a)?.[1]
  return e === undefined ? [] : e === '' ? [0, 1] : e === 'e' ? [0, 1] : e === 'er' ? [2, 3] : e === 'en' ? [1, 2] : e === 'em' ? [2] : [3]
}

describe('Knifflige Fälle, Level 7', () => {
  it('kein Satz kommt zweimal vor, auch nicht in früheren Levels', () => {
    const l = V.flatMap((v) => faelleAufgaben(v).flatMap((a) => einzeln(satz(a)))), alt = FRUEHER.flatMap((v) => faelleAufgaben(v).flatMap((a) => einzeln(satz(a))))
    expect(l).toHaveLength(72 * 5)
    expect(l.filter((x, i) => l.indexOf(x) !== i || alt.includes(x))).toEqual([])
    for (const t of l) {
      expect(t).toMatch(/^[A-ZÄÖÜ].*\.$/)
      expect(t).not.toMatch(/[<>{}[\]()*□|~@]|undefined| {2}/)
      expect(t).not.toMatch(/\b(wegen|trotz|Nachbarn?|Bauern?)\b|\b(zu|bei|von|in|an) dem (?![a-zäöü])/i)
    }
  })
  it('Gleiche Form: beide Satzteile sind gleich, die Fälle verschieden und möglich', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sSatz'>(V[0], s)) {
      const b = x.umbruch![0], [p, q] = [x.nur!.filter((i) => i < b), x.nur!.filter((i) => i >= b)], text = (l: number[]) => l.map((i) => nurWort(x.woerter[i])).join(' '), f = (l: number[]) => Number(x.richtig[l[0]]) - 6
      expect(text(p).toLowerCase(), a.id).toBe(text(q).toLowerCase())
      expect(f(p), a.id).not.toBe(f(q))
      for (const l of [p, q]) { expect(new Set(l.map((i) => x.richtig[i])).size).toBe(1); expect(kann(text(l)), a.id).toContain(f(l)) }
      expect([f(p), f(q)].sort().join(), a.id).toMatch([/^0,1$/, /^2,3$/, /^(0,3|1,2)$/][s - 1])
      expect(x.richtig.filter(Boolean)).toHaveLength(x.nur!.length)
    }
  })
  it('Wer tut was? Der erste Satzteil steht nie im Nominativ, die Lösung immer', () => {
    for (const { a } of von(V[1], 1)) {
      const [, erst, wer] = /^«(\S+ \S+) \S+ (.+)\.»/.exec(a.frage)!
      expect(kann(erst), a.id).not.toContain(0)
      expect(a.antworten[0].text.toLowerCase(), a.id).toMatch(new RegExp(`^${wer} .* ${erst}\\.$`, 'i'))
      expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
    }
    for (const { a, s: x } of von<'sSatz'>(V[1], 2)) {
      expect(kann(x.woerter.slice(0, 2).join(' ')), a.id).not.toContain(0)
      const da = x.richtig.flatMap((r, i) => (r ? [i] : []))
      expect(da, a.id).toEqual([3, 4])
      expect(kann(x.woerter[3]), a.id).toContain(0)
    }
    for (const { a, s: x } of von<'sFall'>(V[1], 3)) {
      const t = satz(a)
      expect(kann(x.richtig[0]), a.id).toContain(0)
      expect(t.startsWith(`${x.richtig[1][0].toUpperCase()}${x.richtig[1].slice(1)},`), a.id).toBe(true)
      expect(t.toLowerCase().endsWith(`${x.richtig[0].toLowerCase()}.`), a.id).toBe(true)
      /* «der Frau» kann Dativ sein, aber nie Nominativ */
      expect(x.richtig[1], a.id).toMatch(/^(den|dem|der (Frau|Königin|Hexe)\b)/)
    }
  })
  it('Endungen passen zum Fall und zusammen', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sFall'>(V[2], s)) {
      expect(x.richtig, a.id).toHaveLength(s)
      const woerter = satz(a).split(' '), i = x.satz.split(' ').findIndex((w) => w.includes('□')), erst = woerter[i], f = kann(erst), vor = woerter[i - 1]?.toLowerCase() ?? ''
      expect(f.length, `${a.id} ${erst}`).toBeGreaterThan(0)
      if (DAT.includes(vor)) expect(f, a.id).toContain(2)
      if (AKK.includes(vor)) expect(f, a.id).toContain(1)
      /* Nach den, dem, des, einen, einem, einer steht das Adjektiv immer mit -en, nach die, eine und das mit -e */
      if (s > 1) expect(x.richtig[1], a.id).toBe(/^(die|das)$|(ein|sein)e$/.test(erst) ? 'e' : 'en')
      if (s === 3) { expect(x.richtig[2], a.id).toMatch(/^des$/.test(erst) ? /^e?s$/ : /^n$/); expect(erst).toMatch(/^de[ns]$/) }
      expect(pruefeSpielS(x, x.richtig.map((r) => `-${r}`)).richtig, a.id).toBe(true)
      if (x.auch!.some(Boolean)) expect(pruefeSpielS(x, x.richtig.map((r, k) => x.auch![k] || r)).richtig, a.id).toBe(true)
    }
  })
  it('Fehler verbessern: genau die falschen Felder ändern sich, und die Form passt', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sFall'>(V[3], s)) {
      expect(x.vorgabe!.filter((v, i) => v !== x.richtig[i]), a.id).toHaveLength(s === 3 ? 2 : 1)
      expect(x.richtig, a.id).toHaveLength(s === 3 ? 3 : 1)
      const teile = x.satz.split('□')
      x.richtig.forEach((r, i) => {
        const vor = teile[i].trim().split(' ').at(-1)!.toLowerCase()
        if (r === 'frischem Brot') return
        if (DAT.includes(vor)) expect(kann(r), `${a.id} ${r}`).toContain(2)
        if (AKK.includes(vor)) expect(kann(r), `${a.id} ${r}`).toContain(1)
      })
      if (s === 2) expect(x.richtig[0], a.id).toMatch(/^(den|dem|des|einen|einem) \S+n$/)
      expect(spielStartS(x)).toEqual(x.vorgabe)
      expect(spielBereitS(x, spielStartS(x)), a.id).toBe(false)
      expect(pruefeSpielS(x, spielStartS(x)).richtig, a.id).toBe(false)
      for (const t of [...a.hinweise, pruefeSpielS(x, spielStartS(x)).rueck]) x.richtig.forEach((r, i) => { if (r !== x.vorgabe![i]) expect(t.toLowerCase(), a.id).not.toContain(r.toLowerCase()) })
    }
  })
  it('Rückmeldungen gehen auf den Fehler ein', () => {
    const e = von<'sFall'>(V[2], 2)[0].s
    expect(pruefeSpielS(e, ['em', 'en'])).toMatchObject({ rueck: 'Prüfe die erste Endung. Frage: «Wen oder was trägt er?» Welcher Fall ist das?', marken: ['fast', 'richtig'] })
    expect(pruefeSpielS(e, ['en', 'er']).rueck).toBe('Die erste Endung stimmt. Prüfe die zweite: Welche Endung hat das Adjektiv?')
    expect(pruefeSpielS(e, ['einen', 'en']).rueck).toBe('Schreibe nur die Endung, nicht das ganze Wort.')
    const f = von<'sFall'>(V[3], 3)[0].s
    expect(pruefeSpielS(f, ['Meine Tante', 'ihrer Freundin', 'dem lustiger Film']).rueck).toBe('Prüfe «dem lustiger Film». Das Begleitwort stimmt. Welche Endung hat das Adjektiv?')
    expect(pruefeSpielS(f, ['Meiner Tante', 'ihrer Freundin', 'dem lustigen Film']).rueck).toBe('Dieses Feld war schon richtig. Lies den Satz nochmals.')
    /* Verändert das Kind das Feld falsch, spricht der Tipp vom neuen Inhalt */
    const m = von<'sFall'>(V[3], 1)[0].s, h = von<'sFall'>(V[3], 2)[0].s
    expect(pruefeSpielS(m, ['das Ding']).rueck).toBe('Ändere nur die Endungen von «den Mann».')
    expect(pruefeSpielS(h, ['dem Löwen']).rueck).toBe('Das Begleitwort war schon richtig. Prüfe die anderen Wörter.')
    expect(pruefeSpielS(f, ['Meine Tante', 'ihren Freundin', 'dem lustigen Film']).rueck).toContain('Prüfe «ihren Freundin».')
    const w = von<'sFall'>(V[1], 3)[0].s
    expect(pruefeSpielS(w, ['meine schwester', 'den Mann']).rueck).toBe('Die Form stimmt. Schreibt man Nomen gross oder klein?')
    expect(pruefeSpielS(w, ['Der Mann', 'meine Schwester']).rueck).toBe('Prüfe die erste Lücke. Welcher Satzteil steht im Nominativ?')
    const g = von<'sSatz'>(V[0], 1)[0].s
    expect(pruefeSpielS(g, g.woerter.map((_, i) => (g.nur!.includes(i) ? '6' : ''))).rueck).toBe('Prüfe den zweiten Satz. Setze «Hund» ein: der Hund, den Hund, dem Hund oder des Hundes?')
  })
})
