/*
  Tab-Hinweis der Prüfung: zählt nur, wie oft und wie lange die Prüfungsseite nicht vorne war (anderer Tab, anderes Programm, andere Seite von Sidequests).
  Was das Kind dort macht, weiss die Seite nicht. Ganz Kurzes zählt nicht (Meldung vom Gerät, Neuladen).
*/
import { onBeforeUnmount } from 'vue'

const MINDESTENS = 2_000
/** Beim Öffnen der Seite grosszügiger: Neuladen kann bei langsamem Internet dauern */
const MINDESTENS_OEFFNEN = 10_000
const schluessel = (id: string) => `sidequests-pruefung-weg-${id}`

export function usePruefungWeg(id: string, zaehlt: () => boolean, melden: (sekunden: number) => void) {
  const merken = (zeit: number | null) => {
    try {
      if (zeit === null) localStorage.removeItem(schluessel(id))
      else localStorage.setItem(schluessel(id), String(zeit))
    } catch { /* ohne Speicher zählt nur, was auf dieser Seite passiert */ }
    seit = zeit
  }
  let seit: number | null = null
  try { seit = Number(localStorage.getItem(schluessel(id))) || null } catch { /* siehe oben */ }

  const istWeg = () => document.hidden || !document.hasFocus()
  function pruefen() {
    if (!zaehlt()) return
    if (istWeg()) {
      if (seit === null) merken(Date.now())
      return
    }
    zurueck()
  }
  /** Wieder da: melden, wenn es lang genug war */
  function zurueck(mindestens = MINDESTENS) {
    if (seit === null) return
    const dauer = Date.now() - seit
    merken(null)
    if (dauer >= mindestens) melden(Math.round(dauer / 1000))
  }
  document.addEventListener('visibilitychange', pruefen)
  window.addEventListener('blur', pruefen)
  window.addEventListener('focus', pruefen)
  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', pruefen)
    window.removeEventListener('blur', pruefen)
    window.removeEventListener('focus', pruefen)
    /* Das Kind geht auf eine andere Seite von Sidequests: Die Zeit läuft weiter, bis es zurückkommt */
    if (zaehlt() && seit === null) merken(Date.now())
  })
  /** Beim Öffnen der Seite aufrufen, sobald die Prüfung geladen ist: War das Kind vorher weg, zählt das jetzt */
  const geoeffnet = () => { if (zaehlt() && !document.hidden) zurueck(MINDESTENS_OEFFNEN) }
  return { geoeffnet, vergessen: () => merken(null) }
}
