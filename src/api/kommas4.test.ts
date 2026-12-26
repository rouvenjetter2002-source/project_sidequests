import { describe, expect, it } from 'vitest'
import { kommaAufgaben, KOMMA_VORLAGEN as ALLE } from './kommas'
import { pruefeSpielS, spielBereitS, spielLoesungS, spielStartS, spielTextS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

const VORLAGEN = ALLE.filter((v) => v.startsWith('komma4')), w = (t: string) => t.split(' ')
/** Von Hand aufgeschrieben, nicht aus dem Code übernommen: das Wort vor jedem Komma */
const VOR_KOMMA: Record<string, string[]> = {
  'nebensatz-1': w('Hause Bus hoffen weiter Tür Hände klingelt Mutter klatschten uns Helm faucht glaubt Zimmer flüstert arbeitet Spiel friert aus wartet prüft lächelt bellt weiss'),
  'nebensatz-2': w('ist hilfst ankamen ist beginnt ist wird ist hatte ist verträgt untergeht war schneit kommt springt kocht kommt verschlafe trocknet ist hatte mitkommt spielt'),
  'nebensatz-3': ['Buch suchst', 'Hund bellt', 'Frau winkt', 'gehen aufhört', 'ist war', 'Kuchen hat', 'blieb ausfiel', 'Schuhe stehen', 'Velo gehört', 'hat war', 'Film haben', 'rannten läutete', 'ruft ankommt', 'Mädchen sitzt', 'Brief kam', 'haben losfuhren', 'Jacke trägst', 'kocht kommen', 'Schlüssel hat', 'Haus steht', 'hat hatte', 'Lampe hängt', 'will regnet', 'Lehrer begleitet'],
  'wwort-1': w('nicht fragt erzählt versteht mir raten vergessen erklärt wissen bitte prüft sich überlegt genau zeigt nicht du auf ahnt gehört Plan uns bespricht sich'),
  'wwort-2': w('kommt hast heisst zuhört liegt weint hat ist beginnt löst läuft kostet gehört kocht findet kommt geht geht erzählt übernachten hat stillsteht übt gewinnt'),
}
/** Verben, die nach «als» oder «wie» stehen können: nur dann braucht es ein Komma */
const VERBEN = w('dachte hast habe mag haben wünsche aussieht ist glaubt steht hat sollte kann glauben wünscht hatten')
const mitVerb = (satz: string) => VERBEN.includes(satz.replace(/[.,]/g, '').split(/ (?:als|wie) /)[1].split(' ').at(-1)!)
const liste = (name: string): Aufgabe[] => kommaAufgaben(`komma4-${name.split('-')[0]}`).filter((a) => a.id.startsWith(`komma4-${name}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text

describe('Kommasetzung Level 4', () => {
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
    for (const name of [...Object.keys(VOR_KOMMA), 'vergleich-3']) liste(name).forEach((a, i) => {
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

  it('«als» und «wie»: ein Komma nur, wenn danach ein Verb steht', () => {
    for (const a of liste('vergleich-1')) expect(loesung(a).startsWith('Ja, vor'), a.id).toBe(mitVerb(/«(.*?)»/.exec(a.frage)![1]))
    for (const a of liste('vergleich-2')) {
      const s = spiel(a, 'sKoerbe')
      expect(new Set(s.karten).size, a.id).toBe(5)
      s.karten.forEach((k, i) => { expect(k, a.id).not.toContain(','); expect(mitVerb(k), `${a.id} ${k}`).toBe(s.richtig[i] === 0) })
    }
    for (const a of [...liste('vergleich-3'), ...liste('umbau-3')]) {
      const s = spiel(a, 'sStriche'), text = s.woerter.map((x, i) => x + (s.richtig.includes(i) ? ',' : '')).join(' ').split(/(?<=\.) /)
      for (const t of text) expect(/, (als|wie) /.test(t), `${a.id} ${t}`).toBe(mitVerb(t))
    }
    for (const a of liste('umbau-1')) a.antworten.forEach((y, i) => expect(mitVerb(y.text), `${a.id} ${y.text}`).toBe(i === a.richtig))
  })

  it('Mias Kommas: eines weg und eines dazu, jeder halbe Weg bekommt den passenden Tipp', () => {
    for (const a of liste('umbau-3')) {
      const s = spiel(a, 'sStriche'), start = spielStartS(s), gut = spielLoesungS(s), zuViel = s.komma!.vorgabe![0], fehlt = s.richtig[0]
      expect([s.komma!.vorgabe!.length, s.richtig.length], a.id).toEqual([1, 1])
      expect(spielBereitS(s, start), a.id).toBe(false)
      const p = (x: string[]) => pruefeSpielS(s, x)
      expect(p(gut).richtig, a.id).toBe(true)
      expect(p(start.map((x, i) => (i === zuViel ? '' : x))).rueck, a.id).toContain('fehlt noch eines')
      expect(p(start.map((x, i) => (i === fehlt ? '1' : x))).rueck, a.id).toContain('noch zu viel')
      expect(p(gut.map((x, i) => (i === fehlt + 1 ? '1' : x))).rueck, a.id).toContain('dazugesetzt')
    }
  })

  it('Sätze aufschreiben: Das Komma und die Stellung des Verbs zählen', () => {
    for (const a of [...liste('wwort-3'), ...liste('umbau-2')]) {
      const s = spiel(a, 'sFall'), gut = s.richtig[0], p = (t: string) => pruefeSpielS(s, [t])
      expect(gut.match(/,/g), a.id).toHaveLength(1)
      for (const t of [gut, gut.toLowerCase(), gut.slice(0, -1)]) expect(p(t).richtig, `${a.id} ${t}`).toBe(true)
      for (const [t, tipp] of [[gut.replace(',', ''), /fehlt noch ein Satzzeichen/], [`${gut.slice(0, -1)} banane`, /banane/], [gut.replace(/ \S+$/, ''), /fehlt noch ein Wort/]] as const) { expect(p(t).richtig, `${a.id} ${t}`).toBe(false); expect(p(t).rueck, `${a.id} ${t}`).toMatch(tipp) }
      expect(spielTextS(s, spielLoesungS(s)), a.id).toBe(gut)
      expect(a.frage, a.id).not.toContain(gut)
    }
    for (const a of liste('wwort-3')) {
      /* Die Frage selbst als Nebensatz stehen lassen ist der häufigste Fehler */
      const s = spiel(a, 'sFall'), [, frage, anfang] = /«(.*?)\?».*«(.*?)»/.exec(a.frage)!, t = `${anfang}, ${frage}.`
      if (t.toLowerCase() !== s.richtig[0].toLowerCase()) expect(pruefeSpielS(s, [t]).rueck, a.id).toContain('Reihenfolge')
      expect([...frage.toLowerCase().split(' '), ...anfang.toLowerCase().split(' ')].sort(), a.id).toEqual(s.richtig[0].toLowerCase().replace(/[.,?]/g, '').split(' ').sort())
    }
  })

  it('jede Aufgabe hat eine Erklärung zum Mitmachen, jedes Bild beginnt dort, wo das letzte aufhörte', () => {
    for (const v of VORLAGEN) for (const a of kommaAufgaben(v)) {
      const karten = wortartenWeg(a)
      expect(karten.length, a.id).toBeGreaterThan(1)
      expect(karten.length, a.id).toBeLessThan(6)
      karten.forEach((k, i) => {
        if (k.wahl) { expect(k.wahl, a.id).toContain(k.richtig); expect(new Set(k.wahl.map((x) => x.toLowerCase())).size, `${a.id} ${k.titel} ${k.wahl}`).toBe(k.wahl.length); expect(k.wahl.length, a.id).toBeGreaterThan(2); expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`) }
        const vor = i ? karten[i - 1].bild : undefined
        if (vor?.art === 'aufzaehlung' && k.bild?.art === 'aufzaehlung' && JSON.stringify(vor.woerter) === JSON.stringify(k.bild.woerter)) expect(k.bild.vor, `${a.id} ${i}`).toEqual(vor.nach)
      })
    }
  })
})
