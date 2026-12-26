import { describe, expect, it } from 'vitest'
import { kommaAufgaben, KOMMA_VORLAGEN as ALLE } from './kommas'
import { pruefeSpielS, spielLoesungS, spielTextS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

const VORLAGEN = ALLE.filter((v) => v.startsWith('komma3')), w = (t: string) => t.split(' ')
/** Von Hand aufgeschrieben, nicht aus dem Code übernommen: das Wort vor jedem Komma */
const VOR_KOMMA: Record<string, string[]> = {
  'anrede-1': w('Mia Papa Tim Keller Rex Oma Ali Kinder Lea Frei Mama Noah Sara Opa Ben Gäste Emma Nina Jan Roth Lara Eva Nico Herren'),
  'anrede-2': w('helfen Rucksack offen Frage Ball super Zeit Minuten Reihe kaputt Ben Lineal Training Geschichte Tür Tisch Schere Zeit dich Verspätung Handy Hund zu Verspätung'),
  'anrede-3': ['du Mia', 'Heute Kinder', 'Velo Tim', 'Morgen Papa', 'dich Oma', 'Wann Frei', 'dir Lea', 'Pause Klasse', 'Idee Ali', 'du Sara', 'Samstag Opa', 'Mal Ben'],
  'ausruf-1': w('Ja Nein Doch Danke Ja Nein Doch Danke Ja Nein Doch Danke Ja Nein Doch Danke Ja Nein Doch Danke Ja Nein Doch Danke'),
  'ausruf-2': w('Au Hurra Igitt Hilfe Achtung Juhui Hoppla Pfui Mist Psst Wow Vorsicht Oje Super Autsch Halt Bravo Schade Uff Hatschi Brr Stopp Toll Huch'),
  'ausruf-3': ['Nein Ben', 'Au weh', 'Ja Mama', 'Achtung Kinder', 'Danke mir', 'Doch Papa', 'Hurra gewonnen', 'Ja Keller', 'Hilfe Mappe', 'Nein nicht', 'Psst Nina', 'Danke Opa', 'Mist Jan', 'Doch Haken', 'Bravo Sara', 'Ja Schrank', 'Halt Emma', 'Nein Lara', 'Wow wunderschön', 'Danke Meier', 'Igitt Rex', 'Ja vorbei', 'Vorsicht wackelt', 'Doch Nico'],
  'nachricht-3': ['Ben Nein Oje Ben', 'Mama Ja Danke Mama', 'Ball Ja Tim Super', 'Lea Mist Doch Lea', 'Hurra schlitteln Ja Emma', 'Papa Pizza Danke Papa', 'Schal Nein Danke Sara', 'Achtung Danke Opa bald', 'Jan Ja Toll Jan', 'Uff müde Ja Papa', 'du Freitag Juhui Oma', 'Nico Nein Schade Nico', 'Hilfe Bett Danke Ben', 'Emma Danke Ja Emma', 'Zeit Ja Danke Noah', 'Wow gemalt Ja Lea', 'Sara Oje Mist Sara', 'Tim Ja Danke Mama', 'Bravo gesehen Ja Nina', 'Ali Danke Super Ali', 'Hut Nein Hoppla Ben', 'Psst mir Nein Jan', 'Tim Mist Doch Tim', 'dir Ja Danke Papa'],
}
const liste = (name: string): Aufgabe[] => kommaAufgaben(`komma3-${name.split('-')[0]}`).filter((a) => a.id.startsWith(`komma3-${name}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text

describe('Kommasetzung Level 3', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben, Auswahl immer mit vier Antworten und Rückmeldung', () => {
    expect(VORLAGEN).toHaveLength(4)
    for (const v of VORLAGEN) for (const s of [1, 2, 3]) {
      const x = liste(`${v.split('-')[1]}-${s}`)
      expect(x.length, `${v} ${s}`).toBe(24)
      expect(new Set(x.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size).toBe(24)
      for (const a of x) {
        expect(JSON.stringify([a.frage, a.spiel, a.antworten]), a.id).not.toMatch(/[{}<>]\p{L}|\[\p{L}+[ \]]/u)
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else { expect(new Set(a.antworten.map((y) => y.text)).size, a.id).toBe(4); a.antworten.forEach((y, i) => { if (i !== a.richtig) expect(y.feedback, `${a.id} ${y.text}`).toBeTruthy() }) }
      }
    }
  })

  it('Die Kommas stehen dort, wo sie von Hand gesetzt wurden, jedes falsche und jedes fehlende bekommt einen Tipp', () => {
    for (const name of [...Object.keys(VOR_KOMMA), 'sinn-3']) liste(name).forEach((a, i) => {
      if (!a.spiel || (a.spiel as SpracheSpiel).art !== 'sStriche') return expect(name === 'anrede-3' && i > 11, a.id).toBe(true)
      const s = spiel(a, 'sStriche'), gut = spielLoesungS(s)
      if (VOR_KOMMA[name]) expect(s.richtig.map((k) => s.woerter[k]).join(' '), a.id).toBe(VOR_KOMMA[name][i])
      s.woerter.slice(0, -1).forEach((wort, k) => {
        if (s.neu?.includes(k + 1)) return
        const p = pruefeSpielS(s, gut.map((y, m) => (m === k ? (y ? '' : '1') : y)))
        expect(p.richtig, `${a.id} ${wort}`).toBe(false)
        expect(p.rueck, `${a.id} ${wort}`).toBeTruthy()
      })
    })
  })

  it('Das Komma entscheidet, wer angesprochen wird', () => {
    for (const a of liste('sinn-1')) {
      const satz = /«(.*?)»/.exec(a.frage)![1], nach = /, (.*)\.$/.exec(satz)
      expect(loesung(a), a.id).toBe(nach ? nach[1] : 'niemand')
    }
    for (const a of liste('sinn-2')) {
      const s = spiel(a, 'sKoerbe')
      expect(new Set(s.karten).size, a.id).toBe(5)
      s.karten.forEach((k, i) => expect(k.includes(','), `${a.id} ${k}`).toBe(s.richtig[i] === 0))
    }
    for (const a of liste('sinn-3')) {
      const s = spiel(a, 'sStriche'), wer = /nur (.*)\. Setze/.exec(a.frage)![1].split(' und ')
      expect(s.richtig, a.id).toHaveLength(2)
      s.richtig.forEach((k, i) => expect(s.woerter.slice(k + 1).join(' ').startsWith(`${wer[i]}.`), a.id).toBe(true))
      for (const n of wer) expect(s.woerter.filter((x) => x.replace('.', '') === n.split(' ').at(-1)), `${a.id} ${n}`).toHaveLength(1)
    }
  })

  it('Welche Nachricht stimmt: Antwort oder Ausruf und Anrede sind abgetrennt', () => {
    for (const a of liste('nachricht-1')) expect(loesung(a), a.id).toMatch(/^\w+, (Frau )?[A-Z]\w+, [a-zäöü][^,]*$/)
  })

  it('Sätze aufschreiben: Kommas zählen, Gross und klein und das Zeichen am Schluss nicht', () => {
    for (const a of [...liste('anrede-3').slice(12), ...liste('nachricht-2')]) {
      const s = spiel(a, 'sFall'), gut = s.richtig[0], p = (t: string) => pruefeSpielS(s, [t]), zwei = gut.split(',').length > 2
      for (const t of [gut, gut.toLowerCase(), gut.slice(0, -1), gut.replace(/, /g, ' , '), `«${gut}»`]) expect(p(t).richtig, `${a.id} ${t} ${p(t).rueck}`).toBe(true)
      const falsch: [string, RegExp][] = [[gut.replace(/,/g, ''), /fehlt noch ein Satzzeichen/], [`${gut.slice(0, -1)} banane`, /banane/], [gut.split(' ').slice(0, -1).join(' '), /fehlt noch ein Wort/], [gut.replace(/(\S+)$/, ', $1'), /braucht es kein Komma|^$/]]
      if (zwei) falsch.push([gut.replace(',', ''), /fehlt noch eines/])
      for (const [t, tipp] of falsch) { if (t.replace(/\s*,\s*/g, ', ').replace(/, , /g, ', ') === gut) continue; expect(p(t).richtig, `${a.id} ${t}`).toBe(false); expect(p(t).rueck, `${a.id} ${t}`).toMatch(tipp); expect(p(t).rueck).not.toContain(gut) }
      expect(spielTextS(s, spielLoesungS(s)), a.id).toBe(gut)
      if (zwei) expect(a.frage, a.id).not.toContain(',')
    }
  })

  it('jede Aufgabe hat eine Erklärung zum Mitmachen, jedes Bild beginnt dort, wo das letzte aufhörte', () => {
    for (const v of VORLAGEN) for (const a of kommaAufgaben(v)) {
      const karten = wortartenWeg(a)
      expect(karten.length, a.id).toBeGreaterThan(1)
      karten.forEach((k, i) => {
        if (k.wahl) { expect(k.wahl, a.id).toContain(k.richtig); expect(new Set(k.wahl).size, `${a.id} ${k.titel} ${k.wahl}`).toBe(k.wahl.length); expect(k.wahl.length, a.id).toBeGreaterThan(2); expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`) }
        const vor = i ? karten[i - 1].bild : undefined
        if (vor?.art === 'aufzaehlung' && k.bild?.art === 'aufzaehlung' && JSON.stringify(vor.woerter) === JSON.stringify(k.bild.woerter)) expect(k.bild.vor, `${a.id} ${i}`).toEqual(vor.nach)
      })
    }
  })
})
