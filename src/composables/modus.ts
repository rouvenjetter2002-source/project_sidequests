import { ref } from 'vue'

/** Hell- oder Dunkelmodus der Kinderseiten. Das Kind wählt selbst; bei einem echten Kind steht die Wahl in der Datenbank. */
export type Modus = 'hell' | 'dunkel'
const SCHLUESSEL = 'sidequests-modus'

function gemerkt(): Modus | null {
  try {
    const w = localStorage.getItem(SCHLUESSEL)
    return w === 'hell' || w === 'dunkel' ? w : null
  } catch { return null }
}
/** Ohne eigene Wahl bleibt es dunkel, wie bisher. (Später kann hier die Einstellung des Geräts gelten.) */
const geraeteModus = (): Modus => 'dunkel'

export const modus = ref<Modus>(gemerkt() ?? geraeteModus())

export function modusAnwenden(m: Modus) {
  modus.value = m
  document.documentElement.dataset.modus = m
}
/** Die Wahl des Kindes (aus der Datenbank) übernehmen; null = noch keine Wahl */
export function modusUebernehmen(m: string | null) {
  if (m !== 'hell' && m !== 'dunkel') { modusAnwenden(gemerkt() ?? geraeteModus()); return }
  try { localStorage.setItem(SCHLUESSEL, m) } catch { /* ohne Speicher gilt die Wahl bis zum Neuladen */ }
  modusAnwenden(m)
}
/** Das Kind schaltet um: sofort sichtbar, danach in der Datenbank gespeichert (nur bei einem echten Kind) */
export function modusWechseln(speichern: (m: Modus) => void) {
  const neu: Modus = modus.value === 'hell' ? 'dunkel' : 'hell'
  try { localStorage.setItem(SCHLUESSEL, neu) } catch { /* siehe oben */ }
  modusAnwenden(neu)
  speichern(neu)
}
export function modusAufraeumen() {
  delete document.documentElement.dataset.modus
}
