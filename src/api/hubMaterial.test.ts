import { materialKlassenFehler } from './hubMaterial'
import { describe, expect, it } from 'vitest'
import { abschnitteVon, istVideoLink, linkBereinigen, materialDateiFehler, materialVerschieben, mbText } from './hubMaterial'

const m = (id: string, abschnitt: string) => ({ id, abschnitt })
const liste = [m('a', 'Eins'), m('b', 'Eins'), m('c', 'Zwei')]
const kurz = (l: { id: string; abschnitt: string }[]) => l.map((x) => `${x.id}:${x.abschnitt}`).join(' ')

describe('Eigene Materialien', () => {
  it('Links: ergänzt https und weist Unsicheres ab', () => {
    expect(linkBereinigen(' srf.ch/kids ')).toBe('https://srf.ch/kids')
    expect(linkBereinigen('http://beispiel.ch')).toBe('https://beispiel.ch/')
    for (const x of ['', 'hallo', 'javascript:alert(1)', 'data:text/html,x', 'zwei worte.ch', `https://a.ch/${'x'.repeat(500)}`]) expect(linkBereinigen(x), x).toBeNull()
  })
  it('erkennt Videoseiten', () => {
    expect(['https://www.youtube.com/watch?v=1', 'https://youtu.be/1', 'https://vimeo.com/1'].every(istVideoLink)).toBe(true)
    expect(istVideoLink('https://beispiel.ch/youtube.com')).toBe(false)
  })
  it('Dateien: PDF bis 5 MB und Bilder', () => {
    expect(materialDateiFehler({ type: 'application/pdf', size: 5 * 1048576 })).toBeNull()
    expect(materialDateiFehler({ type: 'application/pdf', size: 6 * 1048576 })).toContain('6 MB')
    expect(materialDateiFehler({ type: 'image/png', size: 9 * 1048576 })).toBeNull()
    expect(materialDateiFehler({ type: 'image/png', size: 30 * 1048576 })).toContain('zu gross')
    expect(materialDateiFehler({ type: 'text/html', size: 5 })).toContain('PDF oder ein Bild')
  })
  it('Abschnitte und Verschieben', () => {
    expect(abschnitteVon(liste).map((a) => `${a.titel} ${a.materialien.length}`)).toEqual(['Eins 2', 'Zwei 1'])
    expect(kurz(materialVerschieben(liste, 'c', 'Eins', 'a'))).toBe('c:Eins a:Eins b:Eins')
    expect(kurz(materialVerschieben(liste, 'a', 'Eins', null))).toBe('b:Eins a:Eins c:Zwei')
    expect(kurz(materialVerschieben(liste, 'a', 'Zwei', null))).toBe('b:Eins c:Zwei a:Zwei')
    expect(materialVerschieben(liste, 'a', 'Eins', 'a')).toBe(liste)
  })
  it('zeigt MB mit Punkt', () => expect([mbText(20), mbText(1572864), mbText(20971520)]).toEqual(['0.1 MB', '1.5 MB', '20 MB']))
})

describe('Material als Auftrag', () => {
  it('sagt, welche Klasse das Material nicht sieht', () => {
    const [a, b, c] = [{ id: '1', name: '1a' }, { id: '2', name: '2b' }, { id: '3', name: '3c' }]
    expect(materialKlassenFehler([a, b], [a, b])).toBeNull()
    expect(materialKlassenFehler([a, b], [a])).toMatch(/^2b sieht dieses/)
    expect(materialKlassenFehler([a, b, c], [a])).toMatch(/^2b und 3c sehen dieses/)
  })
})
