import { describe, expect, it } from 'vitest'
import { faelleAufgaben } from './faelle'
import { nurWort, pruefeSpielS, spielLoesungS, spielStartS, spielTextS, type SpracheSpiel } from './spracheSpiel'

type Art<T extends SpracheSpiel['art']> = Extract<SpracheSpiel, { art: T }>
const V = ['faelle5-anmalen', 'faelle5-fehler', 'faelle5-verben', 'faelle5-bauen']
const von = <T extends SpracheSpiel['art']>(v: string, s: number) => faelleAufgaben(v).filter((a) => a.schwierigkeit === s).map((a) => ({ a, s: a.spiel as Art<T> }))
/** Die ausgefüllten Sätze einer Aufgabe */
function saetze(a: ReturnType<typeof faelleAufgaben>[number]): string[] {
  const s = a.spiel as SpracheSpiel | undefined
  if (!s) return [a.frage.split('»')[0].slice(1).replace('□', a.antworten[0].text)]
  if (s.art === 'sSatz') return [s.woerter.join(' ')]
  if (s.art === 'sKoerbe') return s.satz ? s.satz.map((w) => w.t).join(' ').split(/(?<=\.) /) : []
  return [spielTextS(s, spielLoesungS(s))]
}
/** Unabhängig von den Vorlagen: Welche Fälle sind nach dem Begleitwort möglich? 0 bis 3 */
function moeglich(teil: string): number[] {
  const a = teil.split(' ')[0].toLowerCase(), n = teil.split(' ').at(-1)!
  if (/^(des|(ein|mein|dein|sein)es)$/.test(a)) return /s$/.test(n) ? [3] : []
  if (/^(dem|\w+em)$/.test(a)) return [2]
  if (/^(den|\w+en)$/.test(a)) return [1, 2]
  if (a === 'der') return [0, 2, 3]
  if (/^(ein|mein|dein|sein|ihr|unser|dies)er$/.test(a)) return a === 'unser' ? [0] : [2, 3]
  return [0, 1]
}
const FRUEHER = ['faelle2-antippen', 'faelle2-frage', 'faelle2-ersatz', 'faelle2-form', 'faelle3-antippen', 'faelle3-fall', 'faelle3-form', 'faelle3-luecken', 'faelle4-antippen', 'faelle4-fall']

describe('Fälle im ganzen Satz, Level 5', () => {
  it('kein Satz kommt zweimal vor, auch nicht in Level 2 bis 4', () => {
    const l = [V[0], V[1], V[3]].flatMap((v) => faelleAufgaben(v).flatMap(saetze)), alt = FRUEHER.flatMap((v) => faelleAufgaben(v).flatMap(saetze))
    expect(l).toHaveLength(216)
    expect(l.filter((x, i) => l.indexOf(x) !== i || alt.includes(x))).toEqual([])
    for (const t of l) {
      expect(t).toMatch(/^[A-ZÄÖÜ].*\.$/)
      expect(t).not.toMatch(/[<>{}[\]()*□|]|undefined| {2}/)
      expect(t).not.toMatch(/\b(im|am|mit|auf(?!\.)|in|von|zu dem|für)\b/i)
      expect(t).not.toMatch(/\b(des|dem|den|meines|einem|einen|seinem) (Jungen?|Löwen?|Herrn?|Nachbarn?|Bären?|Menschen?|Helden?|Affen?|Hasen?|Kunden?|Drachen?|Prinz(en)?|Polizist(en)?|Bauern?|Piloten?|Patient(en)?|Boten?|Namens?)\b/)
    }
  })
  it('Satz anmalen: Fälle und Anzahl Satzteile stimmen mit dem Begleitwort überein', () => {
    for (const v of [V[0], V[1]]) for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sSatz'>(v, s)) {
      const da = [0, 1, 2, 3].filter((f) => x.richtig.includes(String(6 + f)))
      expect(da, a.id).toHaveLength(s + 1)
      expect(da[0], a.id).toBe(0)
      if (s > 1) expect(da.slice(1, 3), a.id).toEqual([1, 2])
      for (const f of da) {
        const i = x.richtig.indexOf(String(6 + f)), j = x.richtig.lastIndexOf(String(6 + f)), t = x.woerter.slice(i, j + 1).map(nurWort).join(' ')
        expect(x.teile![i], a.id).toBe(t)
        if (!/^(frisch|jede)/.test(t)) expect(moeglich(t), `${a.id} ${t}`).toContain(f)
      }
      /* Der Genitiv steht direkt nach einem Nomen in einem anderen Fall */
      if (s === 3) expect(x.richtig[x.richtig.indexOf('9') - 1], a.id).toMatch(/[678]/)
      /* Nominativ und Akkusativ sind an der Form oder an der Stellung vor dem Verb zu erkennen, nie nur am Sinn */
      const form = (f: number) => x.teile![x.richtig.indexOf(String(6 + f))], klar = (f: number, t: string) => /^(der|den|\w+en) /i.test(t) && moeglich(t).includes(f)
      if (da.includes(1) && x.richtig[0] === '7') expect(klar(1, form(1)) || /^(der|ein|mein|sein|unser) /i.test(form(0)) || klar(0, form(0)), `${a.id} ${x.woerter.join(' ')}`).toBe(true)
    }
  })
  it('Satz anmalen: Rückmeldungen', () => {
    const x = von<'sSatz'>(V[0], 2)[0].s, male = (m: Record<string, string>) => pruefeSpielS(x, x.woerter.map((w) => m[nurWort(w)] ?? ''))
    expect(male({ Meine: '6', Schwester: '6', ihrem: '7', Freund: '7' }).rueck).toBe('Prüfe «ihrem Freund»: Passt die Frage «Wen oder was?» dazu?')
    expect(male({ Schwester: '6' }).rueck).toBe('Zu «Schwester» gehört noch ein Wort.')
    expect(male({ Meine: '6', Schwester: '6', ihrem: '8', Freund: '8', das: '7', Velo: '7' }).richtig).toBe(true)
  })
  it('Fehlerjagd: Mia malt genau einen oder zwei ganze Satzteile falsch an', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sSatz'>(V[1], s)) {
      const falsch = [...new Set(x.teile!.filter((_, i) => x.mia![i] !== x.richtig[i]))]
      expect(falsch, a.id).toHaveLength(s === 3 ? 2 : 1)
      x.woerter.forEach((_, i) => { expect(x.mia![i] === '', a.id).toBe(x.richtig[i] === ''); x.woerter.forEach((_, k) => { if (x.teile![i] === x.teile![k]) expect(x.mia![i], a.id).toBe(x.mia![k]) }) })
      expect(pruefeSpielS(x, spielStartS(x)).richtig).toBe(false)
      expect(pruefeSpielS(x, x.richtig).richtig).toBe(true)
      expect(falsch.map((t) => a.antworten[0].feedback!.toLowerCase().includes(`«${t.toLowerCase()}»`)), a.id).not.toContain(false)
    }
    const x = von<'sSatz'>(V[1], 2)[0].s, neu = (m: Record<string, string>, y = x) => pruefeSpielS(y, y.woerter.map((w, i) => m[nurWort(w)] ?? y.mia![i])).rueck
    expect(neu({ der: '7' })).toBe('«der Pöstler» hat Mia richtig angemalt. Prüfe einen anderen Satzteil.')
    expect(neu({ Den: '6', Brief: '6' })).toBe('Diesen Fehler hast du gefunden. Aber passt die Frage «Wer oder was?» zu «Den Brief»?')
    expect(neu({ Den: '7' })).toBe('Male den ganzen Satzteil «Den Brief» an.')
    expect(neu({ Der: '8', Tochter: '8' }, von<'sSatz'>(V[1], 3)[0].s)).toBe('Bis hier stimmt es. Mia hat noch einen Satzteil falsch angemalt.')
  })
  it('Verben sortieren: jede Mischung ist anders, jeder Korb kommt vor', () => {
    const AKK = 'sehen suchen hören fragen kennen treffen lieben umarmen begrüssen wecken loben stören verlieren vergessen verfolgen bemerken besiegen trinken essen streicheln'.split(' ')
    const DAT = 'helfen danken folgen antworten gratulieren winken vertrauen gehorchen begegnen zuhören zuschauen misstrauen gehören gefallen passen fehlen'.split(' ')
    const BEIDE = 'geben zeigen schenken bringen erzählen erklären leihen schicken empfehlen erlauben versprechen überreichen'.split(' ')
    for (const s of [1, 2, 3]) {
      const l = von<'sKoerbe'>(V[2], s)
      expect(new Set(l.map(({ s: x }) => [...x.karten].sort().join())).size).toBe(24)
      for (const { a, s: x } of l) {
        expect(x.karten, a.id).toHaveLength(s + 3)
        expect(new Set(x.richtig).size, a.id).toBe(s === 3 ? 3 : 2)
        if (s > 1) x.karten.forEach((k, i) => expect([AKK, DAT, BEIDE][x.richtig[i]], `${a.id} ${k}`).toContain(k))
      }
    }
    const x = von<'sKoerbe'>(V[2], 2)[0].s, k = x.richtig.indexOf(1)
    expect(pruefeSpielS(x, x.richtig.map((r, i) => String(i === k ? 0 : r))).rueck).toMatch(/^Eine Karte liegt noch falsch\. Prüfe «\w+»\. Sage laut: «.* den \w+.*» «.* dem \w+.*» Was klingt richtig\?$/)
  })
  it('Satz bauen: Form passt zum Fall, das Muster hat dasselbe Verb', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sFall'>(V[3], s)) {
      const w = a.antworten[0].feedback!, formen = s === 1 ? [a.antworten[0].text] : x.richtig, faelle = [...w.matchAll(/Dativ|Akkusativ/g)].map((m) => (m[0] === 'Dativ' ? 2 : 1))
      formen.forEach((f, i) => { expect(moeglich(f), `${a.id} ${f}`).toContain(faelle[i]); for (const h of a.hinweise) expect(h.toLowerCase(), a.id).not.toContain(f.toLowerCase()) })
      if (s === 2) expect(pruefeSpielS(x, [x.grund[0] === x.richtig[0] ? x.richtig[0].replace(/^\w+/, (t) => (t.startsWith('d') && t.length === 3 ? 'dem' : t.replace(/e$/, 'er'))) : x.grund[0]]).rueck, a.id).toMatch(/^(Frage mit dem Verb: «Wen oder was .*\?» oder «Wem .*\?» Was passt\?|Prüfe das Begleitwort und die Endung des Nomens\.)$/)
      if (s === 3) expect([...faelle].sort(), a.id).toEqual([1, 2])
    }
  })
})
