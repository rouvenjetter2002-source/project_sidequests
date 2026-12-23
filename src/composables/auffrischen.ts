/*
  Hält eine offene Seite aktuell: ruft «laden» regelmässig leise auf, und sofort, wenn man zur Seite zurückkommt.
  Ist die Seite versteckt oder läuft noch eine Abfrage, passiert nichts. Fehler stören nicht, der alte Stand bleibt stehen.
*/
import { onActivated, onBeforeUnmount, onDeactivated, onMounted } from 'vue'

export function useAuffrischen(laden: () => Promise<unknown> | void, abstandMs = 20_000) {
  let uhr: number | undefined
  let laeuft = false
  async function jetzt() {
    if (laeuft || document.hidden) return
    laeuft = true
    try {
      await laden()
    } catch {
      /* Beim nächsten Mal wieder */
    } finally {
      laeuft = false
    }
  }
  const zurueck = () => void jetzt()
  function an() {
    if (uhr !== undefined) return
    uhr = window.setInterval(jetzt, abstandMs)
    document.addEventListener('visibilitychange', zurueck)
  }
  function aus() {
    window.clearInterval(uhr)
    uhr = undefined
    document.removeEventListener('visibilitychange', zurueck)
  }
  onMounted(an)
  onActivated(an)
  onDeactivated(aus)
  onBeforeUnmount(aus)
}
