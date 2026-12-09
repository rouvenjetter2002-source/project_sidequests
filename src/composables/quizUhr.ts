/*
  Lokale Uhr für das Live-Quiz: Die Abfrage kommt nur alle 1.5 Sekunden, der Balken und das «3, 2, 1» sollen aber ruhig laufen.
  Bei jeder neuen Abfrage merkt sich die Uhr, wann die Frage beginnt und wann sie endet, und zählt dazwischen selbst.
*/
import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref, type ShallowRef } from 'vue'

interface UhrStand { rest: number | null; startIn?: number | null; nr?: number }

export function useQuizUhr(stand: Ref<UhrStand | null> | ShallowRef<UhrStand | null>) {
  const jetzt = ref(Date.now())
  const start = ref(0)
  const ende = ref<number | null>(null)
  let schluessel = ''
  /* Jede Abfrage kommt mit etwas Verspätung an und würde die Uhr jedes Mal ein Stück nach hinten schieben (Ruckeln).
     Darum gilt innerhalb einer Frage immer die früheste Schätzung. */
  watch(stand, (s) => {
    const t = Date.now()
    const neuerStart = t + (s?.startIn ?? 0) * 1000
    /* Im Vorlauf meldet die Datenbank die ganze Zeit der Frage; sie läuft erst ab dem Beginn */
    const neuesEnde = s && s.rest !== null ? (neuerStart > t ? neuerStart : t) + s.rest * 1000 : null
    const k = s ? `${s.rest === null ? 'x' : 'f'}:${s.nr ?? ''}` : ''
    if (k !== schluessel) {
      schluessel = k
      start.value = neuerStart
      ende.value = neuesEnde
    } else {
      if ((s?.startIn ?? 0) > 0 || start.value > t) start.value = start.value > 0 ? Math.min(start.value, neuerStart) : neuerStart
      if (neuesEnde !== null) ende.value = ende.value === null ? neuesEnde : Math.min(ende.value, neuesEnde)
    }
    jetzt.value = t
  }, { immediate: true })
  let raf = 0
  const takt = () => { jetzt.value = Date.now(); raf = requestAnimationFrame(takt) }
  onMounted(() => { raf = requestAnimationFrame(takt) })
  onBeforeUnmount(() => cancelAnimationFrame(raf))

  /** Sekunden bis zum Beginn (0 = läuft schon) */
  const startIn = computed(() => Math.max(0, (start.value - jetzt.value) / 1000))
  /** Verbleibende Sekunden der Frage (ohne Vorlauf) */
  const rest = computed(() => (ende.value === null ? null : Math.max(0, (ende.value - jetzt.value) / 1000)))
  return { startIn, rest }
}
