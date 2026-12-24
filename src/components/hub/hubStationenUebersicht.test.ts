import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import HubStationenUebersicht from './HubStationenUebersicht.vue'
import type { LernenZeile } from '../../api/hubLernen'

/* Das Auswahlmenü zeichnet seine Liste erst beim Öffnen. Hier steht sie offen da, damit der Test sieht, was zur Wahl steht. */
vi.mock('../ui/AppAuswahl.vue', () => ({
  default: { props: ['optionen'], render(this: { optionen: { label: string }[] }) { return h('ul', this.optionen.map((o) => h('li', o.label))) } },
}))

const zeile = (id: string, stationen: LernenZeile['stationen']): LernenZeile => ({
  schuelerId: id, lektion: 'm6-1-figurenfolgen-terme', niveau: 'mittel', checkin: 'fertig', checkinErgebnis: {}, kontrolleErgebnis: {},
  prozent: 10, erledigt: false, aktualisiert: '2027-01-19T10:00:00Z', grundlagen: {}, kontrolleZahlen: {}, stationen,
})
const render = (kinder: { id: string; vorname: string; initial: string }[], lernen: LernenZeile[]) =>
  renderToString(createSSRApp(HubStationenUebersicht, { kinder: kinder.map((k) => ({ ...k, benutzername: k.id, startpasswort: null })), lernen }))

describe('Übersicht Stationen für die Lehrperson', () => {
  it('zeigt Fertig, schwierig und geübt pro Kind', async () => {
    const html = await render(
      [{ id: 'a', vorname: 'Mia', initial: 'K' }, { id: 'b', vorname: 'Ben', initial: 'L' }],
      [zeile('a', { b1: { fertig: true, schwer: false, ueben: 0 }, b2: { fertig: true, schwer: true, ueben: 2 }, c1: { fertig: true, schwer: false, ueben: 0 } })],
    )
    expect(html).toContain('Mia K.')
    expect(html).not.toContain('Ben L.')
    expect(html).toContain('2/2')
    expect(html).toContain('1/8')
    expect(html).toContain('schwierig: 1')
    expect(html).toContain('geübt: 2')
  })
  it('sagt klar, wenn noch niemand etwas gemacht hat', async () => {
    const html = await render([{ id: 'a', vorname: 'Mia', initial: 'K' }], [])
    expect(html).toContain('noch kein Kind eine Station gemacht')
  })
})

describe('Übersicht Stationen: Lektion 2', () => {
  it('zeigt die Schritte und Stationen von Lektion 2, wenn die Lektion gewählt ist', async () => {
    const { lektionSchritte } = await import('../../api/lektionSchritte')
    const s = lektionSchritte('m6-2-wachsende-muster', 'mittel', 'uebersicht', 1, undefined, undefined, {})
    expect(s.map((x) => x.stationen.filter((y) => !y.theorie).length)).toEqual([5, 5, 4, 3])
    const html = await render([{ id: 'a', vorname: 'Mia', initial: 'K' }], [])
    expect(html).toContain('Quadratische Muster')
    expect(html).toContain('Muster und Terme')
  })
})
