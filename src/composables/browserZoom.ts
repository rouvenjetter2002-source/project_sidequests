/* Browser-Zoom (Ctrl und Mausrad, Ctrl und Minus). Die Kinderseite passt sich immer ans Fenster an und sieht darum bei 25 % gleich aus wie bei 100 %.
   Wer dort aus Versehen verkleinert, merkt nichts, bis der Lehrer-Hub winzig erscheint. */
import { onBeforeUnmount, onMounted, ref } from 'vue'

/** 1 = 100 %. Die Fensterbreite aussen ändert sich beim Zoomen nicht, die Breite innen schon. Unbekannt oder in einem Rahmen: 1 */
export function zoomAus(aussen: number, innen: number): number {
  return aussen > 0 && innen > 0 ? aussen / innen : 1
}
const browserZoom = () => (window.top !== window.self || !matchMedia('(pointer: fine)').matches ? 1 : zoomAus(window.outerWidth, window.innerWidth))

/** Unter diesem Wert ist die Seite kaum mehr lesbar */
const WINZIG = 0.6
export function useWinzig() {
  const zoom = ref(1)
  const messen = () => { zoom.value = browserZoom() }
  onMounted(() => { messen(); window.addEventListener('resize', messen) })
  onBeforeUnmount(() => window.removeEventListener('resize', messen))
  return { zoom, winzig: () => zoom.value < WINZIG }
}

/** Verkleinern bringt auf der Kinderseite nichts, darum wird es dort gebremst. Vergrössern und wieder zurück geht weiterhin. */
export function useKeinVerkleinern() {
  const sinnlos = () => window.innerWidth >= 1000 && browserZoom() <= 1.05
  const rad = (e: WheelEvent) => { if (e.ctrlKey && e.deltaY > 0 && sinnlos()) e.preventDefault() }
  const taste = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && (e.key === '-' || e.code === 'NumpadSubtract') && sinnlos()) e.preventDefault() }
  onMounted(() => { window.addEventListener('wheel', rad, { passive: false }); window.addEventListener('keydown', taste) })
  onBeforeUnmount(() => { window.removeEventListener('wheel', rad); window.removeEventListener('keydown', taste) })
}
