import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { eingabeStimmt, erklaerungFuer } from './erklaerungAufgabe'
import { FAELLE_VORLAGEN } from './faelle'
import { genauGleich } from './gleicheAufgabe'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart, spielText } from './grundSpiel'
import { lernzielVon } from './lernziele'
import { pruefeSpielS, type SpracheSpiel } from './spracheSpiel'

const alle = aufgabenPool.filter((a) => a.themaId === 'd6'), L1 = FAELLE_VORLAGEN.filter((v) => v[6] === '1')
type Art<T extends SpracheSpiel['art']> = Extract<SpracheSpiel, { art: T }>
const von = <T extends SpracheSpiel['art']>(vorlage: string, s?: number) => alle.filter((a) => a.vorlage === vorlage && (!s || a.schwierigkeit === s)).map((a) => ({ a, s: a.spiel as Art<T> }))

/** Eigene Liste zum Nachprüfen, unabhängig von faelle.ts: Artikel nach dem letzten Wort oder der Endung */
const ARTIKEL: Record<string, RegExp> = {
  die: /(ung|heit|keit|schaft|tür|tasche|lampe|bahn|pflanze|uhr|seite|reise|marke|jacke|suppe|leine|pfote|sohle|fahrt|karte|zahl|flasche|schule|praxis|gabel|frau|klinke|aufgabe|tasse|decke|brille|lehrerin|ausfahrt|katze|sonne|blume|nase|wolke|brücke|kenntnis|erlaubnis|wildnis|butter|kartoffel|mauer|gefahr|geduld|antwort|gewalt|nummer|nacht)$/i,
  das: /((?<!ku)chen|lein|haus|schloss|bild|buch|spiel|zimmer|geschäft|schiff|glas|bein|auto|messer|dach|fenster|rad|papier|wasser|dorf|tier|feld|hemd|heft|geschenk|fest|lied|regal|kleid|netz|brot|bett|pferd|velo|eigentum|wachstum|zeugnis|ergebnis|geheimnis|erlebnis|schicksal|gebäude|ende|interesse|auge)$/i,
}
const artikel = (w: string) => Object.entries(ARTIKEL).filter(([, r]) => r.test(w)).map(([a]) => a).join('+') || 'der'

describe('Nomen und die 4 Fälle', () => {
  it('4 Aufgabentypen, 2 Lernziele, je 24 verschiedene Aufgaben', () => {
    expect(FAELLE_VORLAGEN).toHaveLength(28)
    for (const n of ['1', '2', '3', '4', '5', '6', '7']) expect(new Set(FAELLE_VORLAGEN.filter((v) => v[6] === n).map((v) => lernzielVon(v)?.id)).size).toBe(2)
    expect(L1).toHaveLength(4)
    for (const v of FAELLE_VORLAGEN) for (const s of [1, 2, 3]) expect(new Set(von(v, s).map((x) => genauGleich(x.a))).size, `${v} ${s}`).toBe(24)
  })
  it('jede Lösung stimmt, der Start nie', () => {
    for (const a of alle) {
      if (!a.spiel) { expect(a.antworten).toHaveLength(4); continue }
      const s = a.spiel, l = spielLoesung(s)
      expect(spielBereit(s, l) && pruefeSpiel(s, l).richtig, a.id).toBe(true)
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false)
      expect(spielText(s, l) + a.antworten[0].feedback + a.hinweise.join(), a.id).not.toMatch(/undefined|NaN/)
    }
  })
  it('jeder Artikel stimmt, neu nachgeprüft', () => {
    for (const { a, s } of von<'sKoerbe'>('faelle1-artikel')) s.karten.forEach((k, i) => expect(['der', 'die', 'das'][s.richtig[i]], `${a.id} ${k}`).toBe(artikel(k)))
    for (const { a, s } of von<'sLuecken'>('faelle1-zusammen')) for (const z of s.zeilen) {
      if (a.schwierigkeit === 3) for (const r of z.richtig) expect(r.split(' ')[0], r).toBe(artikel(r.split(' ')[1]))
      else expect(z.richtig, z.text).toEqual([artikel(z.text.replace('□ ', ''))])
    }
  })
  it('keine Karte doppelt, die Körbe gehen nicht immer gleich auf', () => {
    for (const v of ['faelle1-artikel', 'faelle1-anzahl']) for (const n of [1, 2, 3]) {
      const l = von<'sKoerbe'>(v, n)
      for (const { a, s } of l) expect(new Set(s.karten).size, a.id).toBe(s.karten.length)
      expect(new Set(l.map(({ s }) => s.koerbe.map((_, k) => s.richtig.filter((x) => x === k).length).join())).size).toBeGreaterThan(2)
    }
  })
  it('Einzahl oder Mehrzahl im Satz: Der Artikel passt, kein Satz kommt zweimal vor', () => {
    const l = von<'sKoerbe'>('faelle1-anzahl', 3).flatMap(({ a, s }) => { expect(s.satz!.filter((x) => x.an).map((x) => `${x.nr}. ${x.t.replace(/[.,]/g, '')}`), a.id).toEqual(s.karten); return s.satz!.map((x) => x.t).join(' ').split(/(?<=\.) /) })
    expect(l).toHaveLength(72); expect(new Set(l).size).toBe(72)
    for (const { a, s } of von<'sKoerbe'>('faelle1-anzahl', 3)) expect(new Set(s.karten.map((k) => k.split(' ')[2])).size, a.id).toBe(3)
    for (const { a, s } of von<'sKoerbe'>('faelle1-anzahl', 3)) s.karten.forEach((k, i) => {
      const [, art, w] = k.split(' '), saechlich = artikel(w) === 'das'
      if (/^(das|den|dem)$/i.test(art)) expect(s.richtig[i], `${a.id} ${k}`).toBe(0)
      if (/^die$/i.test(art) || (saechlich && /^der$/i.test(art))) expect(s.richtig[i], `${a.id} ${k}`).toBe(1)
      if (!saechlich && art === 'Der') expect(s.richtig[i], `${a.id} ${k}`).toBe(0)
      if (art === 'der') expect(s.richtig[i], `${a.id} ${k}`).toBe(1)
    })
  })
  it('Rückmeldungen gehen auf die Eingabe ein und verraten nichts', () => {
    const z = von<'sLuecken'>('faelle1-zusammen', 1)[0].s
    expect(pruefeSpielS(z, ['die', 'die'])).toMatchObject({ richtig: false, rueck: 'Bei «Türschloss» stimmt der Artikel nicht. Welches Wort steht hinten?', marken: ['richtig', 'fast'] })
    expect(pruefeSpielS(z, ['Die', ' das ']).richtig).toBe(true)
    expect(pruefeSpielS(z, ['ja', 'das']).rueck).toContain('Schreibe in jede Lücke')
    const b = von<'sLuecken'>('faelle1-zusammen', 3)[0].s, r = (t: string) => pruefeSpielS(b, [t])
    expect(r('der Haustürschlüssel').richtig).toBe(true)
    expect(r('Der Haustuerschluessel').richtig).toBe(true)
    expect(r('die Haustürschlüssel').rueck).toContain('Prüfe den Artikel')
    expect(r('der haustürschlüssel').rueck).toContain('gross oder klein')
    expect(r('Haustürschlüssel').rueck).toContain('Schreibe noch')
    expect(r('ein Haustürschlüssel').rueck).toContain('Schreibe noch')
    expect(r('der Haustür Schlüssel').rueck).toContain('ein einziges Wort')
    expect(r('die Schlüsselhaustür').rueck).toContain('Was es ist, steht hinten')
    expect(r('der').richtig).toBe(false)
    for (const { a, s } of von<'sForm'>('faelle1-mehrzahl')) {
      for (const x of s.richtig) { expect(pruefeSpielS(s, [x]).richtig).toBe(true); expect(pruefeSpielS(s, [x.toLowerCase()]).rueck).toContain('gross oder klein') }
      for (const x of s.richtig) for (const t of [...a.hinweise, s.tipp, ...s.fehler.map((f) => f.text)]) expect(` ${t.replace(/[«».,]/g, ' ')} `, a.id).not.toContain(` ${x} `)
      for (const f of s.fehler) expect(s.richtig, a.id).not.toContain(f.wert)
    }
    for (const { a } of von<'sLuecken'>('faelle1-zusammen')) for (const t of a.hinweise) expect(t, a.id).not.toMatch(new RegExp(`(der|die|das) ${a.antworten[0].text.split(' ')[1]}`))
  })
  it('jede Aufgabe hat eine lösbare Erklärung mit der Aufgabe und einer neuen am Schluss', () => {
    for (const a of alle) {
      const k = erklaerungFuer(a)!.karten
      expect(k.length, a.id).toBeGreaterThanOrEqual(4)
      expect(k.at(-1)!.neu, a.id).toBe(true)
      expect(k.at(-2)!.spiel, a.id).toBe(a.spiel)
      expect(JSON.stringify(k.at(-1))).not.toBe(JSON.stringify(k.at(-2)))
      for (const x of k) {
        if (x.spiel) expect(pruefeSpiel(x.spiel, spielLoesung(x.spiel)).richtig, a.id).toBe(true)
        else { expect(eingabeStimmt(x, x.richtig), a.id).toBe(true); expect(x.wahl, a.id).toContain(x.richtig); expect(new Set(x.wahl).size).toBe(x.wahl!.length) }
        /* Wählt das Kind das Wort selbst, darf das Bild es nicht verraten */
        if (x.bild?.art === 'wortprobe' && x.wahl?.includes(x.bild.form)) expect(x.bild.raten, a.id).toBe(true)
        expect(x.auftrag + x.lob + x.tipp, a.id).not.toMatch(/undefined|NaN/)
      }
    }
  })
})
