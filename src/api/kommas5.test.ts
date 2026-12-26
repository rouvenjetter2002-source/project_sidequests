import { describe, expect, it } from 'vitest'
import { kommaAufgaben, KOMMA_VORLAGEN as ALLE } from './kommas'
import { pruefeSpielS, spielLoesungS, spielTextS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

const VORLAGEN = ALLE.filter((v) => v.startsWith('komma5')), w = (t: string) => t.split(' ')
/** Von Hand aufgeschrieben, nicht aus dem Code übernommen: das Wort vor jedem Komma */
const VOR_KOMMA: Record<string, string[]> = {
  'um-1': w('spart hinaus Handy auf weiter zeichnet Fenster kocht Velo auf frisst Fenster täglich Laden schläft an spielte Pizza hinauf vorbei weiter Schlüssel Wasser hier'),
  'um-2': w('erreichen sagen nehmen sparen schauen spielen sehen kennen schreiben bleiben anzuhalten essen stören fragen warten lösen machen ärgern besteigen heben mitzunehmen finden lesen flicken'),
  'um-3': ['ging verabschieden', 'hat kaufen', 'lief warten', 'rannte erreichen', 'hat aufzusetzen', 'nahm benutzen', 'steigt reparieren', 'sprang umzuwerfen', 'hat machen', 'gingen sehen', 'kam machen', 'blieb fahren', 'fährt besuchen', 'ass machen', 'pflanzt kaufen', 'legte haben', 'lief schauen', 'hüpfte davonzufliegen', 'schreibt erklären', 'kletterte auszuruhen', 'trinkt kochen', 'fuhr löschen', 'stellte verschütten', 'malt machen'],
  'gruppe-1': w('Spass sich verboten davon mir schwierig sich Mutter gesund Opa Ali sich daran gefährlich uns darauf Oma vergessen sich gut beschliesst uns höflich daran'),
  'gruppe-2': w('Idee Lust Angst Wunsch Absicht Recht Aufgabe Gewohnheit Erlaubnis Zeit Plan Vorschlag Mühe Chance Talent daran Mühe Mut Fähigkeit Gefühl Gelegenheit Glück Ziel Fehler'),
  'gruppe-3': ['fangen', 'aufzustehen', 'tanzen', 'lernen', 'backen', 'lachen', 'Idee bauen', 'Wunsch fliegen', 'Angst verpassen', 'Plan gründen', 'Versuch retten', 'Rat mitzunehmen'],
}
/** Bei diesen Verben bilden zwei Verben zusammen das Prädikat, sonst steht ein Komma */
const PRAEDIKAT = /(scheint|braucht|brauchst|pflegt)\b|^(Wir haben noch viel|Alle haben am Tor|Tim hat heute das Bad|Ben hat seinem Bruder) |^(Die Aufgabe|Der Turm|Der Schlüssel|Die Schrift|Das Loch) ist /
const liste = (name: string): Aufgabe[] => kommaAufgaben(`komma5-${name.split('-')[0]}`).filter((a) => a.id.startsWith(`komma5-${name}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text

describe('Kommasetzung Level 5', () => {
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
    for (const name of [...Object.keys(VOR_KOMMA), 'oder-3']) liste(name).forEach((a, i) => {
      if (name === 'gruppe-3' && i > 11) return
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

  it('Komma oder nicht: keines, wenn zwei Verben zusammen das Prädikat bilden', () => {
    for (const a of liste('oder-1')) expect(loesung(a).includes(','), a.id).toBe(!PRAEDIKAT.test(loesung(a)))
    for (const a of liste('oder-2')) {
      const s = spiel(a, 'sKoerbe')
      expect(new Set(s.karten).size, a.id).toBe(5)
      s.karten.forEach((k, i) => { expect(k, a.id).not.toContain(','); expect(PRAEDIKAT.test(k), `${a.id} ${k}`).toBe(s.richtig[i] === 1) })
    }
    for (const a of liste('oder-3')) {
      const s = spiel(a, 'sStriche'), text = s.woerter.map((x, i) => x + (s.richtig.includes(i) ? ',' : '')).join(' ').split(/(?<=\.) /)
      expect(new Set(text).size, a.id).toBe(3)
      for (const t of text) expect(t.includes(','), `${a.id} ${t}`).toBe(!PRAEDIKAT.test(t))
    }
  })

  it('Karten legen: nur eine Lösung, die Karte zu viel bekommt einen Tipp', () => {
    for (const a of liste('bauen-1')) {
      const s = spiel(a, 'sPlan')
      expect(s.loesungen, a.id).toHaveLength(1)
      expect(new Set(s.karten).size, a.id).toBe(5)
      expect(s.fallen!.filter(Boolean), a.id).toHaveLength(1)
      expect(s.loesungen[0].map((k) => s.karten[k]).join(' '), a.id).toMatch(/^\S+, (um|ohne|statt) \S+ \S+ zu \S+$/)
    }
  })

  it('Sätze aufschreiben: das richtige Bindewort, das Komma und die Stellung von «zu» zählen', () => {
    for (const a of [...liste('bauen-2'), ...liste('bauen-3'), ...liste('gruppe-3').slice(12)]) {
      const s = spiel(a, 'sFall'), gut = s.richtig[0], p = (t: string) => pruefeSpielS(s, [t])
      expect(gut.match(/,/g), a.id).toHaveLength(1)
      for (const t of [gut, gut.toLowerCase(), gut.slice(0, -1), gut.replace(', statt', ', anstatt')]) expect(p(t).richtig, `${a.id} ${t}`).toBe(true)
      for (const [t, tipp] of [[gut.replace(',', ''), /fehlt noch ein Satzzeichen/], [`${gut.slice(0, -1)} banane`, /banane/], [gut.replace(/ \S+$/, ''), /fehlt noch ein Wort/]] as const) { expect(p(t).richtig, `${a.id} ${t}`).toBe(false); expect(p(t).rueck, `${a.id} ${t}`).toMatch(tipp) }
      expect(spielTextS(s, spielLoesungS(s)), a.id).toBe(gut)
      expect(a.frage, a.id).not.toContain(gut)
    }
    for (const a of liste('bauen-3')) {
      const frage = a.frage.slice(a.frage.lastIndexOf('zu»')), wort = /Eigentlich/.test(frage) ? 'statt' : / will /.test(frage) ? 'um' : 'ohne'
      expect(spiel(a, 'sFall').richtig[0], a.id).toContain(`, ${wort} `)
    }
  })

  it('jede Aufgabe hat eine Erklärung zum Mitmachen, jedes Bild beginnt dort, wo das letzte aufhörte', () => {
    for (const v of VORLAGEN) for (const a of kommaAufgaben(v)) {
      const karten = wortartenWeg(a)
      expect(karten.length, a.id).toBeGreaterThan(1)
      expect(karten.length, a.id).toBeLessThan(8)
      karten.forEach((k, i) => {
        if (k.wahl) { expect(k.wahl, a.id).toContain(k.richtig); expect(new Set(k.wahl.map((x) => x.toLowerCase())).size, `${a.id} ${k.titel} ${k.wahl}`).toBe(k.wahl.length); expect(k.wahl.length, a.id).toBeGreaterThan(2); if (k.titel !== 'Die Gruppe') expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`) }
        const vor = i ? karten[i - 1].bild : undefined
        if (vor?.art === 'aufzaehlung' && k.bild?.art === 'aufzaehlung' && JSON.stringify(vor.woerter) === JSON.stringify(k.bild.woerter)) expect(k.bild.vor, `${a.id} ${i}`).toEqual(vor.nach)
      })
    }
  })
})
