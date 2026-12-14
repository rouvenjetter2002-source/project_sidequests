/* Meldet, ob die Seite auf einem Handy (schmaler Bildschirm) angezeigt wird. */
import { onBeforeUnmount, onMounted, ref } from 'vue'

/** Bis zu dieser Breite (in Pixel) gilt das Handy-Layout */
export const HANDY_BREITE = 760

export function useHandy() {
  const handy = ref(typeof window !== 'undefined' && window.innerWidth <= HANDY_BREITE)
  let abfrage: MediaQueryList | null = null
  const aendern = () => {
    handy.value = window.innerWidth <= HANDY_BREITE
  }
  onMounted(() => {
    abfrage = window.matchMedia(`(max-width: ${HANDY_BREITE}px)`)
    abfrage.addEventListener('change', aendern)
    aendern()
  })
  onBeforeUnmount(() => abfrage?.removeEventListener('change', aendern))
  return handy
}

export type HandyAnzeige = 'aus' | 'hinweis' | 'sperren'

/** Was zeigt «Lernen»? Nur auf dem Handy, nur in der Lernen-Umgebung, nie in der Vorschau; «Hinweis» nur, solange das Kind ihn nicht weggeklickt hat. */
export function handyAnzeige(modus: HandyAnzeige, handy: boolean, pfad: string, vorschau: boolean, schonOk: boolean): HandyAnzeige {
  const lernen = pfad.startsWith('/schueler/lernen') || pfad.startsWith('/schueler/lektion')
  if (!handy || !lernen || vorschau) return 'aus'
  return modus === 'hinweis' && schonOk ? 'aus' : modus
}
