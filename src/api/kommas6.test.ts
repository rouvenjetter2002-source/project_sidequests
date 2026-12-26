import { describe, expect, it } from 'vitest'
import { kommaAufgaben, KOMMA_VORLAGEN as ALLE } from './kommas'
import { pruefeSpielS, spielLoesungS, spielTextS, type SpracheSpiel } from './spracheSpiel'
import { wortartenWeg } from './wortarten'
import type { Aufgabe } from './types'

const VORLAGEN = ALLE.filter((v) => v.startsWith('komma6')), w = (t: string) => t.split(' ')
/** Von Hand aufgeschrieben, nicht aus dem Code übernommen: das Wort vor jedem Komma */
const VOR_KOMMA: Record<string, string[]> = {
  'trennen-1': w('Eva Frei Mimi Lara Noah Roth Tim Opa Säntis Aare Ben Rex Zopf Keller Specht Nina Meier Bruno Sara Mila Jan Storch Emma Luca'),
  'trennen-2': ['Keller Lehrerin', 'Rex Tim', 'Lea Freundin', 'Rhein Fluss', 'Vogt Direktor', 'Opa Bastler', 'Biene Tier', 'Nico Cousin', 'Berger Ärztin', 'Zürich Schweiz', 'Ali Nina', 'Ananas Frucht', 'Emma Mädchen', 'Blauwal Welt', 'Sara Klassensprecherin', 'Meier Nachbar', 'Mimi Katze', 'Ben Torhüter', 'Gotthard Pass', 'Eva Mama', 'Jan Schwimmer', 'Alphorn Instrument', 'Mia Jüngste', 'Fuchs Tier'],
  'trennen-3': ['Keller Lehrerin Frei', 'Tim Bruder Rex', 'Lea Cousine Opa', 'Ali Torhüter Ben', 'Mimi Katze Pip', 'Nina Sängerin Jan', 'Emma Mädchen Säntis', 'Vogt Direktor Roth', 'Sara Reporterin Noah', 'Oma Köchin Älplermagronen', 'Papa Fan Lara', 'Nico Zauberer Bruno', 'Berger Ärztin Luca', 'Fuchs Tier Raben', 'Mia Nachbarin Bellinzona', 'Jan Gärtner Lavendel', 'Lea Forscherin Blauwal', 'Tim Junge Meier Nachbarin', 'Ali Freund Rex Hund', 'Nina Schwester Ben Freund', 'Frei Hauswart Emma Tochter', 'Opa Erfinder Sara Enkelin', 'Roth Trainerin Noah Kapitän', 'Lara Detektivin Bello Hund'],
  'zusatz-1': w('Früchte Dinge morgen Blumen etwas oft Tiere Samstag Musik Ziel Gewürze Vögel heute Insekten Lösung Geschichten Getränke Tag alles Grund allen Instrumente Sonntag Kuchen'),
  'zusatz-2': ['Kinder kleinen', 'Tiere Igel', 'Morgen Uhr', 'Süsses Schokolade', 'Kind Lea', 'Gemüse Brokkoli', 'Sportarten Boxen', 'Heute Schule', 'Garten Rosenbeet', 'Person Hauswart', 'Eltern Papa', 'Länder Island', 'Freitag Pause', 'Filme stummen', 'Fach Turnen', 'Winter Januar', 'Wörter Rhythmus', 'Mittwoch Nachmittag', 'Zuschauer Fans', 'Kinder Jan', 'Essen Nachtisch', 'Menschen Piloten', 'Sonntag Morgen', 'Schluss Seite'],
}
/** Diese Wörter erklärt der Einschub in «Wo passt der Einschub?» */
const PASST = w('Gorilla Papa Giraffe Mia Mangos Keller Bodensee Frei Eule Mars Jan Geige Säntis Oma Kajak Vogt Mammut Eva Forelle Zürich Nico Olive Berger Velo')
const EINSCHUB = 'unsere Lehrerin/unser alter Hund/mein kleiner Bruder/meiner Tante/ein hoher Berg/mein bester Freund/der Hauswart/die Schwester von Tim/ein langer Fluss/die neue Trainerin/die Katze von Oma/ein junger Zauberer/ein altes Instrument/die jüngste Läuferin/unser Nachbar/der grösste Spieler/ein Tier mit langem Hals/einer guten Köchin/ein mutiger Junge/die Ärztin/eine gelbe Blume/den Fahrer/meine Cousine/der Direktor'.split('/')
const liste = (name: string): Aufgabe[] => kommaAufgaben(`komma6-${name.split('-')[0]}`).filter((a) => a.id.startsWith(`komma6-${name}-`))
const spiel = <A extends SpracheSpiel['art']>(a: Aufgabe, art: A) => { const s = a.spiel as SpracheSpiel; if (s?.art !== art) throw new Error(a.id); return s as Extract<SpracheSpiel, { art: A }> }
const loesung = (a: Aufgabe) => a.antworten[a.richtig].text

describe('Kommasetzung Level 6', () => {
  it('jeder Typ hat pro Schwierigkeit 24 verschiedene Aufgaben, Auswahl immer mit vier Antworten und Rückmeldung', () => {
    expect(VORLAGEN).toHaveLength(4)
    for (const v of VORLAGEN) for (const s of [1, 2, 3]) {
      const x = liste(`${v.split('-')[1]}-${s}`)
      expect(x.length, `${v} ${s}`).toBe(24)
      expect(new Set(x.map((a) => a.frage + JSON.stringify(a.spiel ?? a.antworten))).size).toBe(24)
      for (const a of x) {
        expect(JSON.stringify([a.frage, a.spiel, a.antworten]), a.id).not.toMatch(/[{}<>*|]\p{L}|\p{L}[<>*|]|\[\p{L}+[ \]]/u)
        if (a.spiel) expect(pruefeSpielS(a.spiel as SpracheSpiel, spielLoesungS(a.spiel as SpracheSpiel)).richtig, a.id).toBe(true)
        else { expect(new Set(a.antworten.map((y) => y.text)).size, a.id).toBe(4); a.antworten.forEach((y, i) => { if (i !== a.richtig) expect(y.feedback, `${a.id} ${y.text}`).toBeTruthy() }) }
      }
    }
  })

  it('Einschub antippen: genau der von Hand notierte Teil, jedes andere Wort bekommt einen Tipp', () => {
    liste('finden-1').forEach((a, i) => {
      const s = spiel(a, 'sSatz'), gut = spielLoesungS(s)
      expect(s.woerter.filter((_, k) => gut[k]).join(' ').replace(/[.,]/g, ''), a.id).toBe(EINSCHUB[i])
      s.woerter.forEach((wort, k) => {
        const p = pruefeSpielS(s, gut.map((y, m) => (m === k ? (y ? '' : '4') : y)))
        expect(p.richtig, `${a.id} ${wort}`).toBe(false)
        expect(p.rueck, `${a.id} ${wort}`).toBeTruthy()
      })
    })
  })

  it('Einschub weglassen und einfügen', () => {
    for (const a of liste('finden-2')) {
      const satz = a.frage.match(/«(.+?)»/)![1]
      expect(loesung(a), a.id).toBe(satz.replace(/, .+?,/, ''))
    }
    liste('finden-3').forEach((a, i) => {
      expect(loesung(a).match(/([\p{L}]+),/u)![1], a.id).toBe(PASST[i])
      for (const y of a.antworten) expect(y.text.match(/,/g)!.length, `${a.id} ${y.text}`).toBe(/, [^,]+\.$/.test(y.text) && !/,.*,/.test(y.text) ? 1 : 2)
    })
  })

  it('Die Kommas stehen dort, wo sie von Hand gesetzt wurden, jedes falsche und jedes fehlende bekommt einen Tipp', () => {
    for (const name of [...Object.keys(VOR_KOMMA), 'zusatz-3']) liste(name).forEach((a, i) => {
      const s = spiel(a, 'sStriche'), gut = spielLoesungS(s)
      if (VOR_KOMMA[name]) expect(s.richtig.map((k) => s.woerter[k]).join(' '), a.id).toBe(VOR_KOMMA[name][i])
      expect(a.frage, a.id).toContain(['', 'das fehlende Komma', 'die zwei fehlenden', 'die drei fehlenden', 'die vier fehlenden'][s.richtig.length])
      s.woerter.slice(0, -1).forEach((wort, k) => {
        if (s.neu?.includes(k + 1)) return
        const p = pruefeSpielS(s, gut.map((y, m) => (m === k ? (y ? '' : '1') : y)))
        expect(p.richtig, `${a.id} ${wort}`).toBe(false)
        expect(p.rueck, `${a.id} ${wort}`).toBeTruthy()
      })
    })
  })

  it('Zwei Sätze: Nur der mit einem Zusatz bekommt Kommas, der andere wäre ohne den Teil nicht ganz', () => {
    for (const a of liste('zusatz-3')) {
      const s = spiel(a, 'sStriche'), text = s.woerter.map((x, i) => x + (s.richtig.includes(i) ? ',' : '')).join(' ').split(/(?<=\.) /)
      expect(text, a.id).toHaveLength(2)
      expect(text.filter((t) => t.includes(',')), a.id).toHaveLength(1)
      expect(text.find((t) => !t.includes(',')), a.id).toMatch(/^(\p{L}+ )+(hat|braucht|brauchen|war|wäre|ist) (vor allem|zum Beispiel|besonders|nämlich) (\p{L}+ ?)+\.$/u)
    }
  })

  it('Sätze schreiben: Das Komma, der ganze Zusatz und seine Stelle zählen', () => {
    for (const a of liste('schreiben-1')) expect(loesung(a), a.id).toMatch(/, (vor allem|zum Beispiel|besonders|nämlich|und zwar) [^,]+(, [^,]+)?\.$/)
    for (const a of [...liste('schreiben-2'), ...liste('schreiben-3')]) {
      const s = spiel(a, 'sFall'), gut = s.richtig[0], p = (t: string) => pruefeSpielS(s, [t])
      expect(gut.match(/,/g), a.id).toHaveLength(a.id.includes('-2-') ? 1 : 2)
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
        if (k.wahl) { expect(k.wahl, a.id).toContain(k.richtig); expect(new Set(k.wahl.map((x) => x.toLowerCase())).size, `${a.id} ${k.titel} ${k.wahl}`).toBe(k.wahl.length); expect(k.wahl.length, a.id).toBeGreaterThan(2); expect(k.tipp, a.id).not.toContain(`«${k.richtig}»`) }
        const vor = i ? karten[i - 1].bild : undefined
        if (vor?.art === 'aufzaehlung' && k.bild?.art === 'aufzaehlung' && JSON.stringify(vor.woerter) === JSON.stringify(k.bild.woerter)) expect(k.bild.vor, `${a.id} ${i}`).toEqual(vor.nach)
      })
    }
  })
})
