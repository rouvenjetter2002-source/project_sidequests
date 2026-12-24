import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { chatTafel, type ChatTafelStand, type Kontakt } from '../api'

/** Ein geschicktes Whiteboard, solange «aktiv»: Zeichnet die Lehrperson weiter, kommt der neue Stand von selbst. */
export function useChatTafel(kontakt: () => Kontakt, blatt: () => string, aktiv: Ref<boolean>, abstand: number) {
  const tafel = ref<ChatTafelStand>()
  const geloescht = ref(false)
  const fehler = ref(false)
  let timer = 0
  let lauf = 0

  async function laden() {
    const nr = ++lauf
    clearTimeout(timer)
    if (!document.hidden) {
      try {
        const neu = await chatTafel(kontakt(), blatt(), tafel.value?.zeit)
        if (nr !== lauf) return
        fehler.value = false
        geloescht.value = !neu
        if (neu && neu !== 'unveraendert') tafel.value = neu
      } catch {
        if (nr !== lauf) return
        fehler.value = true
      }
    }
    if (!geloescht.value) timer = window.setTimeout(() => void laden(), abstand)
  }
  function anhalten() {
    lauf++
    clearTimeout(timer)
  }
  watch(aktiv, (an) => { if (an) void laden(); else anhalten() }, { immediate: true })
  onBeforeUnmount(anhalten)
  return { tafel, geloescht, fehler }
}
