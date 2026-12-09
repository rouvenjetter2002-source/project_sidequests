import { describe, expect, it } from 'vitest'
import {
  BILDSTELLE,
  GRUPPEN,
  LUECKEN,
  MEHRFACH,
  REIHENFOLGE,
  STRAHL,
  VERBINDEN,
  WORT,
  aufzaehlung,
  gesuchterStrich,
  gruppeEntfernen,
  leererNeuEntwurf,
  mischeOrdnung,
  neuAusDb,
  neuFehler,
  neuZuDb,
  pruefeBildStelle,
  pruefeGruppen,
  pruefeLuecken,
  pruefeMehrfach,
  pruefeReihenfolge,
  pruefeStrahl,
  pruefeVerbinden,
  pruefeWort,
  teilstriche,
  zerlegeLuecken,
  NEUE_ARTEN,
} from './arten'

describe('Hilfen', () => {
  it('Aufzählung', () => {
    expect(aufzaehlung(['4'])).toBe('4')
    expect(aufzaehlung(['4', '10'])).toBe('4 und 10')
    expect(aufzaehlung(['a', 'b', 'c'])).toBe('a, b und c')
  })

  it('gemischte Reihenfolge ist nie die richtige', () => {
    for (let i = 0; i < 200; i++) expect(mischeOrdnung(3)).not.toEqual([0, 1, 2])
    expect(mischeOrdnung(4).sort()).toEqual([0, 1, 2, 3])
  })

  it('jede Art hat ein leeres Formular, das Fehler zeigt', () => {
    for (const art of NEUE_ARTEN) {
      const leer = leererNeuEntwurf(art)
      expect(leer.art).toBe(art)
      if (art !== 'bildstelle') expect(Object.keys(neuFehler(leer)).length, art).toBeGreaterThan(0)
    }
  })
})

describe('Wort', () => {
  const e = { loesung: 'Bern', auch: ['Berne'], gross: false, fehler: [{ wert: 'Zürich', text: 'Das ist die grösste Stadt.' }] }

  it('gültig, und Umwandlung hin und zurück', () => {
    expect(WORT.fehler(e)).toEqual({})
    expect(WORT.ausDb(WORT.zuDb(e))).toEqual(e)
  })

  it('Fehler im Formular', () => {
    expect(WORT.fehler(WORT.leer()).loesung).toBeDefined()
    expect(WORT.fehler({ ...e, auch: ['bern'] })['auch.0']).toContain('gibt es schon')
    expect(WORT.fehler({ ...e, fehler: [{ wert: 'BERNE', text: 'x' }] })['fehler.0']).toContain('schon richtig')
    expect(WORT.fehler({ ...e, fehler: [{ wert: 'Zug', text: ' ' }] })['fehler.0']).toContain('Satz')
    expect(WORT.fehler({ ...e, gross: true, fehler: [{ wert: 'BERN', text: 'x' }] })['fehler.0']).toBeUndefined()
  })

  it('Antwort: Gross/Klein egal, Leerzeichen egal, weitere Schreibweisen', () => {
    const d = WORT.zuDb(e)
    expect(pruefeWort(d, '  bern ').richtig).toBe(true)
    expect(pruefeWort(d, 'BERNE').richtig).toBe(true)
    expect(pruefeWort(d, 'Basel').rueck).toBe('Richtig ist: Bern.')
    expect(pruefeWort(d, 'zürich').rueck).toBe('Das ist die grösste Stadt. Richtig ist: Bern.')
  })

  it('mit «Gross/Klein muss stimmen» und Akzenten', () => {
    const d = WORT.zuDb({ ...e, gross: true })
    expect(pruefeWort(d, 'bern').richtig).toBe(false)
    expect(pruefeWort(WORT.zuDb({ ...WORT.leer(), loesung: 'été' }), 'ete').richtig).toBe(false)
  })
})

describe('Mehrfachauswahl', () => {
  const e = { antworten: ['4', '7', '10', '13'], richtig: [true, false, true, false], mischen: true, verraten: true }

  it('gültig und Umwandlung', () => {
    expect(MEHRFACH.fehler(e)).toEqual({})
    expect(MEHRFACH.zuDb(e).richtig).toEqual([0, 2])
    expect(MEHRFACH.ausDb(MEHRFACH.zuDb(e))).toEqual(e)
  })

  it('mindestens eine richtig, mindestens eine falsch, keine doppelten', () => {
    expect(MEHRFACH.fehler({ ...e, richtig: [false, false, false, false] }).richtig).toContain('mindestens eine richtige')
    expect(MEHRFACH.fehler({ ...e, richtig: [true, true, true, true] }).richtig).toContain('falsch')
    expect(MEHRFACH.fehler({ ...e, antworten: ['4', '4', '10', '13'] })['antwort.1']).toContain('gibt es schon')
  })

  it('nur genau die richtigen zählen', () => {
    const d = MEHRFACH.zuDb(e)
    expect(pruefeMehrfach(d, [2, 0]).richtig).toBe(true)
    expect(pruefeMehrfach(d, [0]).rueck).toBe('Richtig wäre: 4 und 10.')
    expect(pruefeMehrfach(d, [0, 1, 2]).richtig).toBe(false)
  })
})

describe('Lückentext', () => {
  const e = { text: 'Der [[Rhein]] fliesst durch [[Basel]].', modus: 'tippen' as const, ablenker: [], gross: false }

  it('Text in Teile und Wörter zerlegen', () => {
    expect(zerlegeLuecken(e.text)).toEqual({ teile: ['Der ', ' fliesst durch ', '.'], woerter: ['Rhein', 'Basel'] })
    expect(LUECKEN.ausDb(LUECKEN.zuDb(e)).text).toBe(e.text)
  })

  it('Fehler im Formular', () => {
    expect(LUECKEN.fehler(e)).toEqual({})
    expect(LUECKEN.fehler({ ...e, text: 'Kein Loch.' }).text).toContain('mindestens eine Lücke')
    expect(LUECKEN.fehler({ ...e, text: 'Der [[Rhein fliesst.' }).text).toContain('Klammer')
    expect(LUECKEN.fehler({ ...e, text: 'Der [[ ]] fliesst.' }).text).toContain('leer')
    expect(LUECKEN.fehler({ ...e, text: '[[a]][[b]][[c]][[d]][[e]]' }).text).toContain('Höchstens 4')
    expect(LUECKEN.fehler({ ...e, modus: 'waehlen', ablenker: ['rhein'] })['ablenker.0']).toContain('schon richtig')
    expect(LUECKEN.zuDb({ ...e, ablenker: ['Aare'] }).ablenker).toEqual([])
  })

  it('alle Lücken müssen stimmen', () => {
    const d = LUECKEN.zuDb(e)
    expect(pruefeLuecken(d, ['rhein', ' Basel ']).richtig).toBe(true)
    const falsch = pruefeLuecken(d, ['Aare', 'Basel'])
    expect(falsch.richtig).toBe(false)
    expect(falsch.rueck).toBe('So stimmt es: Der Rhein fliesst durch Basel.')
  })
})

describe('Reihenfolge', () => {
  const e = { eintraege: ['3', '8', '12'], anfang: 'klein', ende: 'gross' }

  it('Fehler im Formular', () => {
    expect(REIHENFOLGE.fehler(e)).toEqual({})
    expect(REIHENFOLGE.fehler({ ...e, eintraege: ['3', '3', '12'] })['eintrag.1']).toContain('gibt es schon')
    expect(REIHENFOLGE.fehler({ ...e, eintraege: ['3', '8'] }).eintraege).toContain('mindestens 3')
    expect(REIHENFOLGE.fehler({ ...e, anfang: 'x'.repeat(21) }).anfang).toContain('20')
  })

  it('Antwort: Nummer der Einträge in der angetippten Reihenfolge', () => {
    expect(pruefeReihenfolge(e, [0, 1, 2]).richtig).toBe(true)
    expect(pruefeReihenfolge(e, [0, 2, 1]).rueck).toBe('1 Karte liegt auf dem richtigen Platz. Richtig ist: 3, 8, 12.')
    expect(pruefeReihenfolge(e, [1, 2, 0]).rueck).toContain('Keine Karte')
    expect(pruefeReihenfolge({ ...e, eintraege: ['a', 'b', 'c', 'd'] }, [0, 1, 3, 2]).rueck).toContain('2 Karten liegen')
  })
})

describe('Gruppen', () => {
  const e = {
    gruppen: ['gerade', 'ungerade'],
    karten: [
      { text: '4', gruppe: 0 },
      { text: '7', gruppe: 1 },
      { text: '10', gruppe: 0 },
    ],
  }

  it('Fehler im Formular', () => {
    expect(GRUPPEN.fehler(e)).toEqual({})
    expect(GRUPPEN.fehler({ ...e, karten: e.karten.map((k) => ({ ...k, gruppe: 0 })) }).karten).toContain('Jede Gruppe')
    expect(GRUPPEN.fehler({ ...e, gruppen: ['a', 'A'] })['gruppe.1']).toContain('gibt es schon')
    expect(GRUPPEN.fehler({ ...e, karten: e.karten.slice(0, 2) }).karten).toContain('mindestens 3')
  })

  it('Gruppe entfernen: Karten wandern, Nummern rutschen nach', () => {
    const drei = { gruppen: ['a', 'b', 'c'], karten: [{ text: '1', gruppe: 0 }, { text: '2', gruppe: 1 }, { text: '3', gruppe: 2 }] }
    expect(gruppeEntfernen(drei, 1)).toEqual({ gruppen: ['a', 'c'], karten: [{ text: '1', gruppe: 0 }, { text: '2', gruppe: 0 }, { text: '3', gruppe: 1 }] })
    expect(gruppeEntfernen(e, 0)).toBe(e)
  })

  it('Antwort: Gruppe pro Karte', () => {
    expect(pruefeGruppen(e, [0, 1, 0]).richtig).toBe(true)
    const f = pruefeGruppen(e, [1, 1, 0])
    expect(f.richtig).toBe(false)
    expect(f.rueck).toBe('2 von 3 Karten sind richtig. gerade: 4, 10. ungerade: 7.')
  })
})

describe('Verbinden', () => {
  const e = { paare: [{ links: 'Schweiz', rechts: 'Bern' }, { links: 'Frankreich', rechts: 'Paris' }, { links: 'Italien', rechts: 'Rom' }] }

  it('Fehler im Formular', () => {
    expect(VERBINDEN.fehler(e)).toEqual({})
    expect(VERBINDEN.fehler({ paare: [{ links: 'a', rechts: 'x' }, { links: 'A', rechts: 'y' }] })['links.1']).toContain('gibt es schon')
    expect(VERBINDEN.fehler({ paare: [{ links: 'a', rechts: ' ' }, { links: 'b', rechts: 'y' }] })['rechts.0']).toContain('leer')
  })

  it('Antwort: rechtes Feld pro linkem Feld', () => {
    expect(pruefeVerbinden(e, [0, 1, 2]).richtig).toBe(true)
    const f = pruefeVerbinden(e, [1, 0, 2])
    expect(f.rueck).toBe('1 von 3 Paaren stimmen. Richtig ist: Schweiz – Bern; Frankreich – Paris; Italien – Rom.')
  })
})

describe('Zahlenstrahl', () => {
  const e = { anfang: '0', ende: '1', abschnitte: '10', wert: '0.7' }

  it('Teilstriche und gesuchter Strich', () => {
    const d = STRAHL.zuDb(e)
    expect(teilstriche(d)).toEqual([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1])
    expect(gesuchterStrich(d)).toBe(7)
    expect(gesuchterStrich(STRAHL.zuDb({ anfang: '-10', ende: '10', abschnitte: '4', wert: '-5' }))).toBe(1)
  })

  it('Fehler im Formular', () => {
    expect(STRAHL.fehler(e)).toEqual({})
    expect(STRAHL.fehler({ ...e, wert: '0,75' }).wert).toContain('Teilstrich')
    expect(STRAHL.fehler({ ...e, wert: '2' }).wert).toContain('zwischen')
    expect(STRAHL.fehler({ ...e, ende: '-1' }).ende).toContain('grösser')
    expect(STRAHL.fehler({ ...e, abschnitte: '1' }).abschnitte).toContain('2 bis 20')
    expect(STRAHL.fehler({ ...e, abschnitte: '2.5' }).abschnitte).toBeDefined()
    expect(STRAHL.fehler({ ...e, wert: '' }).wert).toBeDefined()
  })

  it('Antwort: Nummer des Teilstrichs', () => {
    const d = STRAHL.zuDb(e)
    expect(pruefeStrahl(d, 7).richtig).toBe(true)
    expect(pruefeStrahl(d, 6).rueck).toBe('Die Zahl 0.7 liegt hier.')
  })
})

describe('Stelle im Bild', () => {
  const d = { x: 0.5, y: 0.5, radius: 'mittel' as const }
  const seite = { breite: 400, hoehe: 200 }

  it('Fehler: Stelle fehlt', () => {
    expect(BILDSTELLE.fehler(BILDSTELLE.leer()).stelle).toBeDefined()
    expect(BILDSTELLE.fehler({ x: 0.2, y: 0.3, radius: 'klein' })).toEqual({})
  })

  it('Antwort: im Kreis (Radius = Anteil der Bildbreite), auch bei breitem Bild', () => {
    expect(pruefeBildStelle(d, { x: 0.5, y: 0.5 }, seite).richtig).toBe(true)
    expect(pruefeBildStelle(d, { x: 0.59, y: 0.5 }, seite).richtig).toBe(true)
    expect(pruefeBildStelle(d, { x: 0.61, y: 0.5 }, seite).richtig).toBe(false)
    /* 0.2 nach unten sind bei Höhe 200 nur 40 Bildpunkte, der Kreis hat 40 */
    expect(pruefeBildStelle(d, { x: 0.5, y: 0.69 }, seite).richtig).toBe(true)
    expect(pruefeBildStelle(d, { x: 0.5, y: 0.71 }, seite).rueck).toContain('markiert')
  })
})

describe('Umwandlung in die Datenbank und zurück', () => {
  it('jede Art bleibt gleich', () => {
    const faelle = [
      leererNeuEntwurf('wort'),
      { art: 'wort' as const, d: { loesung: 'Bern', auch: [], gross: true, fehler: [] } },
      { art: 'zahlenstrahl' as const, d: { anfang: '0', ende: '1', abschnitte: '10', wert: '0.7' } },
      { art: 'bildstelle' as const, d: { x: 0.25, y: 0.75, radius: 'klein' as const } },
      { art: 'reihenfolge' as const, d: { eintraege: ['a', 'b', 'c'], anfang: '', ende: '' } },
    ]
    for (const f of faelle) {
      if (Object.keys(neuFehler(f)).length) continue
      expect(neuAusDb(f.art, neuZuDb(f))).toEqual(f)
    }
  })
})
