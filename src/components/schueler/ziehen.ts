/* Karten mit Maus oder Finger ziehen und auf ein Ziel fallen lassen. Ziele tragen im HTML «data-ziel». Antippen bleibt möglich. */
import { ref } from 'vue'

/** Wo und wie gross eine Karte angefasst wurde */
export interface Griff { x: number; y: number; breite: number; hoehe: number; mass: number; griffX: number; griffY: number }
export interface Zug<T> extends Griff { teil: T; aktiv: boolean; ueber: string | null }

/** Die Kinderseite wird je nach Fenster verkleinert oder vergrössert (CSS «zoom» in SchuelerLayout). So viele Bildschirm-Pixel ist ein Seiten-Pixel gross.
    Gemessen wird an der Umgebung, weil die angefasste Karte beim Drücken selbst kurz kleiner wird. */
export function massstabBei(el: Element): number {
  for (let e = el.parentElement; e; e = e.parentElement) if (e.offsetWidth > 0) return e.getBoundingClientRect().width / e.offsetWidth || 1
  return 1
}
/** Merkt sich, an welcher Stelle der Karte die Maus oder der Finger ist */
export function griffVon(e: PointerEvent): Griff {
  const el = e.currentTarget as HTMLElement, r = el.getBoundingClientRect(), mass = massstabBei(el)
  const teil = (a: number, b: number) => (b > 0 ? Math.min(1, Math.max(0, a / b)) : 0.5)
  return { x: e.clientX, y: e.clientY, breite: el.offsetWidth || r.width / mass, hoehe: el.offsetHeight || r.height / mass, mass, griffX: teil(e.clientX - r.left, r.width), griffY: teil(e.clientY - r.top, r.height) }
}
/** Aussehen der Karte in der Hand. Sie hängt direkt an «body» (Teleport, position: fixed, left und top 0), ist so gross wie auf der Seite
    und bleibt genau dort unter der Maus, wo sie angefasst wurde. */
export function handStil(z: Griff, dreh = -2) {
  return { transformOrigin: '0 0', transform: `translate(${z.x}px, ${z.y}px) rotate(${dreh}deg) scale(${z.mass}) translate(${-z.griffX * 100}%, ${-z.griffY * 100}%)` }
}
export function useZiehen<T>(o: { darf: () => boolean; fallen: (teil: T, ziel: string | null) => void }) {
  const zug = ref<Zug<T> | null>(null)
  let zeiger = -1, x0 = 0, y0 = 0, gezogen = false
  function greif(e: PointerEvent, teil: T) {
    gezogen = false
    if (zug.value || !o.darf() || (e.pointerType === 'mouse' && e.button !== 0)) return
    zeiger = e.pointerId; x0 = e.clientX; y0 = e.clientY
    zug.value = { teil, ...griffVon(e), aktiv: false, ueber: null }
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
