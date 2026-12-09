import { describe, expect, it } from 'vitest'
import { reactive } from 'vue'
import { AUFGABENARTEN, antwortEntfernen, artName, stimmtRichtig, entwurfFehler, entwurfKopie, entwurfGueltig, leererEntwurf, themennameFehler, verschieben, type AufgabenEntwurf } from './hubAufgaben'

const gut: AufgabenEntwurf = {
  art: 'auswahl',
  stufe: 1,
  frage: 'Welcher Fluss fliesst durch Basel?',
  antworten: ['Rhein', 'Aare', 'Reuss'],
  richtig: 0,
  mischen: true,
  stimmt: null,
  hinweise: ['Er fliesst bis in die Nordsee.'],
  erklaerung: 'Der Rhein fliesst durch Basel.',
  bild: null,
  erklaerungBild: null,
}

describe('Aufgabe «Auswahl» prüfen', () => {
  it('eine vollständige Aufgabe ist gültig', () => {
    expect(entwurfGueltig(gut)).toBe(true)
  })

  it('ein leeres Formular zeigt Fehler bei Frage, Antworten und Erklärung', () => {
    const f = entwurfFehler(leererEntwurf())
    expect(f.frage).toBeDefined()
    expect(f.antwort?.[0]).toBe('Diese Antwort ist leer.')
    expect(f.erklaerung).toContain('Erklärung')
  })

  it('erkennt doppelte Antworten (auch mit anderer Gross- und Kleinschreibung)', () => {
    const f = entwurfFehler({ ...gut, antworten: ['Rhein', ' rhein', 'Aare'] })
    expect(f.antwort?.[1]).toBe('Diese Antwort gibt es schon.')
  })

  it('braucht 2 bis 6 Antworten', () => {
    expect(entwurfFehler({ ...gut, antworten: ['Rhein'] }).antworten).toContain('mindestens 2')
    expect(entwurfFehler({ ...gut, antworten: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] }).antworten).toContain('höchstens 6')
  })

  it('leere Hinweise und mehr als 3 Hinweise sind nicht erlaubt', () => {
    expect(entwurfFehler({ ...gut, hinweise: [' '] }).hinweise).toContain('leer')
    expect(entwurfFehler({ ...gut, hinweise: ['a', 'b', 'c', 'd'] }).hinweise).toContain('Höchstens 3')
  })
})

describe('Antworten bearbeiten', () => {
  it('beim Entfernen wandert die Markierung «richtig» mit', () => {
    const e = { ...gut, richtig: 2 }
    expect(antwortEntfernen(e, 0)).toMatchObject({ antworten: ['Aare', 'Reuss'], richtig: 1 })
    expect(antwortEntfernen(e, 2).richtig).toBe(0)
  })

  it('weniger als 2 Antworten gehen nicht', () => {
    const e = { ...gut, antworten: ['Rhein', 'Aare'] }
    expect(antwortEntfernen(e, 0).antworten).toHaveLength(2)
  })
})

describe('Themen', () => {
  it('Name: 1 bis 40 Zeichen', () => {
    expect(themennameFehler('Flüsse')).toBeNull()
    expect(themennameFehler('  ')).toContain('Namen')
    expect(themennameFehler('x'.repeat(41))).toContain('40')
  })

  it('verschieben', () => {
    expect(verschieben(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c'])
    expect(verschieben(['a', 'b', 'c'], 0, -1)).toEqual(['a', 'b', 'c'])
  })
})

describe('Entwurf kopieren', () => {
  it('kopiert auch Vue-Daten, und Änderungen an der Kopie ändern das Original nicht', () => {
    const original = reactive({ ...gut, antworten: [...gut.antworten], hinweise: [...gut.hinweise] })
    const kopie = entwurfKopie(original)
    kopie.antworten.push('Limmat')
    kopie.hinweise[0] = 'anders'
    expect(original.antworten).toHaveLength(3)
    expect(original.hinweise[0]).toBe(gut.hinweise[0])
  })
})

describe('Aufgabenarten', () => {
  it('jede Art gibt es nur einmal, und «Auswahl» ist fertig', () => {
    expect(new Set(AUFGABENARTEN.map((a) => a.id)).size).toBe(AUFGABENARTEN.length)
    expect(AUFGABENARTEN.find((a) => a.id === 'auswahl')?.fertig).toBe(true)
  })

  it('Name einer Art', () => {
    expect(artName('auswahl')).toBe('Auswahl')
    expect(artName('zahl')).toBe('Zahl eingeben')
  })
})

describe('Bilder in der Aufgabe', () => {
  const pfad = 'a/b.webp'
  it('ein Bild braucht eine Beschreibung', () => {
    expect(entwurfFehler({ ...gut, bild: { pfad, alt: ' ' } }).bild).toContain('Beschreibe')
    expect(entwurfFehler({ ...gut, erklaerungBild: { pfad, alt: '' } }).erklaerungBild).toContain('Beschreibe')
    expect(entwurfGueltig({ ...gut, bild: { pfad, alt: 'Der Rhein bei Basel' } })).toBe(true)
  })

  it('die Kopie hat ein eigenes Bild-Objekt', () => {
    const original = { ...gut, bild: { pfad, alt: 'Fluss' } }
    const kopie = entwurfKopie(original)
    kopie.bild!.alt = 'anders'
    expect(original.bild.alt).toBe('Fluss')
  })
})

describe('Aufgabe «Stimmt / Stimmt nicht»', () => {
  const aussage = { ...leererEntwurf('stimmt'), frage: 'Der Rhein fliesst durch Basel.', erklaerung: 'Der Rhein fliesst durch Basel.', stimmt: true }

  it('ist als fertig markiert und hat zwei feste Antworten', () => {
    expect(AUFGABENARTEN.find((a) => a.id === 'stimmt')?.fertig).toBe(true)
    expect(leererEntwurf('stimmt')).toMatchObject({ art: 'stimmt', antworten: ['Stimmt', 'Stimmt nicht'], mischen: false, stimmt: null })
  })

  it('eine vollständige Aussage ist gültig (die festen Antworten werden nicht geprüft)', () => {
    expect(entwurfGueltig(aussage)).toBe(true)
    expect(entwurfGueltig({ ...aussage, stimmt: false })).toBe(true)
  })

  it('leer: Aussage, Wahl «stimmt?» und Erklärung fehlen', () => {
    const f = entwurfFehler(leererEntwurf('stimmt'))
    expect(f.frage).toBe('Bitte schreibe eine Aussage.')
    expect(f.stimmt).toContain('stimmt oder nicht')
    expect(f.erklaerung).toBeDefined()
    expect(f.antworten).toBeUndefined()
    expect(f.antwort).toBeUndefined()
  })

  it('richtige Antwort: «Stimmt» = 0, «Stimmt nicht» = 1', () => {
    expect(stimmtRichtig(true)).toBe(0)
    expect(stimmtRichtig(false)).toBe(1)
  })

  it('«Auswahl» braucht weiterhin keine Wahl «stimmt?»', () => {
    expect(entwurfFehler(gut).stimmt).toBeUndefined()
  })
})
