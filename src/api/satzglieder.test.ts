import { describe, expect, it } from 'vitest'
import { satzgliederAufgaben, SATZGLIEDER_VORLAGEN } from './satzglieder'
import { pruefeSpielS, spielLoesungS, spielTextS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

/** Von Hand gezählt, nicht aus dem Code übernommen */
const ANZAHL = ['3 2 3 3 2 3 3 2 4 2 3 3 2 4 3 3 2 4 2 3 4 3 2 4', '3 3 2 4 3 3 2 4 3 2 3 2 3 4 3 2 3 3 2 4 3 3 2 3', '4 3 4 2 3 5 3 3 4 2 3 3 5 3 3 4 3 2 3 4 3 3 4 4']
/** Von Hand: das Satzglied mit mehreren Teilen in den schweren Strich-Aufgaben */
const LANG = 'die Kinder aus der dritten Klasse|Das Fahrrad meiner Schwester|der Sohn des Bäckers|Der Hund des Nachbarn|der Bruder meiner Mutter|Das Haus mit dem roten Dach|die Schwester meiner Oma|Die Tür des alten Hauses|ein Mann aus Italien|Der Vater von Ben|die Blätter der grossen Bäume|Das Mädchen aus der Nachbarklasse|die Brille meines Grossvaters|Die Kinder aus unserem Haus|die Besitzerin des Ladens|Der Schlüssel der Garage|die Freundin meiner Cousine|Das Buch über die Dinosaurier|der Hahn des Bauern|Der Junge aus dem zweiten Stock|die Tochter unserer Nachbarn|Die Blumen meiner Grossmutter|Das Ende der Geschichte|die Mutter von Lena'.split('|')
/** Von Hand: Wer macht es? */
const WER = 'die Katze|das Mädchen|der Lehrer|der Hund|die Polizistin|die Cousine|der Postbote|der Drache|der Trainer|die Ziege|der Fuchs|die Sängerin|der Ritter|der Clown|die Touristin|die Lehrerin|der Reporter|die Prinzessin|die Verkäuferin|das Schaf|der Passagier|die Katze|der Zwerg|der Matrose'.split('|')
const LEVEL1 = SATZGLIEDER_VORLAGEN.filter((v) => v.startsWith('satzglieder1-'))
const liste = (art: string, s: number): Aufgabe[] => satzgliederAufgaben(`satzglieder1-${art}`).filter((a) => a.id.startsWith(`satzglieder1-${art}-${s}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text
const woerter = (t: string) => t.toLowerCase().replace(/[.?«»|]/g, '').split(/\s+/).filter(Boolean).sort().join(' ')

describe('Satzglieder Level 1', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben, Auswahl immer mit vier Antworten', () => {
    for (const v of LEVEL1) for (const s of [1, 2, 3]) {
      const l = liste(v.split('-')[1], s)
      expect(l.length, `${v} ${s}`).toBe(24)
      expect(new Set(l.map((a) => a.frage + JSON.stringify(a.spiel ?? ''))).size).toBe(24)
      for (const a of l) {
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
      }
    }
  })

  it('Zählen: die Zahl stimmt mit der eigenen Zählung überein, Ziffer und Wort gelten, jede andere Zahl hat einen Tipp', () => {
    const wort: Record<string, string> = { 2: 'zwei', 3: 'drei', 4: 'Vier', 5: 'fünf' }
    ANZAHL.forEach((t, k) => liste('anzahl', k + 1).forEach((a, i) => {
      const n = t.split(' ')[i], s = spiel(a, 'sFall'), r = (x: string) => pruefeSpielS(s, [x])
      expect(s.richtig, a.id).toEqual([n])
      expect(r(wort[n]).richtig, a.id).toBe(true)
      for (let z = 0; z < 15; z++) if (z !== Number(n)) { expect(r(String(z)).richtig).toBe(false); expect(r(String(z)).rueck).not.toMatch(/\d/) }
      expect(r(String(Number(n) + 1)).rueck, a.id).toContain('Verb')
    }))
  })

  it('Striche: falsche Striche, fehlende Striche und lange Satzglieder bekommen den passenden Tipp', () => {
    for (const s of [2, 3]) for (const a of liste('zusammen', s)) {
      const x = spiel(a, 'sStriche'), gut = spielLoesungS(x)
      expect(spielTextS(x, gut), a.id).toBe(loesung(a))
      gut.forEach((g, i) => { const p = pruefeSpielS(x, gut.map((y, k) => (k === i ? (y ? '' : '1') : y))); expect(p.richtig, a.id).toBe(false); expect(p.rueck, a.id).toContain(g ? 'Bis hier stimmt es' : s === 3 ? '?' : 'allein nach vorne') })
    }
    liste('zusammen', 3).forEach((a, i) => {
      expect(loesung(a).replace('.', '').split(' | '), a.id).toContain(LANG[i])
      expect(LANG[i].toLowerCase(), a.id).toBe(spiel(a, 'sStriche').lang!.teil.toLowerCase())
    })
    const x = spiel(liste('zusammen', 3)[0], 'sStriche'), gut = spielLoesungS(x)
    expect(pruefeSpielS(x, gut.map((y, k) => (k === 5 ? '1' : y))).rueck).toBe('Welche Kinder sind gemeint? Diese Wörter wandern mit.')
  })

  it('Umstellen: gleiche Wörter wie im alten Satz, das Verb an zweiter Stelle, jede richtige Reihenfolge zählt', () => {
    for (const s of [1, 2, 3]) for (const a of liste('umstellen', s)) {
      const alt = /^«(.+?)»/.exec(a.frage)![1], neu = loesung(a), anfang = /«([^»]+)»\.$/.exec(a.frage)![1]
      expect(woerter(neu), a.id).toBe(woerter(alt))
      expect(neu.startsWith(`${anfang} `), a.id).toBe(true)
    }
    const auf = (s: number, i: number, t: string) => { const x = liste('umstellen', s)[i]; return pruefeSpielS(x.spiel as SpracheSpiel, [t]) }
    for (const t of ['haben wir im See gebadet', 'Gestern haben wir im see gebadet.', ' haben  wir im See gebadet! ']) expect(auf(3, 0, t).richtig, t).toBe(true)
    expect(auf(3, 7, 'haben eine Hütte die Kinder gebaut').richtig).toBe(true)
    expect(auf(3, 0, 'haben im See wir gebadet').richtig).toBe(false)
    expect(auf(3, 0, 'wir haben im See gebadet').rueck).toContain('gleich danach')
    expect(auf(3, 0, 'haben wir im See').rueck).toBe('Vom Verb fehlt noch ein Teil.')
    expect(auf(3, 0, 'haben wir gebadet im See').rueck).toContain('zwei Teile')
    expect(auf(3, 0, 'haben wir im Fluss gebadet').rueck).toContain('genau die Wörter')
    expect(auf(3, 0, 'haben im wir See gebadet').rueck).toContain('laut')
    const x = spiel(liste('umstellen', 1)[0], 'sPlan'), lege = (w: string[]) => x.karten.map((k) => String(w.indexOf(k)))
    expect(pruefeSpielS(x, lege(['liest', 'Lea', 'ein Buch'])).richtig).toBe(true)
    expect(pruefeSpielS(x, lege(['liest', 'ein Buch', 'Lea'])).richtig).toBe(true)
    expect(pruefeSpielS(x, lege(['Lea', 'liest', 'ein Buch'])).rueck).toContain('zweiter Stelle')
    for (const a of liste('umstellen', 2)) { const [v, w] = spiel(a, 'sFall').richtig, p = pruefeSpielS(spiel(a, 'sFall'), [w, v]); expect(p.richtig).toBe(false); expect(p.rueck).toContain('zweiter Stelle') }
  })

  it('Richtig umgestellt: gleiche Wörter, der Handelnde stimmt mit der eigenen Liste, die Frage beginnt mit dem Verb', () => {
    for (const a of liste('richtig', 1)) for (const x of a.antworten) expect(woerter(x.text), a.id).toBe(woerter(/^«(.+?)»/.exec(a.frage)![1]))
    liste('richtig', 2).forEach((a, i) => expect(loesung(a), a.id).toBe(WER[i]))
    liste('richtig', 3).forEach((a) => {
      const alt = /^«(.+?)»/.exec(a.frage)![1], s = spiel(a, 'sFall'), aussage = pruefeSpielS(s, [alt])
      expect(woerter(loesung(a)), a.id).toBe(woerter(alt))
      expect(loesung(a).endsWith('?'), a.id).toBe(true)
      expect(pruefeSpielS(s, [loesung(a).toLowerCase()]).richtig, a.id).toBe(true)
      expect(aussage.richtig, a.id).toBe(false)
      expect(aussage.rueck, a.id).toContain('Ja-Nein-Frage')
    })
  })

  it('Erklärung: die Lösung steht immer zur Wahl, und jedes Bild zeigt nur Teile des Satzes', () => {
    for (const v of LEVEL1) for (const a of satzgliederAufgaben(v)) for (const k of wortartenWeg(a).slice(0, -1)) {
      expect(k.wahl, a.id).toContain(k.richtig)
      expect(new Set(k.wahl).size, a.id).toBe(k.wahl!.length)
      expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`)
      if (k.bild?.art !== 'glieder') throw new Error(a.id)
      for (const st of [k.bild.vor, k.bild.nach]) expect([...st.folge].sort(), a.id).toEqual(k.bild.teile.map((_, i) => i))
    }
  })
})
