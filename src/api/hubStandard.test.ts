import { describe, expect, it } from 'vitest'
import { abweichungen, standardText, type StandardWerte } from './hubStandard'

const primar: StandardWerte = {
  sterne: 2, eigeneSterne: 0, gruseligWeg: true, rangliste: false, duelle: false, lernen: null, handy: 'hinweis', sounds: true,
  sidequests: { woche: { von: '07:00', bis: '19:00' }, frei: { von: '08:00', bis: '19:00' } },
}
const kanti: StandardWerte = { ...primar, sterne: 7, gruseligWeg: false, rangliste: true, duelle: true, sidequests: null, handy: 'aus' }

describe('Standard-Einstellungen', () => {
  it('gleich wie der Standard: nichts weicht ab', () => expect(abweichungen({ ...primar }, primar)).toEqual([]))
  it('nennt nur, was anders ist', () => {
    expect(abweichungen({ ...primar, duelle: true, eigeneSterne: 2 }, primar)).toEqual([
      { feld: 'eigeneSterne', name: 'Themen mit eigener Sternzahl', jetzt: '2', standard: 'keine' },
      { feld: 'duelle', name: 'Duelle', jetzt: 'an', standard: 'aus' },
    ])
  })
  it('Stufe wechseln zeigt alle Änderungen', () => {
    expect(abweichungen(primar, kanti).map((a) => `${a.name}: ${a.jetzt} → ${a.standard}`)).toEqual([
      'Sterne pro Thema: 2 → 7', 'Gruseliges im Shop: ausgeblendet → sichtbar', 'Sidequests, Montag bis Freitag: 7.00 bis 19.00 Uhr → immer offen',
      'Sidequests, Wochenende und Ferien: 8.00 bis 19.00 Uhr → immer offen', 'Rangliste: aus → an', 'Duelle: aus → an', '«Lernen» auf dem Handy: Hinweis → offen',
    ])
  })
  it('beschreibt die Stufe', () => {
    expect(standardText(primar)).toBe('2 Sterne pro Thema, nichts Gruseliges im Shop, ohne Rangliste und Duelle. Sidequests ist unter der Woche von 7.00 bis 19.00 Uhr offen, am Wochenende und in den Ferien von 8.00 bis 19.00 Uhr.')
    expect(standardText(kanti)).toBe('7 Sterne pro Thema, der ganze Shop, mit Rangliste und Duellen. Sidequests ist immer offen.')
  })
})
