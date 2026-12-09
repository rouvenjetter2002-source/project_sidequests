/*
  Fragt regelmässig eine Funktion ab (zum Beispiel den Stand des Live-Quiz) und hört beim Verlassen der Seite auf.
  Läuft eine Abfrage noch, wird keine zweite gestartet.
*/
import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'

export function useAbfrage<T>(holen: () => Promise<T>, abstandMs: number) {
  const stand = shallowRef<T | null>(null)
  const fehler = ref('')
  let timer: ReturnType<typeof setInterval> | null = null
  let laeuft = false
  let weg = false

  async function jetzt() {
    if (laeuft || weg) return
    laeuft = true
    try {
      const neu = await holen()
      if (!weg) {
        stand.value = neu
        fehler.value = ''
      }
    } catch (e) {
      if (!weg) fehler.value = e instanceof Error ? e.message : 'Keine Verbindung.'
    } finally {
      laeuft = false
    }
  }

  onMounted(() => {
    jetzt()
    timer = setInterval(jetzt, abstandMs)
  })
  onBeforeUnmount(() => {
    weg = true
    if (timer) clearInterval(timer)
  })

  return { stand, fehler, jetzt }
}
