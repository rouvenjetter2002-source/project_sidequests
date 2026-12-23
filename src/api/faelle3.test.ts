import { describe, expect, it } from 'vitest'
import { faelleAufgaben } from './faelle'
import { dativ } from './faelle3'
import { nurWort, pruefeSpielS, spielTextS, type SpracheSpiel } from './spracheSpiel'

type Art<T extends SpracheSpiel['art']> = Extract<SpracheSpiel, { art: T }>
const V = ['faelle3-antippen', 'faelle3-fall', 'faelle3-form', 'faelle3-luecken']
const von = <T extends SpracheSpiel['art']>(v: string, s: number) => faelleAufgaben(v).filter((a) => a.schwierigkeit === s).map((a) => ({ a, s: a.spiel as Art<T> }))
/** Die Eingabe sagt pro Karte, in welcher Lücke sie liegt */
const legen = (s: Art<'sPlan'>, karten: number[]) => s.karten.map((_, k) => (karten.includes(k) ? String(karten.indexOf(k)) : ''))
/** Die Sätze einer Aufgabe, mit den Lösungen ausgefüllt */
function saetze(a: ReturnType<typeof faelleAufgaben>[number]): string[] {
  const s = a.spiel
  if (!s) { const t = a.frage.split('»')[0].slice(1); return [t.replace('□', a.antworten[0].text)] }
  if (s.art === 'sSatz') return [s.woerter.join(' ')]
  if (s.art === 'sKoerbe') return s.satz!.map((w) => w.t).join(' ').split(/(?<=\.) /)
  if (s.art === 'sPlan') return [spielTextS(s, legen(s, s.loesungen[0]))]
  return s.art === 'sFall' ? [spielTextS(s, s.richtig)] : []
}
/** Unabhängig von faelle3.ts: Fall eines Satzteils nach Begleitwort und Endung. «den» mit Mehrzahl auf -n oder -s ist Dativ, «der» ist hier nie Nominativ */
const MEHRZAHL = /^(Kindern|Kühen|Enkeln|Zwillingen|Gästen|Schülern|Wanderern|Siegern|Vögeln|Eltern|Zuschauern|Spielern|Händlern|Enkelinnen|Pferden|Mitschülern|Geschwistern|Freundinnen|Hühnern|Schülerinnen|Brüdern|Nachbarinnen|Babys|Tieren|Cousins|Mädchen|Lehrern|Söhnen|Eseln|Freunden|Hunden|Leuten|Grosseltern|Spuren|Autos)$/
function fallVon(teil: string): number {
  const w = teil.split(' '), a = w[0].toLowerCase()
  if (/^(den|\w+en)$/.test(a)) return MEHRZAHL.test(w.at(-1)!) ? 2 : 1
  return /^(dem|der|\w+em|(ein|mein|dein|sein|ihr|unser|dies)er)$/.test(a) ? 2 : 1
}

describe('Dativ, Level 3', () => {
  it('kein Satz kommt zweimal vor, auch nicht in Level 2', () => {
    const l = V.flatMap((v) => faelleAufgaben(v).flatMap(saetze)), alt = ['antippen', 'frage', 'ersatz', 'form'].flatMap((n) => faelleAufgaben(`faelle2-${n}`).flatMap(saetze))
    expect(l).toHaveLength(336)
    expect(l.filter((x, i) => l.indexOf(x) !== i || alt.includes(x))).toEqual([])
    for (const t of l) {
      expect(t).toMatch(/^[A-ZÄÖÜ].*[.?]$/)
      expect(t).not.toMatch(/□|undefined| {2}/)
      expect(t).not.toMatch(/\b(mit|bei|von|zu|aus|nach|seit|in|auf|unter|über|an|neben|vor|hinter|für|ohne|durch|gegen|um) (de[nmr]|die|das|eine[mnr]?|meine[mnr]?)\b/i)
      expect(t).not.toMatch(/\b(dem|den|einem|einen|meinem|seinem) (Jungen?|Löwen?|Herrn?|Nachbarn?|Bären?|Menschen?|Helden?|Affen?|Hasen?|Kunden?|Prinz(en)?|Polizist(en)?)\b/)
    }
  })
  it('jeder Satzteil steht im richtigen Fall', () => {
    for (const s of [1, 2, 3]) for (const { a, s: x } of von<'sSatz'>(V[0], s)) {
      const t = x.woerter.filter((_, i) => x.richtig[i] === '8').map(nurWort).join(' ')
      expect(fallVon(t), `${a.id} ${t}`).toBe(2)
      const i = x.richtig.indexOf('8'), n = x.richtig.lastIndexOf('8')
      expect(x.richtig.slice(i, n + 1).every((r) => r === '8'), a.id).toBe(true)
    }
    for (const { a } of von(V[1], 1)) expect(a.antworten[0].text, a.frage).toBe(['', 'Akkusativ', 'Dativ'][fallVon(/steht «(.*)»/.exec(a.frage)![1])])
    for (const s of [2, 3]) for (const { a, s: x } of von<'sKoerbe'>(V[1], s)) {
      expect(x.karten, a.id).toHaveLength(s + 1)
      x.karten.forEach((k, i) => expect(x.richtig[i] + 1, `${a.id} ${k}`).toBe(fallVon(k.slice(3))))
      expect(new Set(x.richtig).size, a.id).toBe(2)
      expect(x.satz!.filter((w) => w.nr).map((w) => `${w.nr}. ${nurWort(w.t.split(' ').at(-1)!)}`), a.id).toEqual(x.karten.map((k) => `${k.slice(0, 2)} ${k.split(' ').at(-1)}`))
    }
  })
  it('Dativ bilden: Artikel, Adjektive und Mehrzahl', () => {
    expect(['der Ball', 'das Kind', 'die Frau', 'mein Bruder', 'eine Tante', 'dieser Weg', 'dieses Tier', 'diese Uhr', 'ein alter Mann', 'die nette Frau', 'das kleine Kind', 'die Kinder+', 'die Autos+', 'die Spuren+', 'meine Hunde+'].map(dativ))
      .toEqual(['dem Ball', 'dem Kind', 'der Frau', 'meinem Bruder', 'einer Tante', 'diesem Weg', 'diesem Tier', 'dieser Uhr', 'einem alten Mann', 'der netten Frau', 'dem kleinen Kind', 'den Kindern', 'den Autos', 'den Spuren', 'meinen Hunden'])
    for (const s of [1, 2, 3]) {
      const l = von<'sFall'>(V[2], s)
      expect(l.filter(({ s: x }) => fallVon(x.richtig[0]) === 2), `${s}`).toHaveLength(18)
      for (const { a, s: x } of l) for (const h of a.hinweise) expect(h, a.id).not.toContain(x.richtig[0])
    }
  })
  it('Lücken füllen: ein Dativ und ein Akkusativ', () => {
    for (const { a } of von(V[3], 1)) expect(a.antworten.map((x) => x.text.split(' ')[0]).sort(), a.id).toEqual(['dem', 'den', 'der', 'des'])
    for (const { a, s: x } of von<'sPlan'>(V[3], 2)) {
      expect(new Set(x.karten).size, a.id).toBe(4)
      expect(x.loesungen[0].map((k) => fallVon(x.karten[k])), a.id).toEqual([2, 1])
      expect(x.loesungen[1], a.id).toEqual([...x.loesungen[0]].reverse())
      for (const l of x.loesungen) expect(pruefeSpielS(x, legen(x, l)).richtig, a.id).toBe(true)
      x.fallen!.forEach((f, k) => expect(!!f, a.id).toBe(!x.loesungen[0].includes(k)))
    }
    for (const { a, s: x } of von<'sFall'>(V[3], 3)) {
      expect(x.richtig.map(fallVon).sort(), a.id).toEqual([1, 2])
      x.richtig.forEach((r) => { for (const h of a.hinweise) expect(h, a.id).not.toContain(r) })
    }
  })
  it('Rückmeldungen gehen auf die Eingabe ein', () => {
    const k = von<'sFall'>(V[2], 3)[0].s, r = (t: string) => pruefeSpielS(k, [t])
    expect(r('den Kindern').richtig).toBe(true)
    expect(r('den Kinder').rueck).toBe('Das Begleitwort stimmt. Prüfe die Endung des Nomens.')
    expect(r('die Kinder').rueck).toBe('Prüfe das Begleitwort und die Endung des Nomens.')
    expect(r('den kindern').rueck).toContain('gross oder klein')
    const w = von<'sFall'>(V[3], 3)[0].s
    expect(pruefeSpielS(w, ['der Frau', 'den Weg']).richtig).toBe(true)
    expect(pruefeSpielS(w, ['der Frau', 'dem Weg']).marken).toEqual(['richtig', 'fast'])
    for (const { a, s: x } of von<'sPlan'>(V[3], 2)) for (const f of x.fallen!) for (const l of x.loesungen[0]) if (f) expect(f, a.id).not.toContain(`«${x.karten[l]}»`)
    const o = von<'sSatz'>(V[0], 2)[0].s
    expect(pruefeSpielS(o, o.woerter.map((t) => (['das', 'Spiel'].includes(nurWort(t)) ? '8' : ''))).rueck).toContain('Gefragt ist der Dativ')
  })
})
