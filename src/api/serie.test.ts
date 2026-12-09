import { beforeEach, describe, expect, it } from 'vitest'
import { dummyApi as api } from './dummy'

/* Test-Kind «Neu angemeldet» ('8') beginnt bei null */
describe('Serie und Flammen', () => {
  beforeEach(async () => {
    await api.setzeKindZurueck('8')
  })

  it('beginnt bei 0 Tagen ohne Flamme', async () => {
    const start = await api.getSchuelerStart('8')
    expect(start?.schueler.serie).toBe(0)
    expect(start?.woche.some((t) => t.geuebt)).toBe(false)
  })

  it('eine falsche Antwort zählt nicht', async () => {
    await api.aufgabeBeantwortet('8', 'gibt-es-nicht', 0, false)
    const start = await api.getSchuelerStart('8')
    expect(start?.schueler.serie).toBe(0)
    expect(start?.woche.some((t) => t.geuebt)).toBe(false)
  })

  it('schon eine richtige Antwort gibt die Flamme von heute und Serie 1', async () => {
    await api.aufgabeBeantwortet('8', 'gibt-es-nicht', 0, true)
    const start = await api.getSchuelerStart('8')
    expect(start?.schueler.serie).toBe(1)
    expect(start?.woche.find((t) => t.heute)?.geuebt).toBe(true)
  })
})
