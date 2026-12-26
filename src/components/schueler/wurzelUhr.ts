/* Uhr für die Bilder zu «Potenzen und Wurzeln»: läuft von 0 bis 1, sobald die Aufgabe oder Karte gelöst ist. */
import { computed, onBeforeUnmount, ref, watch, type ComputedRef, type Ref } from 'vue'

export function wurzelUhr(fertig: () => boolean, dauer: () => number = () => 1100): { lauf: Ref<number>; weich: ComputedRef<number> } {
  const lauf = ref(fertig() ? 1 : 0)
  const ruhig = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  let uhr = 0
  watch(fertig, (f) => {
    cancelAnimationFrame(uhr)
    if (!f || ruhig) { lauf.value = f ? 1 : 0; return }
    let t0 = 0
    const schritt = (t: number) => { t0 ||= t; lauf.value = Math.min(1, (t - t0) / dauer()); if (lauf.value < 1) uhr = requestAnimationFrame(schritt) }
    uhr = requestAnimationFrame(schritt)
  })
  onBeforeUnmount(() => cancelAnimationFrame(uhr))
  return { lauf, weich: computed(() => sanft(lauf.value)) }
}
/** Weicher Anfang, weiches Ende. Werte ausserhalb von 0 bis 1 werden abgeschnitten */
export const sanft = (x: number) => { const w = Math.min(1, Math.max(0, x)); return w * w * (3 - 2 * w) }
