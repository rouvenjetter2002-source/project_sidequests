import { describe, expect, it } from 'vitest'
import { zoomAus } from './browserZoom'

describe('Browser-Zoom', () => {
  it('erkennt eine stark verkleinerte Seite', () => {
    expect(zoomAus(1536, 6144)).toBe(0.25)
    expect(zoomAus(1536, 1536)).toBe(1)
    expect(zoomAus(0, 1536)).toBe(1)
  })
})
