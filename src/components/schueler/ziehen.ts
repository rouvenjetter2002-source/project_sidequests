/* Karten mit Maus oder Finger ziehen und auf ein Ziel fallen lassen. Ziele tragen im HTML «data-ziel». Antippen bleibt möglich. */
import { ref } from 'vue'

export interface Zug<T> { teil: T; x: number; y: number; breite: number; aktiv: boolean; ueber: string | null }
export function useZiehen<T>(o: { darf: () => boolean; fallen: (teil: T, ziel: string | null) => void }) {
  const zug = ref<Zug<T> | null>(null)
  let zeiger = -1, x0 = 0, y0 = 0, gezogen = false
  function greif(e: PointerEvent, teil: T) {
    gezogen = false
    if (zug.value || !o.darf() || (e.pointerType === 'mouse' && e.button !== 0)) return
    zeiger = e.pointerId; x0 = e.clientX; y0 = e.clientY
    zug.value = { teil, x: x0, y: y0, breite: (e.currentTarget as HTMLElement).offsetWidth, aktiv: false, ueber: null }
  }
  /** Gehört an die Fläche, die alle Karten umschliesst (nicht an die Karte: Sie kann beim Ziehen verschwinden) */
  function schieb(e: PointerEvent) {
    const z = zug.value
    if (!z || e.pointerId !== zeiger) return
    z.x = e.clientX; z.y = e.clientY
    if (!z.aktiv) {
      if (Math.hypot(z.x - x0, z.y - y0) < 6) return
      z.aktiv = true
      ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
    }
    z.ueber = document.elementFromPoint(z.x, z.y)?.closest<HTMLElement>('[data-ziel]')?.dataset.ziel ?? null
  }
  function lassLos(e: PointerEvent) {
    const z = zug.value
    if (!z || e.pointerId !== zeiger) return
    zug.value = null; gezogen = z.aktiv
    if (z.aktiv && e.type === 'pointerup' && o.darf()) o.fallen(z.teil as T, z.ueber)
  }
  /** Nach dem Ziehen kommt je nach Browser noch ein Klick: der zählt nicht */
  function getippt(tun: () => void) { if (gezogen) gezogen = false; else tun() }
  return { zug, greif, schieb, lassLos, getippt }
}
