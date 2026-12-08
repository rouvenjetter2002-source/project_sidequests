import { describe, expect, it } from 'vitest'
import { emailGueltig, nameGueltig, passwortGueltig, passwortRegeln } from './passwortRegeln'

describe('Passwort-Regeln für Lehrpersonen', () => {
  it('nimmt ein Passwort an, das alle Regeln erfüllt', () => {
    expect(passwortGueltig('Sommer24!')).toBe(true)
    expect(passwortGueltig('Äpfel-und-Birnen9')).toBe(true)
  })

  it('lehnt zu kurze Passwörter ab', () => {
    expect(passwortGueltig('Ab1!xyz')).toBe(false)
  })

  it('verlangt Gross- und Kleinbuchstaben, Zahl und Sonderzeichen', () => {
    expect(passwortGueltig('sommer24!')).toBe(false) // kein Grossbuchstabe
    expect(passwortGueltig('SOMMER24!')).toBe(false) // kein Kleinbuchstabe
    expect(passwortGueltig('Sommerzeit!')).toBe(false) // keine Zahl
    expect(passwortGueltig('Sommer2024')).toBe(false) // kein Sonderzeichen
  })

  it('zählt Leerzeichen nicht als Sonderzeichen', () => {
    expect(passwortGueltig('Sommer 2024')).toBe(false)
  })

  it('zeigt bei einem leeren Feld alle Regeln als offen', () => {
    expect(passwortRegeln('').every((r) => !r.erfuellt)).toBe(true)
  })
})

describe('E-Mail und Namen', () => {
  it('erkennt gültige und ungültige E-Mail-Adressen', () => {
    expect(emailGueltig('anna.muster@schule.ch')).toBe(true)
    expect(emailGueltig(' anna@schule.ch ')).toBe(true)
    expect(emailGueltig('anna@schule')).toBe(false)
    expect(emailGueltig('anna schule.ch')).toBe(false)
    expect(emailGueltig('')).toBe(false)
  })

  it('verlangt einen Namen mit 1 bis 50 Zeichen', () => {
    expect(nameGueltig('Anna')).toBe(true)
    expect(nameGueltig('   ')).toBe(false)
    expect(nameGueltig('x'.repeat(51))).toBe(false)
  })
})
