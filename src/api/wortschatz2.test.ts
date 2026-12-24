import { describe, expect, it } from 'vitest'
import { pruefeSpielS, spielLoesungS, spielTextS, type SpracheSpiel } from './spracheSpiel'
import { wortschatzAufgaben } from './wortschatz'
import { wortartenWeg } from './wortarten'

type Fall = Extract<SpracheSpiel, { art: 'sFall' }>
type Koerbe = Extract<SpracheSpiel, { art: 'sKoerbe' }>
type Satz = Extract<SpracheSpiel, { art: 'sSatz' }>
const VORLAGEN = ['wortschatz2-bausteine', 'wortschatz2-probe', 'wortschatz2-vorsilbe', 'wortschatz2-nachsilbe']
const [MALEN, PROBE, VORSILBE, NACHSILBE] = VORLAGEN
const von = (v: string, s: number) => wortschatzAufgaben(v).filter((a) => a.schwierigkeit === s)

/* Von Hand, unabhängig vom Code */
const VORSILBEN = ['be', 'ent', 'er', 'miss', 'un', 'ver', 'zer']
const NACHSILBEN = ['ung', 'heit', 'keit', 'schaft', 'lich', 'ig', 'isch', 'bar', 'los']
/** Mit Vorsilbe: Das Wort ohne sie gibt es auch */
const RESTE = new Set('suchen stellen achten gleiten wachen handeln halten rühren treten siegen nutzen sitzen strafen decken wundern lauschen kennen leben reichen setzen fahren blicken füllen wachen klar fair gern echt reif sicher gesund bequem wichtig möglich schuldig höflich glück wetter kraut sinn fall ruhe genau praktisch pünktlich vorsichtig wahr recht zahlen kommen stehen lassen trinken bieten platzen trauen geduld ordnung werfen grüssen sprechen schrecken führen laufen legen bessern heimlich laden wärmen passen folgen fragen'.split(' '))
/** Eine Lücke: die fertigen Wörter */
const FERTIG = [
  '', 'verlaufen entlaufen besuchen versuchen zerreissen versalzen verfolgt entdeckt erzählen bezahlen bekleben entspannen zerstört verraten erraten beladen entladen verkauft verschlafen erkannt verteilt zerteilen entkommen bekommen',
  'zerbrochen verschrieben berühren verstanden zerplatzt entdeckt verpasst belohnen erfunden vertippt misstraue vertraue missraten bestellen verkleidet versteckt zerschneide beantworten ertrunken entfernt verbrannt zerrissen verwechselt zerschlagen',
  'entkommen,erkannt besuchen,verpasst zerbissen,versteckt erraten,verraten verkauft,bestellt zerstört,verbrannt verlaufen,entdeckt vertraut,belogen zerschlagen,bezahlen verschlafen,verpasst entdeckt,beschrieben erzählt,verstanden missraten,bestellen entlaufen,erkannt zerrissen,versteckt beladen,entladen verbunden,erklärt verzaubert,zerrissen verkleidet,erkannt verzählt,bekommen entkommen,versteckt zerbrochen,verstecken verstanden,verrechnet verfolgt,entkommen',
].map((t) => t.split(' '))
const NOMEN = [
  '', 'Freiheit Mischung Ehrlichkeit Schönheit Feindschaft Prüfung Höflichkeit Frechheit Übung Echtheit Pünktlichkeit Meisterschaft Lösung Faulheit Traurigkeit Warnung Dummheit Partnerschaft Fröhlichkeit Öffnung Klarheit Übelkeit Blindheit Verwandtschaft',
  'Zeichnung Krankheit Wohnung Dunkelheit Rechnung Sauberkeit Impfung Landung Tapferkeit Kreuzung Rettung Dankbarkeit Heizung Überraschung Klugheit Bedeutung Entschuldigung Sicherheit Einladung Erkältung Einsamkeit Ernährung Erinnerung Bewegung',
  'ängstlich sonnig farbig salzig glücklich staubig gefährlich durstig neidisch natürlich ruhig fehlerlos kräftig sportlich pünktlich rostig hilflos steinig künstlich fleissig jährlich giftig herbstlich vorsichtig',
].map((t) => t.split(' '))

describe('Wortschatz und Wortbildung, Level 2', () => {
  it('hat vier Vorlagen mit je 24 verschiedenen Aufgaben pro Schwierigkeit', () => {
    for (const v of VORLAGEN) for (const s of [1, 2, 3]) {
      const l = von(v, s)
      expect(l, `${v} ${s}`).toHaveLength(24)
      expect(new Set(l.map((a) => { const sp = a.spiel; return !sp ? a.frage + a.antworten![0].text : sp.art === 'sKoerbe' ? [...sp.karten].sort().join() : sp.art === 'sSatz' ? sp.woerter.join('') : (sp as Fall).satz })).size, `${v} ${s}`).toBe(24)
    }
  })
  it('Bausteine: Vorsilbe, Stamm und Nachsilbe stehen in dieser Reihenfolge und sind echte Bausteine', () => {
    for (const s of [1, 2, 3]) for (const a of von(MALEN, s)) {
      const sp = a.spiel as Satz, teil = (f: string) => sp.woerter.filter((_, i) => sp.richtig[i] === f).join('').toLowerCase()
      expect(sp.richtig.filter((x, i, l) => x !== l[i - 1]).join('-'), a.id).toBe(['', '17-18-', '18-19', '17-18-19'][s])
      if (s !== 2) expect(VORSILBEN).toContain(teil('17'))
      if (s !== 1) expect(NACHSILBEN).toContain(teil('19'))
      if (s === 3) expect(sp.woerter.length, a.id).toBeLessThanOrEqual(13)
      expect(teil('18').length).toBeGreaterThan(2)
      expect(spielTextS(sp, sp.richtig), a.id).toContain(sp.woerter.filter((_, i) => sp.richtig[i] === '18').join(''))
    }
  })
  it('Bausteine: jeder Fehler bekommt seinen eigenen Tipp', () => {
    const sp = von(MALEN, 3).find((a) => (a.spiel as Satz).woerter.join('') === 'unruhig')!.spiel as Satz, tipp = (t: string) => pruefeSpielS(sp, [...t].map((c) => ({ v: '17', s: '18', n: '19' })[c] ?? '')).rueck
    expect(tipp('vvsssnn')).toBe('')
    expect(tipp('vvvssnn')).toContain('Die Vorsilbe ist zu lang')
    expect(tipp('vssssnn')).toContain('Prüfe den Anfang')
    expect(tipp('vvssssn')).toContain('Prüfe den Schluss')
    expect(tipp('vvssnnn')).toContain('Die Nachsilbe ist zu lang')
    expect(tipp('nnsssvv')).toContain('Die Vorsilbe steht am Anfang')
    expect(tipp('vvsss--')).toContain('Male jeden Buchstaben')
  })
  it('Vorsilbe oder nicht: Nur beim richtigen Wort bleibt ein Wort übrig', () => {
    const rest = (w: string) => w.toLowerCase().replace(/^(be|ent|er|miss|un|ver|zer)/, '')
    for (const s of [1, 2]) for (const a of von(PROBE, s)) {
      expect(a.antworten!.map((x) => RESTE.has(rest(x.text))), `${a.id} ${a.antworten!.map((x) => x.text)}`).toEqual([true, false, false, false])
      const klein = (t: string) => t[0] === t[0].toLowerCase()
      if (klein(a.antworten![0].text)) expect(a.antworten!.slice(1).some((x) => klein(x.text)), a.id).toBe(true)
    }
    for (const a of von(PROBE, 3)) { const sp = a.spiel as Koerbe; sp.karten.forEach((w, i) => expect(RESTE.has(rest(w)), w).toBe(sp.richtig[i] === 0)); expect(new Set(sp.richtig).size).toBe(2) }
  })
  it('Vorsilbe einsetzen: Es entsteht das erwartete Wort, mit und ohne Strich', () => {
    von(VORSILBE, 1).forEach((a, i) => { const form = /…\u2060([a-zäöü]+)/.exec(a.frage)![1]; expect(a.antworten![0].text + form).toBe(FERTIG[1][i]); expect(a.antworten).toHaveLength(4) })
    for (const s of [2, 3]) von(VORSILBE, s).forEach((a, i) => {
      const sp = a.spiel as Fall, formen = [...sp.satz.matchAll(/□([a-zäöü]+)/g)].map((m) => m[1])
      expect(formen.map((f, k) => sp.richtig[k] + f).join()).toBe(FERTIG[s][i])
      expect(pruefeSpielS(sp, sp.richtig.map((x) => `${x}-`)).richtig, a.id).toBe(true)
      expect(pruefeSpielS(sp, formen.map((f, k) => sp.richtig[k] + f)).rueck, a.id).toContain('nur die Vorsilbe')
      for (const v of ['be', 'ent', 'er', 'miss', 'ver', 'zer']) expect(pruefeSpielS(sp, sp.richtig.map((x, k) => (k ? x : v))).richtig, a.id).toBe(v === sp.richtig[0])
    })
  })
  it('Nachsilbe anhängen: Wort stimmt, gross und klein zählt, andere passende Wörter gelten', () => {
    von(NACHSILBE, 1).forEach((a, i) => { expect(/die ([A-ZÄÖÜ]\p{L}+)…/u.exec(a.frage)![1] + a.antworten![0].text).toBe(NOMEN[1][i]); expect(a.antworten).toHaveLength(4) })
    for (const s of [2, 3]) von(NACHSILBE, s).forEach((a, i) => {
      const sp = a.spiel as Fall, w = NOMEN[s][i], falschGross = s === 2 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1)
      expect(sp.richtig[0]).toBe(w)
      expect(pruefeSpielS(sp, [w]).richtig).toBe(true)
      expect(pruefeSpielS(sp, [falschGross]).rueck, a.id).toContain('gross oder klein')
      expect(pruefeSpielS(sp, [sp.satz.split(':')[0]]).richtig, a.id).toBe(false)
    })
    const farbe = von(NACHSILBE, 3)[2].spiel as Fall
    expect(pruefeSpielS(farbe, ['farbenfroh']).richtig).toBe(true)
    expect(pruefeSpielS(von(NACHSILBE, 3)[0].spiel as Fall, ['angstlich']).rueck).toContain('im Stamm')
    expect(pruefeSpielS(von(NACHSILBE, 2)[0].spiel as Fall, ['Zeichnenung']).rueck).toContain('nur der Stamm')
  })
  it('jede Lösung zählt als richtig, kein Tipp und kein Hinweis verrät sie', () => {
    for (const v of [VORSILBE, NACHSILBE]) for (const a of wortschatzAufgaben(v)) {
      const sp = a.spiel as Fall | undefined, lang = v === NACHSILBE ? (sp ? sp.richtig[0] : a.antworten![0].text) : ''
      if (sp) expect(pruefeSpielS(sp, spielLoesungS(sp)).richtig, a.id).toBe(true)
      const tipps = [...(sp ? [...Object.values(sp.verb![0]), ...sp.eigen!] : a.antworten!.slice(1).map((x) => x.feedback)), ...(sp ? a.hinweise! : [])]
      if (lang) for (const t of tipps) expect(t.toLowerCase().includes(lang.toLowerCase()), `${a.id}: ${t}`).toBe(false)
    }
  })
  it('Erklärungen: die richtige Wahl steht genau einmal da, alle Karten sind zum Mitmachen', () => {
    for (const v of VORLAGEN) for (const a of wortschatzAufgaben(v)) {
      const weg = wortartenWeg(a)!
      expect(weg.length, a.id).toBeGreaterThanOrEqual(3)
      for (const k of weg) if (k.wahl) { expect(k.wahl.filter((x) => x === k.richtig), `${a.id} ${k.titel}`).toHaveLength(1); expect(new Set(k.wahl).size, a.id).toBe(k.wahl.length) }
    }
  })
})
