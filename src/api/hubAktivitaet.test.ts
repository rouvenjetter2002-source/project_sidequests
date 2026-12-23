import { describe, expect, it } from 'vitest'
import { aktivitaetText, istOnline, kinderMitHilfe, tagText, wannText, type AktivitaetEintrag } from './hubAktivitaet'

const jetzt = new Date('2026-12-10T14:00:00')
const vor = (min: number) => new Date(jetzt.getTime() - min * 60_000).toISOString()
const e = (o: Partial<AktivitaetEintrag>): AktivitaetEintrag => ({
  schuelerId: 'k1', zeit: vor(1), art: 'solo', thema: null, lektion: null, lernziel: null, richtig: null, gesamt: null,
  stern: false, gegner: null, ausgang: null, betrag: null, grund: null, bemerkung: null, ...o,
})
const themen = new Map([['m2', 'Brüche']])

describe('Aktivität', () => {
  it('online heisst: in den letzten 2 Minuten gemeldet', () => {
    expect(istOnline(vor(1), jetzt)).toBe(true)
    expect(istOnline(vor(3), jetzt)).toBe(false)
    expect(istOnline(null, jetzt)).toBe(false)
  })

  it('wann: Minuten, Stunden, gestern, Tage', () => {
    expect(wannText(vor(0.2), jetzt)).toBe('gerade eben')
    expect(wannText(vor(5), jetzt)).toBe('vor 5 Min.')
    expect(wannText(vor(130), jetzt)).toBe('vor 2 Std.')
    expect(wannText(vor(60 * 20), jetzt)).toBe('gestern')
    expect(wannText(vor(60 * 24 * 3), jetzt)).toBe('vor 3 Tagen')
    expect(tagText(vor(5), jetzt)).toBe('Heute')
    expect(tagText(vor(60 * 20), jetzt)).toBe('Gestern')
  })

  it('Texte und Farben wie im Fortschritt', () => {
    expect(aktivitaetText(e({ thema: 'm2', richtig: 8, gesamt: 10 }), themen)).toMatchObject({ text: 'Üben «Brüche»', wert: '8/10', ton: 'mittel' })
    expect(aktivitaetText(e({ thema: 'm2', richtig: 10, gesamt: 10, stern: true }), themen)).toMatchObject({ symbol: 'stern', ton: 'gut' })
    expect(aktivitaetText(e({ thema: 'm2', richtig: 4, gesamt: 10 }), themen).ton).toBe('hilfe')
    expect(aktivitaetText(e({ art: 'duell', gegner: 'Mia K.', ausgang: 'gewonnen', richtig: 7, gesamt: 5 }), themen)).toMatchObject({ text: 'Duell gegen Mia K. (7:5)', wert: 'gewonnen' })
    expect(aktivitaetText(e({ art: 'coins', grund: 'kauf', betrag: -50 }), themen)).toMatchObject({ symbol: 'shop', wert: '−50' })
    expect(aktivitaetText(e({ art: 'coins', grund: 'aufgaben', betrag: 1481 }), themen)).toMatchObject({ text: 'Coins für alle Aufgaben des Tages', wert: "+1'481" })
    expect(aktivitaetText(e({ art: 'coins', grund: 'quest', betrag: 50 }), themen)).toMatchObject({ text: 'Quest geschafft' })
    expect(aktivitaetText(e({ art: 'coins', grund: 'lehrperson', betrag: 100 }), themen)).toMatchObject({ text: 'Coins von dir bekommen', wert: '+100' })
  })

  it('unter 50 %: letzte Solo-Runde ohne Stern oder Lernkontrolle', () => {
    const ids = kinderMitHilfe(
      [{ schuelerId: 'a', richtig: 4, gesamt: 10, stern: false }, { schuelerId: 'b', richtig: 5, gesamt: 10, stern: false }],
      [{ schuelerId: 'c', kontrolleZahlen: { x: { richtig: 1, gesamt: 2 }, y: { richtig: 0, gesamt: 2 } } }],
    )
    expect([...ids].sort()).toEqual(['a', 'c'])
  })
})

describe('Klassenkarte', () => {
  it('online, heute aktiv, zuletzt', async () => {
    const { klasseAktivAus, klasseAktivText } = await import('./hubAktivitaet')
    const a = klasseAktivAus([{ onlineAm: vor(1), zuletztAktiv: vor(3) }, { onlineAm: null, zuletztAktiv: vor(60) }, { onlineAm: null, zuletztAktiv: null }], jetzt)
    expect(a).toMatchObject({ online: 1, heute: 2 })
    expect(klasseAktivText(a, 3, jetzt)).toBe('1 online · 2 heute aktiv')
    expect(klasseAktivText({ online: 0, heute: 2, zuletzt: vor(60) }, 9, jetzt)).toBe('2 von 9 heute aktiv')
    expect(klasseAktivText({ online: 0, heute: 0, zuletzt: vor(60 * 24 * 2 + 600) }, 9, jetzt)).toBe('zuletzt aktiv vor 2 Tagen')
    expect(klasseAktivText(undefined, 9, jetzt)).toBe('noch niemand aktiv')
  })
})
