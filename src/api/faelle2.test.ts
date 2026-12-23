import { describe, expect, it } from 'vitest'
import { faelleAufgaben } from './faelle'
import { akkusativ } from './faelle2'
import { nurWort, pruefeSpielS, spielTextS, type SpracheSpiel } from './spracheSpiel'

type Art<T extends SpracheSpiel['art']> = Extract<SpracheSpiel, { art: T }>
const V = ['faelle2-antippen', 'faelle2-frage', 'faelle2-ersatz', 'faelle2-form']
const von = <T extends SpracheSpiel['art']>(v: string, s: number) => faelleAufgaben(v).filter((a) => a.schwierigkeit === s).map((a) => ({ a, s: a.spiel as Art<T> }))
/** Der Satz, um den es geht */
const satzVon = (a: ReturnType<typeof faelleAufgaben>[number]) => { const s = a.spiel; return s?.art === 'sSatz' ? s.woerter.join(' ') : s?.art === 'sFall' ? s.oben ?? s.satz + s.grund : a.frage.split('»')[0].slice(1) }
/** Unabhängig von faelle2.ts: Diese Begleitwörter zeigen den Fall eindeutig */
const NUR_AKK = /^(den|einen|meinen|deinen|seinen|ihren|unseren|diesen)$/i
const fallVon = (teil: string) => (NUR_AKK.test(teil.split(' ')[0]) ? 1 : /^der$/i.test(teil.split(' ')[0]) || /^(ein|mein|unser) \w+er /i.test(teil) ? 0 : null)

describe('Nominativ und Akkusativ, Level 2', () => {
  it('kein Satz kommt zweimal vor, Nominativ und Akkusativ sind gleich oft gesucht', () => {
    const l = V.flatMap((v) => faelleAufgaben(v).map(satzVon))
    expect(l).toHaveLength(288)
    expect(l.filter((x, i) => l.indexOf(x) !== i)).toEqual([])
    for (const v of V.slice(0, 3)) for (const s of [1, 2, 3]) if (v !== V[0] || s < 3) expect(faelleAufgaben(v).filter((a) => a.schwierigkeit === s && a.antworten[0].feedback.includes('Akkusativ')).length, `${v} ${s}`).toBe(12)
  })
  it('keine Nomen mit besonderer Endung, kein «sein» oder «werden», keine Präposition mit Akkusativ bei den bestimmten Sätzen', () => {
    for (const v of V) for (const a of faelleAufgaben(v)) {
      const t = satzVon(a)
      expect(t, a.id).not.toMatch(/\b(Junge|Löwe|Herr|Nachbar|Bär|Mensch|Held|Affe|Hase|Rabe|Elefant|Student|Polizist|Kunde|Kollege|Prinz|Neffe|Pilot|Tourist|Bote|Bauer|Pirat|Riese|Name)(n|en)?\b/)
      expect(t, a.id).not.toMatch(/\b(ist|sind|wird|werden|war|jeden|ganzen Tag|bleibt|heisst)\b/)
      if (v === V[0] || v === V[1]) expect(t, a.id).not.toMatch(/\b(in|auf|unter|über|an|neben|vor|hinter|zwischen|für|ohne|durch|gegen|um|ins|ans|aufs) (den(?! Ferien)|die|das|einen|eine|ihre|seinen)\b/i)
    }
  })
  it('Satzteile: höchstens einer kann der Nominativ sein, der Artikel passt zur Farbe', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sSatz'>(V[0], s)) {
      const teile = x.farben.map((f) => x.woerter.filter((_, i) => x.richtig[i] === String(f)).map(nurWort).join(' '))
      x.farben.forEach((f, i) => { expect(teile[i], a.id).toBeTruthy(); expect([f - 6, null], `${a.id} ${teile[i]}`).toContain(fallVon(teile[i])) })
      /* Der Satzteil steht am Stück */
      for (const f of x.farben) { const i = x.richtig.indexOf(String(f)), n = x.richtig.lastIndexOf(String(f)); expect(x.richtig.slice(i, n + 1).every((r) => r === String(f)), a.id).toBe(true) }
      expect(spielTextS(x, x.richtig), a.id).toContain(teile[0])
    }
  })
  it('Rückmeldungen beim Antippen', () => {
    const [n] = von<'sSatz'>(V[0], 1).map((x) => x.s), m = von<'sSatz'>(V[0], 2).map((x) => x.s).find((x) => x.woerter.includes('ihren'))!, d = von<'sSatz'>(V[0], 3)[0].s
    const male = (x: Art<'sSatz'>, w: Record<string, string>) => pruefeSpielS(x, x.woerter.map((t) => w[nurWort(t)] ?? ''))
    expect(male(n, { Hund: '6' }).rueck).toBe('Zu «Hund» gehört noch ein Wort.')
    expect(male(n, { Der: '6', Hund: '6' }).richtig).toBe(true)
    expect(male(n, { bellt: '6' }).rueck).toContain('ist das Verb')
    expect(male(m, { Lea: '7' }).rueck).toBe('«Lea» sagt, wer sucht. Gefragt ist der Akkusativ.')
    expect(male(d, { mein: '6', Bruder: '6' }).rueck).toBe('Der Akkusativ fehlt noch.')
    expect(male(d, { mein: '7', Bruder: '7' }).rueck).toContain('Passt die Frage «Wen oder was?» dazu?')
  })
  it('Welche Frage passt: Die richtige Frage passt zum Satzteil und lässt ihn weg', () => {
    for (const a of faelleAufgaben(V[1])) {
      const teil = /zu «(.*)»\?/.exec(a.frage)![1], akk = a.antworten[0].text.startsWith('Wen oder was'), f = fallVon(teil)
      if (f !== null) expect(akk, a.frage).toBe(f === 1)
      expect(a.antworten[0].text.toLowerCase(), a.id).not.toContain(teil.toLowerCase())
      expect(a.antworten.map((x) => /^(Wer oder was|Wen oder was|Wem|Wessen) /.exec(x.text)?.[1]).sort(), a.id).toEqual(['Wem', 'Wen oder was', 'Wer oder was', 'Wessen'])
      expect(a.antworten[0].feedback).toContain(akk ? 'Akkusativ' : 'Nominativ')
    }
  })
  it('Ersatzprobe: Der alte Satzteil passt nicht zu «der» und «den», die Lösung schon', () => {
    for (const s of [2, 3]) for (const { a, s: x } of von<'sFall'>(V[2], s)) {
      expect(x.unter, a.id).toMatch(/^(die|das) /i)
      expect(x.satz.replace('□', x.unter!), a.id).toBe(x.oben)
      expect(x.richtig[0].toLowerCase(), a.id).toMatch(/^(der|den) /)
      if (s === 3) expect(x.fall, a.id).toBe(/^den /i.test(x.richtig[0]) ? 1 : 0)
    }
    const x = von<'sFall'>(V[2], 3).find(({ s: y }) => y.oben!.startsWith('Das Kind'))!.s, r = (...e: string[]) => pruefeSpielS(x, e)
    expect(r('der Mann', '0').richtig).toBe(true)
    expect(r('Der Mann', '1')).toMatchObject({ richtig: false, rueck: 'Die Form stimmt. Prüfe den Fall: Welche Frage passt dazu?', marken: ['richtig', 'fast'] })
    expect(r('den Mann', '0').rueck).toBe('Lies laut: «Den Mann ruft den Hund ins Haus.» Klingt das richtig?')
    expect(r('ein Mann', '0').rueck).toBe('Nimm eine Form von «der».')
    expect(r('Mann', '0').rueck).toContain('fehlt noch ein Wort')
    expect(r('der mann', '0').rueck).toContain('gross oder klein')
    expect(r('der Hund', '0').rueck).toContain('nur eine Form von «der Mann»')
  })
  it('Form eintippen: neu gebildet, Fehler werden erkannt', () => {
    expect(['der Ball', 'mein Bruder', 'dieser Weg', 'ein alter Mann', 'der hohe Berg', 'mein kleiner Bruder', 'die Lampe', 'das kleine Mädchen', 'ein Kind', 'dein Heft'].map(akkusativ)).toEqual(['den Ball', 'meinen Bruder', 'diesen Weg', 'einen alten Mann', 'den hohen Berg', 'meinen kleinen Bruder', 'die Lampe', 'das kleine Mädchen', 'ein Kind', 'dein Heft'])
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sFall'>(V[3], s)) {
      expect(x.satz.split('□')).toHaveLength(x.richtig.length + 1)
      x.richtig.forEach((r, i) => {
        const gleich = r.toLowerCase() === x.grund[i].toLowerCase()
        if (!gleich) { expect(r.split(' ')[0], a.id).toMatch(NUR_AKK); const e = [...x.richtig]; e[i] = x.grund[i]; expect(pruefeSpielS(x, e).marken[i], a.id).toBe('fast') }
        for (const h of a.hinweise) if (!gleich) expect(h, a.id).not.toContain(r)
      })
      if (s === 3) expect(new Set(x.richtig.map((r, i) => r.toLowerCase() === x.grund[i].toLowerCase())).size, a.id).toBe(2)
    }
    const x = von<'sFall'>(V[3], 2)[0].s
    expect(pruefeSpielS(x, ['mein Bruder']).rueck).toBe('Lies laut: «Ich wecke mein Bruder.» Klingt das richtig?')
    expect(pruefeSpielS(x, ['meinen bruder']).rueck).toContain('Die Form stimmt')
    expect(pruefeSpielS(x, ['den Bruder']).rueck).toBe('Nimm eine Form von «mein».')
  })
})
