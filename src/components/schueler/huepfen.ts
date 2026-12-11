/* Ablauf eines Sprungs auf dem Zahlenstrahl, Schritt für Schritt:
   1. Ein türkiser Punkt hüpft auf dem Bogen zum nächsten Strich (der Bogen wird dabei gezeichnet).
   2. Er landet: ein Ring leuchtet, die Figur erscheint nur mit den alten Hölzchen.
   3. Die neuen Hölzchen werden nacheinander gelegt, die Zahl unter dem Strich zählt mit.
   4. Zuletzt erscheint die Schildchen «+z» auf dem Bogen. */
import { computed, onBeforeUnmount, ref, type Ref } from 'vue'

export interface Lauf {
  idx: number
  /** 1 = der Punkt hüpft, 2 = er ist gelandet */
  phase: 1 | 2
  /** Fortschritt des Sprungs von 0 bis 1 */
  t: number
  /** Wie viele der neuen Hölzchen liegen schon? */
  sticks: number
  /** Zahl unter dem Strich (zählt hoch) */
  zahl: number
  pille: boolean
}

const weniger = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function useHuepfen(opts: {
  /** Hölzchenzahl am Strich i */
  wert: (i: number) => number
  /** Wie viele Hölzchen kommen pro Sprung dazu? */
  z: Ref<number>
  erreicht: Ref<number>
  setErreicht: (n: number) => void
}) {
  const lauf = ref<Lauf | null>(null)
  const busy = computed(() => lauf.value !== null)
  let alive = true
  onBeforeUnmount(() => { alive = false })
  const warte = (ms: number) => new Promise<void>((r) => setTimeout(r, weniger() ? 0 : ms))
  const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

  async function hupf() {
    if (lauf.value || !alive) return
    const idx = opts.erreicht.value + 1
    const alt = opts.wert(idx - 1)
    const mein: Lauf = { idx, phase: 1, t: 0, sticks: 0, zahl: alt, pille: false }
    lauf.value = mein
    const gilt = () => alive && lauf.value !== null && lauf.value.idx === idx
    await new Promise<void>((fertig) => {
      const t0 = performance.now()
      const D = weniger() ? 1 : 850
      const f = (jetzt: number) => {
        if (!gilt()) return fertig()
        const p = Math.min(1, (jetzt - t0) / D)
        lauf.value!.t = ease(p)
        if (p < 1) requestAnimationFrame(f)
        else fertig()
      }
      requestAnimationFrame(f)
    })
    if (!gilt()) return
    lauf.value!.phase = 2
    await warte(550)
    for (let k = 1; k <= opts.z.value; k++) {
      if (!gilt()) return
      lauf.value!.sticks = k
      lauf.value!.zahl = alt + k
      await warte(380)
    }
    if (!gilt()) return
    lauf.value!.pille = true
    await warte(600)
    if (!gilt()) return
    opts.setErreicht(idx)
    lauf.value = null
  }

  function abbrechen() {
    lauf.value = null
  }

  return { lauf, busy, hupf, abbrechen }
}
