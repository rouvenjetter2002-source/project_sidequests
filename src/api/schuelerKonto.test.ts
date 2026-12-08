import { describe, expect, it } from 'vitest'
import { benutzernameBereinigen, codeBereinigen, kinderPasswortFehler } from './schuelerKonto'

describe('Klassen-Code eingeben', () => {
  it('macht Grossbuchstaben und entfernt Leer- und Sonderzeichen', () => {
    expect(codeBereinigen('k7f3qa')).toBe('K7F3QA')
    expect(codeBereinigen(' K7F 3QA ')).toBe('K7F3QA')
    expect(codeBereinigen('K7F-3QA')).toBe('K7F3QA')
  })
})

describe('Benutzername eingeben', () => {
  it('macht Kleinbuchstaben und entfernt Leerzeichen', () => {
    expect(benutzernameBereinigen(' Simon.P ')).toBe('simon.p')
    expect(benutzernameBereinigen('simon. p2')).toBe('simon.p2')
  })
})

describe('Passwort eines Kindes', () => {
  it('braucht mindestens 6 Zeichen, sonst nichts', () => {
    expect(kinderPasswortFehler('hund12')).toBeNull()
    expect(kinderPasswortFehler('pizzaisstlecker')).toBeNull()
    expect(kinderPasswortFehler('kurz')).toContain('mindestens 6')
    expect(kinderPasswortFehler('')).toContain('mindestens 6')
  })

  it('darf nicht riesig lang sein', () => {
    expect(kinderPasswortFehler('a'.repeat(51))).toContain('höchstens 50')
  })
})
