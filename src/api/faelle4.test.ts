import { describe, expect, it } from 'vitest'
import { faelleAufgaben } from './faelle'
import { wortVon } from './faelle4'
import { nurWort, pruefeSpielS, spielLoesungS, spielTextS, type SpracheSpiel } from './spracheSpiel'

type Art<T extends SpracheSpiel['art']> = Extract<SpracheSpiel, { art: T }>
const V = ['faelle4-antippen', 'faelle4-von', 'faelle4-tabelle', 'faelle4-fall']
const von = <T extends SpracheSpiel['art']>(v: string, s: number) => faelleAufgaben(v).filter((a) => a.schwierigkeit === s).map((a) => ({ a, s: a.spiel as Art<T> }))
/** Die ausgefüllten Sätze einer Aufgabe */
function saetze(a: ReturnType<typeof faelleAufgaben>[number]): string[] {
  const s = a.spiel
  if (!s) return [a.frage.split('»')[0].slice(1).replace('□', a.antworten[0].text)]
  if (s.art === 'sSatz') return [s.woerter.join(' ')]
  if (s.art === 'sKoerbe') return s.satz!.map((w) => w.t).join(' ').split(/(?<=\.) /)
  return [spielTextS(s as SpracheSpiel, spielLoesungS(s as SpracheSpiel))]
}
/** Unabhängig von faelle4.ts: Welche Fälle sind nach dem Begleitwort möglich? 0 bis 3 */
function moeglich(teil: string): number[] {
  const a = teil.split(' ')[0].toLowerCase(), n = teil.split(' ').at(-1)!
  if (/^(des|(ein|mein|dein|dies)es)$/.test(a) && /s$/.test(n)) return a === 'dieses' ? [0, 1, 3] : [3]
  if (/^(dem|\w+em)$/.test(a)) return [2]
  if (/^(den|\w+en)$/.test(a)) return [1, 2]
  if (a === 'der') return [0, 2, 3]
  if (/^(ein|mein|dein|sein|ihr|unser|dies)er$/.test(a)) return a === 'dieser' ? [0, 2, 3] : [2, 3]
  return [0, 1]
}

describe('Genitiv und alle vier Fälle, Level 4', () => {
  it('kein Satz kommt zweimal vor, auch nicht in Level 2 und 3', () => {
    const l = [V[0], V[3]].flatMap((v) => faelleAufgaben(v).flatMap(saetze)), alt = ['faelle2-antippen', 'faelle2-frage', 'faelle2-ersatz', 'faelle2-form', 'faelle3-antippen', 'faelle3-fall', 'faelle3-form', 'faelle3-luecken'].flatMap((v) => faelleAufgaben(v).flatMap(saetze))
    expect(l).toHaveLength(144)
    expect(l.filter((x, i) => l.indexOf(x) !== i || alt.includes(x))).toEqual([])
    for (const t of l) {
      expect(t).toMatch(/^[A-ZÄÖÜ].*\.$/)
      expect(t).not.toMatch(/[<>{}[\]()*□]|undefined| {2}/)
      expect(t).not.toMatch(/\b(wegen|trotz|während|statt)\b/i)
      expect(t).not.toMatch(/\b(des|dem|den|meines|einem|einen) (Jungen?|Löwen?|Herrn?|Nachbarn?|Bären?|Menschen?|Helden?|Affen?|Hasen?|Kunden?|Drachen?|Prinz(en)?|Polizist(en)?)\b/)
    }
  })
  it('Genitiv antippen: Der Satzteil steht am Stück direkt nach seinem Nomen', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sSatz'>(V[0], s)) {
      const t = x.woerter.filter((_, i) => x.richtig[i] === '9').map(nurWort), i = x.richtig.indexOf('9'), n = x.richtig.lastIndexOf('9')
      expect(moeglich(t.join(' ')), `${a.id} ${t}`).toContain(3)
      expect(n - i, a.id).toBe(1)
      expect(nurWort(x.woerter[i - 1]), a.id).toMatch(/^[A-ZÄÖÜ]/)
      expect(a.antworten[0].feedback, a.id).toContain(`Wessen ${x.woerter[i - 1]}`)
      if (s > 1) expect(a.frage).not.toContain('Wessen')
    }
    const x = von<'sSatz'>(V[0], 3)[0].s, male = (...w: string[]) => pruefeSpielS(x, x.woerter.map((t) => (w.includes(nurWort(t)) ? '9' : '')))
    expect(male('der', 'Frau').rueck).toBe('«der Frau» antwortet auf «Wem?». Gefragt ist der Genitiv.')
    expect(male('Autos').rueck).toBe('Zu «Autos» gehört noch ein Wort.')
    expect(male('des', 'Autos').richtig).toBe(true)
  })
  it('vier Fälle bilden', () => {
    const f = (t: string) => wortVon(t).formen.join(', ')
    expect(f('der Hund:Hundes')).toBe('der Hund, den Hund, dem Hund, des Hundes')
    expect(f('mein kleiner Bruder:Bruders')).toBe('mein kleiner Bruder, meinen kleinen Bruder, meinem kleinen Bruder, meines kleinen Bruders')
    expect(f('dieses Pferd:Pferdes')).toBe('dieses Pferd, dieses Pferd, diesem Pferd, dieses Pferdes')
    expect(f('das kleine Kind:Kindes')).toBe('das kleine Kind, das kleine Kind, dem kleinen Kind, des kleinen Kindes')
    expect(f('eine alte Dame')).toBe('eine alte Dame, eine alte Dame, einer alten Dame, einer alten Dame')
    expect(f('diese Vögel+')).toBe('diese Vögel, diese Vögel, diesen Vögeln, dieser Vögel')
    expect(f('ein Schwein:Schweines')).toBe('ein Schwein, ein Schwein, einem Schwein, eines Schweines')
  })
  it('Ohne «von»: Endung stimmt, beide üblichen Formen zählen', () => {
    for (const { a } of von(V[1], 1)) expect(moeglich(a.antworten[0].text), a.id).toContain(3)
    for (const s of [2, 3]) for (const { a, s: x } of von<'sFall'>(V[1], s)) {
      expect(x.oben, a.id).toBe(x.satz.replace('□', x.unter!))
      expect(moeglich(x.richtig[0]), a.id).toContain(3)
      expect(pruefeSpielS(x, [x.grund[0]]).richtig, a.id).toBe(false)
      if (x.auch) { expect(pruefeSpielS(x, x.auch).richtig, a.id).toBe(true); expect(x.auch[0].replace(/s$/, 'es'), a.id).toBe(x.richtig[0]) }
      for (const h of a.hinweise) for (const r of [...x.richtig, ...(x.auch ?? [])]) expect(h, a.id).not.toContain(r)
    }
    const x = von<'sFall'>(V[1], 2)[0].s, r = (t: string) => pruefeSpielS(x, [t]).rueck
    expect(r('des Haus')).toBe('Das Begleitwort stimmt. Prüfe die Endung des Nomens.')
    expect(r('dem Haus')).toBe('Prüfe das Begleitwort und die Endung des Nomens.')
    expect(r('des hauses')).toContain('gross oder klein')
    expect(r('der Hauses')).toBe('Lies laut: «das Dach der Hauses» Klingt das richtig?')
  })
  it('Falltabelle: gleiche Karten sind austauschbar, Tipp nennt die Zeile', () => {
    for (const { a, s: x } of von<'sPlan'>(V[2], 1)) {
      expect(x.loesungen.length, a.id).toBe({ 4: 1, 3: 2, 2: 4 }[new Set(x.karten).size])
      for (const l of x.loesungen) {
        l.forEach((k, f) => expect(moeglich(x.karten[k]), a.id).toContain(f))
        expect(pruefeSpielS(x, x.karten.map((_, k) => String(l.indexOf(k)))).richtig, a.id).toBe(true)
      }
      const [n, ak, d, g] = x.loesungen[0], falsch = x.karten.map((_, k) => String([n, d, ak, g].indexOf(k)))
      expect(pruefeSpielS(x, falsch).rueck, a.id).toBe('Prüfe die Zeile Akkusativ. Setze ein: «Ich sehe …»')
    }
    for (const s of [2, 3]) for (const { a, s: x } of von<'sFall'>(V[2], s)) {
      expect(x.richtig, a.id).toHaveLength(s)
      expect(x.satz.split(', '), a.id).toHaveLength(4)
      x.tabelle!.forEach((f, i) => { expect(x.satz.split(', ')[f], a.id).toBe('□'); expect(moeglich(x.richtig[i]), `${a.id} ${x.richtig[i]}`).toContain(f) })
      expect(pruefeSpielS(x, x.richtig.map((r, i) => x.auch?.[i] || r)).richtig, a.id).toBe(true)
      for (const r of x.richtig) expect(a.hinweise[2], a.id).not.toContain(r)
    }
    const x = von<'sFall'>(V[2], 3)[12].s
    expect(pruefeSpielS(x, ['den alten Mann', 'den alten Mann', 'des alten Mannes'])).toMatchObject({ rueck: 'Prüfe die Zeile Dativ. Setze ein: «Ich helfe …»', marken: ['richtig', 'fast', 'richtig'] })
  })
  it('Welcher Fall? Alle vier Fälle gleich oft, das Begleitwort passt', () => {
    for (const s of [1, 2, 3]) {
      const l = von(V[3], s), namen = ['Nominativ', 'Akkusativ', 'Dativ', 'Genitiv']
      for (const n of namen) expect(l.filter(({ a }) => a.antworten[0].text === n), `${s} ${n}`).toHaveLength(6)
      for (const { a } of l) {
        const teil = /steht «(.*)»/.exec(a.frage)![1], f = namen.indexOf(a.antworten[0].text)
        expect(moeglich(teil), `${a.id} ${teil}`).toContain(f)
        /* leicht: Das Begleitwort zeigt den Fall klar */
        if (s === 1 && f) expect(moeglich(teil).filter((x) => x !== 2 || !/^\w*en /.test(teil)), a.id).toEqual([f])
      }
    }
  })
})
