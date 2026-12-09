/*
  Lokale Uhr für das Live-Quiz: Die Abfrage kommt nur alle 1.5 Sekunden, der Balken und das «3, 2, 1» sollen aber ruhig laufen.
  Bei jeder neuen Abfrage merkt sich die Uhr, wann die Frage beginnt und wann sie endet, und zählt dazwischen selbst.
*/
import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref, type ShallowRef } from 'vue'

interface UhrStand { rest: number | null; startIn?: number | null }

export function useQuizUhr(stand: Ref<UhrStand | null> | ShallowRef<UhrStand | null>) {
  const jetzt = ref(Date.now())
  const start = ref(0)
  const ende = ref<number | null>(null)
  watch(stand, (s) => {
    const t = Date.now()
    jetzt.value = t
    start.value = t + (s?.startIn ?? 0) * 1000
    /* Im Vorlauf meldet die Datenbank die ganze Zeit der Frage; sie läuft erst ab dem Beginn */
    ende.value = s && s.rest !== null ? (start.value > t ? start.value : t) + s.rest * 1000 : null
  }, { immediate: true })
  let timer: ReturnType<typeof setInterval> | null = null
  onMounted(() => { timer = setInterval(() => { jetzt.value = Date.now() }, 100) })
  onBeforeUnmount(() => { if (timer) clearInterval(timer) })

  /** Sekunden bis zum Beginn (0 = läuft schon) */
  const startIn = computed(() => Math.max(0, (start.value - jetzt.value) / 1000))
  /** Verbleibende Sekunden der Frage (ohne Vorlauf) */
  const rest = computed(() => (ende.value === null ? null : Math.max(0, (ende.value - jetzt.value) / 1000)))
  return { startIn, rest }
}
