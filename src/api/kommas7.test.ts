import { describe, expect, it } from 'vitest'
import { kommaAufgaben, KOMMA_VORLAGEN as ALLE } from './kommas'
import { pruefeSpielS, spielLoesungS, spielStartS, spielTextS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

const VORLAGEN = ALLE.filter((v) => v.startsWith('komma7')), w = (t: string) => t.split(' ')
/* Von Hand aufgeschrieben, nicht aus dem Code übernommen */
/** Das Wort vor jedem Komma im Text */
const VOR_KOMMA: Record<string, string[]> = {
  'text-1': ['Mia Hut', 'kalt an', 'Rex Hund helfen', 'Bücher Lea', 'läutet Fangen', 'Reis Nina Schwester', 'vergessen nass', 'Hunger heiss', 'Keller Lehrerin Steine', 'schwierig hilft', 'Katze Opa', 'Enten bleibt', 'heimkam Brief', 'Sara Jan', 'heute warten', 'warm ein', 'Mimi Katze Papa', 'Idee Kleider', 'wissen alt', 'mich komme', 'rührt Vogt Gast', 'schwimmen tief', 'Nina Adler', 'fehlt Kerzen'],
  'text-2': ['Tim Affen bleiben', 'Lust Mehl süss', 'Ben Bruder Bett Besserung', 'wurde Dieb kam', 'kühl Rex Hund Hasen', 'Papa aus er', 'Flöte Meier Nachbar Lea', 'alt Zelt dreht', 'Angst Nina Trainerin springt', 'Oma Salat dich', 'Flur Emma lacht', 'Roth Bäuerin stark probiert', 'liegt Fuss rutschen', 'das Bruno Bär weg', 'jung Tücher weiss', 'davon Jan nickt', 'Mimi Katze wird Mäuse', 'Luca an warten', 'Karten Ziel Eva Tante', 'verboten See Schutzgebiet Tim', 'fragt Suppe Käse', 'hoch hinauf sie', 'du lustig Ben Hauptdarsteller', 'beginnt vergessen Papa'],
  'text-3': ['Mia du Schaufel', 'Rex Hund bellt krank', 'erzählt Opa Angst', 'fehlt Tim Bruder klein', 'Keller Lehrerin Segel verboten', 'rennt erreichen Ben', 'Papa Salz sie', 'aufwachten Äste Aufgabe', 'Nina Kapitänin Idee nass', 'Kühe Ziegen fragt', 'Noah gehst er', 'Frei Bäcker Zopf klein', 'Ziel arbeiten Ali', 'scheint Bruno böse', 'Schiff Brief ihn', 'Oma Bretter lacht', 'Mimi Katze hoch froh', 'Leim Schnur Luca', 'fehlt Vogt Direktor dunkel', 'Lara Zeit heraus', 'fragen ist Eva Schaffnerin', 'hustet friert Tim', 'Spass planen Musik', 'Igel Tier Käfer wichtig'],
}
/** Nach diesem Wort hat Mia ein Komma zu viel gesetzt */
const ZU_VIEL = w('Pause Klasse Hund Montag aber meine winkt Als Brief Essen sondern Abend Röcke Hut ohne Schal aber Wald Karte dass Eis Velo sondern klingt')
/** Welche Regel gilt für das gefragte Komma? */
const REGELN: Record<string, RegExp> = { Aufzählung: / und | oder /, Gegensatz: /, (aber|sondern) /, Nebensatz: /^(Wenn|Als|Weil|Bevor) |, (weil|wenn|dass|bis|ob|obwohl) /, 'Gruppe mit «zu»': / zu \p{L}+/u, Anrede: /^(Mia|Opa|Nina|Lara|Emma|Noah|Tim|Ben|Jan|Sara|Lea|Mama|Papa), (?!mein)|, (Ben|Papa|Tim|Ali|Oma|Sara|Kinder|Mia)[?!.]$/, Einschub: /^((Rex|Tim|Mimi|Ben|Nina|Ali|Lara), (unser|mein|die|der)|(Der|Frau|Herr) \p{L}+, )|(Keller|Eva|Lara|Ben|Nina|Meier), (unsere|meine|der|einer|ein) /u }
const liste = (name: string): Aufgabe[] => kommaAufgaben(`komma7-${name.split('-')[0]}`).filter((a) => a.id.startsWith(`komma7-${name}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text

describe('Kommasetzung Level 7', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben, Auswahl immer mit vier Antworten und Rückmeldung', () => {
    expect(VORLAGEN).toHaveLength(4)
    for (const v of VORLAGEN) for (const s of [1, 2, 3]) {
      const x = liste(`${v.split('-')[1]}-${s}`)
      expect(x.length, `${v} ${s}`).toBe(24)
      expect(new Set(x.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size, `${v} ${s}`).toBe(24)
      for (const a of x) {
        expect(JSON.stringify([a.frage, a.spiel, a.antworten]), a.id).not.toMatch(/[*^]|\[[LBANZE]:|undefined/)
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else { expect(new Set(a.antworten.map((y) => y.text)).size, a.id).toBe(4); a.antworten.forEach((y, i) => { if (i !== a.richtig) expect(y.feedback, `${a.id} ${y.text}`).toBeTruthy() }) }
      }
    }
  })

  it('Sätze und Körbe passen genau zu einer Regel', () => {
    const passt = (satz: string) => Object.keys(REGELN).filter((r) => REGELN[r].test(satz))
    for (const a of liste('warum-1')) { const r = passt(a.frage.match(/^«(.+?)» Warum/)![1]); expect(r, a.frage).toHaveLength(1); expect(loesung(a), a.id).toContain(r[0]) }
    for (const a of liste('warum-2')) {
      const s = spiel(a, 'sKoerbe')
      expect([new Set(s.koerbe).size, new Set(s.karten).size, new Set(s.richtig).size], a.id).toEqual([3, 5, 3])
      s.karten.forEach((k, i) => expect(passt(k), k).toEqual([s.koerbe[s.richtig[i]]]))
    }
    for (const a of liste('regel-1')) for (const y of a.antworten) { const r = passt(y.text); expect(r, y.text).toHaveLength(1); expect(a.frage.includes(r[0]), `${a.id} ${y.text}`).toBe(y.text === loesung(a)) }
  })

  it('Zwei Regeln in einem Satz: Die Antwort passt zum gefragten Komma', () => {
    liste('warum-3').forEach((a) => expect(loesung(a), a.id).toMatch(/^Es trennt /))
    /* Steht direkt nach dem gefragten Wort ein Erkennungswort, muss die Regel dazu stimmen */
    for (const a of liste('warum-3')) {
      const [, satz, wort] = a.frage.match(/^«(.+)» Warum steht nach «(.+)» ein Komma\?$/)!, danach = satz.slice(satz.indexOf(`${wort},`) + wort.length + 2)
      const regel = /^(aber|sondern) /.test(danach) ? 'Gegensatz' : /^(weil|wenn|dass|bis|wo) /.test(danach) ? 'Nebensatz' : /^(um|ohne|statt|in der|mit mir|vom|hier) .*zu /.test(danach) ? 'Gruppe' : /^(unser|unsere|mein|ihr|die|der|ein) \p{L}+( Tier| Freund)?[,.]/u.test(danach) ? 'Einschub' : /^(Oma|Kinder)[.!]$/.test(danach) || satz.startsWith(`${wort},`) && !/^(Als|Weil|Wenn)/.test(satz) ? 'Anrede' : ''
      if (regel) expect(loesung(a), `${a.id} ${a.frage}`).toContain(regel)
      else expect(loesung(a), `${a.id} ${a.frage}`).toMatch(/Aufzählung|Nebensatz/)
    }
  })

  it('Teil antippen: Nur die ganze Wortgruppe zählt, jedes andere Wort bekommt einen Tipp', () => {
    for (const a of liste('regel-2')) {
      const s = spiel(a, 'sSatz'), gut = spielLoesungS(s)
      s.woerter.forEach((wort, k) => {
        const p = pruefeSpielS(s, gut.map((y, m) => (m === k ? (y ? '' : '4') : y)))
        if (gut.filter(Boolean).length > 1 || !gut[k]) { expect(p.richtig, `${a.id} ${wort}`).toBe(false); expect(p.rueck, `${a.id} ${wort}`).toBeTruthy() }
      })
    }
  })

  it('Texte: Kommas wie von Hand gesetzt, beim schweren Text braucht genau ein Satz keines', () => {
    for (const name of Object.keys(VOR_KOMMA)) liste(name).forEach((a, i) => {
      const s = spiel(a, 'sStriche'), gut = spielLoesungS(s)
      expect(s.richtig.map((k) => s.woerter[k]).join(' '), a.id).toBe(VOR_KOMMA[name][i])
      if (name !== 'text-3') expect(a.frage, a.id).toContain(['', '', 'zwei', 'drei', 'vier', 'fünf'][s.richtig.length])
      else expect(s.woerter.map((x, k) => x + (s.richtig.includes(k) ? ',' : '')).join(' ').split(/(?<=[.!?]) /).filter((x) => !x.includes(',')), a.id).toHaveLength(1)
      s.woerter.slice(0, -1).forEach((wort, k) => {
        if (s.neu?.includes(k + 1)) return
        const p = pruefeSpielS(s, gut.map((y, m) => (m === k ? (y ? '' : '1') : y)))
        expect(p.richtig, `${a.id} ${wort}`).toBe(false)
        expect(p.rueck, `${a.id} ${wort}`).toBeTruthy()
      })
    })
  })

  it('Mias Fehler: genau ein Komma zu viel, bei schwer fehlt dazu eines', () => {
    for (const n of [2, 3]) liste(`zuviel-${n}`).forEach((a, i) => {
      const s = spiel(a, 'sStriche'), start = spielStartS(s), gut = spielLoesungS(s), da = s.komma!.vorgabe!
      expect(da.filter((k) => !s.richtig.includes(k)).map((k) => s.woerter[k]), a.id).toEqual([ZU_VIEL[i]])
      expect(s.richtig.filter((k) => !da.includes(k)), a.id).toHaveLength(n - 2)
      expect(pruefeSpielS(s, start).richtig, a.id).toBe(false)
      expect(pruefeSpielS(s, start).rueck, a.id).toBeTruthy()
      if (n === 3) expect(pruefeSpielS(s, gut.map((x, k) => (da.includes(k) ? x : ''))).rueck, a.id).toMatch(/fehlt noch eines/)
    })
  })

  it('Sätze schreiben: Das Komma und der ganze Satz zählen', () => {
    for (const a of liste('regel-3')) {
      const s = spiel(a, 'sFall'), gut = s.richtig[0], p = (t: string) => pruefeSpielS(s, [t])
      for (const t of [gut, gut.toLowerCase(), gut.slice(0, -1)]) expect(p(t).richtig, `${a.id} ${t}`).toBe(true)
      for (const [t, tipp] of [[gut.replace(',', ''), /fehlt noch (ein Satzzeichen|eines)/], [`${gut.slice(0, -1)} banane`, /banane/], [gut.replace(/ \S+$/, ''), /fehlt noch ein Wort/]] as const) { expect(p(t).richtig, `${a.id} ${t}`).toBe(false); expect(p(t).rueck, `${a.id} ${t}`).toMatch(tipp) }
      expect(spielTextS(s, spielLoesungS(s)), a.id).toBe(gut)
      expect(a.frage, a.id).not.toContain(gut)
    }
  })

  it('jede Aufgabe hat eine Erklärung zum Mitmachen, jedes Bild beginnt dort, wo das letzte aufhörte', () => {
    for (const v of VORLAGEN) for (const a of kommaAufgaben(v)) {
      const karten = wortartenWeg(a)
      expect(karten.length, a.id).toBeGreaterThan(1)
      expect(karten.length, a.id).toBeLessThan(8)
      karten.forEach((k, i) => {
        expect(JSON.stringify(k), a.id).not.toContain('«undefined»')
        if (k.wahl) { expect(k.wahl, a.id).toContain(k.richtig); expect(new Set(k.wahl.map((x) => x.toLowerCase())).size, `${a.id} ${k.titel} ${k.wahl}`).toBe(k.wahl.length); expect(k.wahl.length, a.id).toBeGreaterThan(2); expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`) }
        const vor = i ? karten[i - 1].bild : undefined
        if (vor?.art === 'aufzaehlung' && k.bild?.art === 'aufzaehlung' && JSON.stringify(vor.woerter) === JSON.stringify(k.bild.woerter)) expect(k.bild.vor, `${a.id} ${i}`).toEqual(vor.nach)
      })
    }
  })
})
