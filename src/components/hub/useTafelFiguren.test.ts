import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { useTafelFiguren, type TafelWerkzeug } from './useTafelFiguren'
import type { TafelTeil } from '../../api'

function tafel() {
  const teile = ref<TafelTeil[]>([])
  return useTafelFiguren(teile, ref<TafelWerkzeug>('auswahl'), ref('koordinaten'), ref('blau'), ref(2),
    ref({ s: 0.18 }), neu => { teile.value = neu })
}

describe('Geometriewerkzeuge', () => {
  it('trifft auf dem Handy trotz grossem Fangbereich den benachbarten Rasterpunkt', () => {
    const geo = tafel()
    geo.beginnen('strecke')
    geo.setzen(800, 450, 100)
    geo.setzen(850, 450, 100)
    geo.beginnen('punkt')
    geo.setzen(850, 400, 100)
    expect(geo.hinweis.value).toBe('C (1|1)')
    expect(geo.figuren.value).toHaveLength(2)
  })

  it('zeigt nur eine Vorschau und übernimmt erst das fertige Dreieck', () => {
    const geo = tafel()
    geo.beginnen('dreieck')
    geo.setzen(800, 450, 10)
    geo.setzen(850, 450, 10)
    geo.vorschauBei(890, 400)
    expect(geo.entwurf.value?.punkte).toHaveLength(3)
    geo.setzen(900, 450, 10)
    expect(geo.figuren.value).toHaveLength(0)
    geo.setzen(900, 400, 10)
    expect(geo.hinweis.value).toBe('A (0|0) · B (1|0) · C (2|1)')
    expect(geo.entwurf.value).toBeNull()
  })

  it('kann ohne Raster zeichnen und innerhalb der Figur alle Punkte gemeinsam verschieben', () => {
    const geo = tafel()
    geo.einrasten.value = false
    geo.beginnen('kreis')
    geo.setzen(810, 435, 10)
    geo.setzen(910, 435, 10)
    const ziehen = geo.waehlen(850, 430, 5)
    ziehen?.(860, 435)
    geo.ablegen()
    expect(geo.hinweis.value).toBe('A (0.4|0.2) · B (2.4|0.2)')
    geo.loeschen()
    expect(geo.figuren.value).toHaveLength(0)
  })
})
