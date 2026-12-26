import { describe, expect, it } from 'vitest'
import { kommaAufgaben, KOMMA_VORLAGEN as ALLE } from './kommas'
import { pruefeSpielS, spielBereitS, spielLoesungS, spielStartS, spielTextS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

const KOMMA_VORLAGEN = ALLE.filter((v) => v.startsWith('komma1'))
const w = (t: string) => t.split(' ')
/** Von Hand aufgeschrieben, nicht aus dem Code übernommen: das Wort vor jedem Komma */
const VOR_KOMMA: Record<string, string[]> = {
  'setzen-1': w('Brot Löwen Äpfel klein singen Müesli Tim Nägel nass Kuchen Bus Sonne Kühe Deutsch blau Socken isst Reis Tannen rot Nina Rosen Gold heute'),
  'setzen-2': ['Affen Löwen', 'Zelt Seil', 'Würste Salat Brot', 'gross stark', 'Ben Mia', 'bellt knurrt', 'Montag Dienstag', 'Geigen Flöten', 'Velos Uhren Radios', 'heiss salzig', 'Eier Honig', 'Hut Stab', 'Frösche Enten', 'liest malt', 'dunkel kalt', 'Bern Thun Spiez', 'Zwiebeln Karotten', 'Steine Münzen', 'Hunde Katzen', 'rennen klettern werfen', 'Mütze Schal', 'rot blau gelb', 'Spanien Italien', 'Nägel Farbe'],
  'setzen-3': ['Mia Saft', 'Hunde Futter', 'schwimmen Lea', 'Koch Suppe', 'Montag Sara', 'Socken Rot', 'Herbst Kürbis', 'Nina müde', 'Hitze Pflanzen', 'Clowns Bern', 'Regen glatt', 'Mehl Milch', 'Geigen laut', 'Pilze Oma', 'Kisten Äpfel', 'Haare Küche', 'Lea singen', 'Handball Lea', 'Genf Tee', 'Schwerter Eisen', 'Füchse Mäuse', 'Briefe Freunde', 'kochen Sonne', 'Flügeln grün'],
  'und-2': ['Haie Rochen', 'Kinder', 'alt müde', 'Ben Lea', 'Brot Käse', 'Affen', 'schleicht lauert', 'Hammer Zange', 'Wiesen Felder', 'stark', 'Kürbisse Karotten', 'Prinzen Ritter', 'Gitarre Bass', 'Mützen', 'Tee Kaffee', 'Ringe Uhren', 'rutschen schaukeln', 'Tiger', 'klein schattig', 'Segelboote Fähren', 'Rosen', 'Mehl Hefe', 'Olten Aarau', 'Pop Rock'],
  'und-3': ['Äpfel', 'Brot', 'gross', 'Nina', 'Tiger', 'Leim', 'stolpern', 'Milch', 'Hut', 'Bücher', 'Bern', 'Rehe', 'Stifte', 'Suppe', 'breit', 'Comics', 'Ziegen', 'Tanten', 'kurz', 'Glace', 'Chur', 'Kröten', 'laut', 'Jan'],
}
const FEHLEN: Record<string, number[]> = {
  1: [1, 0, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2],
  2: [0, 2, 3, 0, 3, 0, 2, 0, 1, 3, 0, 2, 0, 3, 0, 1, 3, 0, 2, 0, 1, 3, 0, 2],
  3: [1, 3, 0, 2, 2, 0, 4, 1, 2, 1, 3, 0, 2, 1, 0, 3, 4, 0, 1, 1, 2, 1, 2, 2],
}
const liste = (name: string): Aufgabe[] => kommaAufgaben(`komma1-${name.split('-')[0]}`).filter((a) => a.id.startsWith(`komma1-${name}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text
/** Kein Komma vor oder nach einem Bindewort */
const SAUBER = /, (und|oder|sowie|noch|als auch)\b|\b(und|oder|sowie|noch|auch),/

describe('Kommasetzung Level 1', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben, Auswahl immer mit vier Antworten', () => {
    expect(KOMMA_VORLAGEN).toHaveLength(4)
    for (const v of KOMMA_VORLAGEN) for (const s of [1, 2, 3]) {
      const x = liste(`${v.split('-')[1]}-${s}`)
      expect(x.length, `${v} ${s}`).toBe(24)
      expect(new Set(x.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size).toBe(24)
      for (const a of x) {
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else expect(new Set(a.antworten.map((y) => y.text)).size, a.id).toBe(4)
        expect(loesung(a), a.id).not.toMatch(SAUBER)
      }
    }
  })

  it('Die Kommas stehen dort, wo sie von Hand gesetzt wurden', () => {
    for (const [name, soll] of Object.entries(VOR_KOMMA)) liste(name).forEach((a, i) => {
      const s = spiel(a, 'sStriche')
      expect(s.richtig.map((k) => s.woerter[k]).join(' '), a.id).toBe(soll[i])
    })
  })

  it('Jedes falsche Komma bekommt einen Tipp, ein fehlendes auch', () => {
    for (const name of ['setzen-1', 'setzen-2', 'setzen-3', 'und-3']) for (const a of liste(name)) {
      const s = spiel(a, 'sStriche'), gut = spielLoesungS(s)
      s.woerter.slice(0, -1).forEach((wort, k) => {
        if (s.neu?.includes(k + 1)) return
        const p = pruefeSpielS(s, gut.map((y, m) => (m === k ? (y ? '' : '1') : y)))
        expect(p.richtig, `${a.id} ${wort}`).toBe(false)
        expect(p.rueck, `${a.id} ${wort}`).toBeTruthy()
      })
    }
  })

  it('Fehlende Kommas zählen: Zahl von Hand, auch als Wort, jede andere Zahl bekommt einen Tipp', () => {
    for (const s of [1, 2, 3]) liste(`anzahl-${s}`).forEach((a, i) => {
      const x = spiel(a, 'sFall'), n = FEHLEN[s][i]
      expect(x.richtig, a.id).toEqual([String(n)])
      expect(x.satz, a.id).not.toContain(',')
      expect(pruefeSpielS(x, [['keine', 'eins', 'zwei', 'drei', 'vier'][n]]).richtig, a.id).toBe(true)
      for (let z = 0; z < 9; z++) if (z !== n) { const p = pruefeSpielS(x, [String(z)]); expect(p.richtig).toBe(false); expect(p.rueck, a.id).toBeTruthy(); expect(p.rueck, a.id).not.toMatch(new RegExp(`\\b${n}\\b`)) }
    })
  })

  it('Mia: Genau ein Komma ist zu viel. Ein richtiges wegnehmen verrät nicht, welches falsch ist', () => {
    for (const a of liste('und-2')) {
      const s = spiel(a, 'sStriche'), start = spielStartS(s), da = s.komma!.vorgabe!, falsch = da.filter((k) => !s.richtig.includes(k))
      expect(falsch, a.id).toHaveLength(1)
      expect(s.richtig.every((k) => da.includes(k)), a.id).toBe(true)
      expect(spielBereitS(s, start), a.id).toBe(false)
      expect(pruefeSpielS(s, start.map((x, i) => (i === falsch[0] ? '' : x))).richtig, a.id).toBe(true)
      for (const k of s.richtig) { const p = pruefeSpielS(s, start.map((x, i) => (i === k ? '' : x))); expect(p.richtig).toBe(false); expect(p.rueck, a.id).toMatch(/war richtig/); expect(p.marken.every((m) => !m), a.id).toBe(true) }
      const dazu = start.findIndex((x) => !x), p = pruefeSpielS(s, start.map((x, i) => (i === falsch[0] ? '' : i === dazu ? '1' : x)))
      expect(p.richtig, a.id).toBe(false); expect(p.marken[dazu]).toBe('fast')
    }
  })

  it('Karten legen: beide Reihenfolgen zählen, die überzählige Karte bekommt einen Tipp', () => {
    for (const a of liste('schreiben-1')) {
      const s = spiel(a, 'sPlan')
      expect(new Set(s.karten).size, a.id).toBe(5)
      const [erst, zweit, binde, dritt] = loesung(a).replace('.', '').split(' ').slice(-4), extra = s.karten.find((k) => ![erst, zweit, binde, dritt].includes(k))!
      const lege = (l: string[]) => s.karten.map((k) => { const f = l.indexOf(k); return f < 0 ? '' : String(f) })
      expect([`${zweit},`, `${binde},`], a.id).toContain(extra)
      expect(pruefeSpielS(s, lege([erst, zweit, binde, dritt])).richtig, a.id).toBe(true)
      expect(pruefeSpielS(s, lege([erst, dritt, binde, zweit])).richtig, a.id).toBe(true)
      for (const e of [extra === `${binde},` ? [erst, zweit, extra, dritt] : [erst, extra, binde, dritt], [zweit, erst, binde, dritt], [erst, zweit, dritt, binde]].map(lege)) { const p = pruefeSpielS(s, e); expect(p.richtig, a.id).toBe(false); expect(p.rueck, a.id).toBeTruthy() }
    }
  })

  it('Aufzählung schreiben: jede Reihenfolge zählt, jeder Kommafehler bekommt den passenden Tipp', () => {
    for (const name of ['schreiben-2', 'schreiben-3']) for (const a of liste(name)) {
      const s = spiel(a, 'sFall'), u = s.umstellen!, { teile, binde } = u.aufzaehlung!, p = (t: string) => pruefeSpielS(s, [t]), satz = (l: string[]) => `${l.slice(0, -1).join(', ')} ${binde} ${l.at(-1)}`
      const gut = satz(teile), ohne = [...teile.slice(0, -1)], letzt = teile.at(-1)!
      for (const t of [gut, `${gut}.`, satz([...teile].reverse()), gut.replace(/, /g, ' , '), `${u.vorn} ${gut}${u.hinten ? ` ${u.hinten}` : ''}.`]) expect(p(t).richtig, `${a.id} ${t} ${p(t).rueck}`).toBe(true)
      for (const [t, tipp] of [[`${ohne.join(', ')}, ${binde} ${letzt}`, /Komma zu viel/], [`${ohne.join(', ')} ${binde}, ${letzt}`, /Komma zu viel/], [`${ohne.join(' ')} ${binde} ${letzt}`, /gar nichts/], [teile.join(', '), /Verbinde/], [teile.join(` ${binde} `), /nur einmal/], [satz(teile.slice(1)), /fehlt/], [`${gut},`, /letzten Wort/], [`${gut} Banane`, /banane/], [satz([teile[0], ...teile]), /doppelt/]] as [string, RegExp][]) {
        const x = p(t); expect(x.richtig, `${a.id} ${t}`).toBe(false); expect(x.rueck, `${a.id} ${t}`).toMatch(tipp); expect(x.rueck).not.toContain(gut)
      }
      expect(spielTextS(s, spielLoesungS(s)), a.id).toContain(gut)
    }
  })

  it('jede Aufgabe hat eine Erklärung zum Mitmachen, jedes Bild beginnt dort, wo das letzte aufhörte', () => {
    for (const v of KOMMA_VORLAGEN) for (const a of kommaAufgaben(v)) {
      const karten = wortartenWeg(a)
      expect(karten.length, a.id).toBeGreaterThan(1)
      karten.forEach((k, i) => {
        if (k.wahl) { expect(k.wahl, a.id).toContain(k.richtig); expect(k.wahl.length, `${a.id} ${k.titel}`).toBeGreaterThan(1); expect(new Set(k.wahl).size, `${a.id} ${k.titel} ${k.wahl}`).toBe(k.wahl.length); expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`) }
        const vor = i ? karten[i - 1].bild : undefined
        if (vor?.art === 'aufzaehlung' && k.bild?.art === 'aufzaehlung' && JSON.stringify(vor.woerter) === JSON.stringify(k.bild.woerter)) expect(k.bild.vor, `${a.id} ${i}`).toEqual(vor.nach)
      })
    }
  })
})
