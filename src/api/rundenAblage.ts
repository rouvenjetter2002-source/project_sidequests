/* Runden, die noch nicht in der Datenbank sind (Internet kurz weg): Der Browser hebt sie auf und schickt sie nochmals.
   Jede Runde hat eine eigene Kennung. Kommt sie zweimal an, zählt die Datenbank sie nur einmal. */
import { ref } from 'vue'

export interface OffeneRunde {
  kennung: string
  /** Kennung des Kindes: An einem gemeinsamen Gerät bekommt nie ein anderes Kind die Runde */
  kind: string
  /** Zeitpunkt in Millisekunden */
  seit: number
  fach: string
  thema: string
  richtig: number
  gesamt: number
  hinweise: number
  nachtraeglich: number
  fehler: unknown[]
  sterneVorher: number
  /** Coins aus dieser Runde, die ohne Internet nicht gutgeschrieben wurden */
  coins: number
}

/** «weg»: Die Datenbank nimmt diese Runde nie an (zum Beispiel ist der Kurs nicht mehr eingeschaltet) */
export type SendeAntwort<T> = { art: 'gespeichert'; zeile: T } | { art: 'spaeter' } | { art: 'weg' }

const SCHLUESSEL = 'sidequests-offene-runden'
const HOECHSTENS = 50
const ALT_NACH_MS = 14 * 86_400_000

/** So viele Runden des angemeldeten Kindes warten noch */
export const offeneRunden = ref(0)

/* Lässt der Browser nichts speichern, bleibt die Liste wenigstens bis zum Neuladen */
let imKopf: OffeneRunde[] = []
function lesen(): OffeneRunde[] {
  try {
    const roh = localStorage.getItem(SCHLUESSEL)
    const liste: unknown = roh ? JSON.parse(roh) : []
    return Array.isArray(liste) ? (liste as OffeneRunde[]) : []
  } catch {
    return imKopf
  }
}
function schreiben(liste: OffeneRunde[]) {
  imKopf = liste
  try {
    if (liste.length) localStorage.setItem(SCHLUESSEL, JSON.stringify(liste))
    else localStorage.removeItem(SCHLUESSEL)
  } catch { /* bleibt im Kopf */ }
}

export const offeneRundenVon = (kind: string): OffeneRunde[] => lesen().filter((r) => r.kind === kind)

export function rundeAblegen(runde: OffeneRunde) {
  const jung = lesen().filter((r) => Date.now() - r.seit < ALT_NACH_MS)
  schreiben([...jung, runde].slice(-HOECHSTENS))
}
const rundeEntfernen = (kennung: string) => schreiben(lesen().filter((r) => r.kennung !== kennung))

let laeuft: Promise<void> | null = null
/** Schickt alle offenen Runden des Kindes der Reihe nach. Klappt eine nicht, warten auch die folgenden (Level 1 kommt vor Level 2). */
export async function rundenSenden<T>(
  kind: string,
  senden: (r: OffeneRunde) => Promise<SendeAntwort<T>>,
  gespeichert: (r: OffeneRunde, zeile: T, nochOffen: OffeneRunde[]) => void,
): Promise<void> {
  while (laeuft) await laeuft
  laeuft = (async () => {
    for (let r = offeneRundenVon(kind)[0]; r; r = offeneRundenVon(kind)[0]) {
      const antwort = await senden(r).catch((): SendeAntwort<T> => ({ art: 'spaeter' }))
      if (antwort.art === 'spaeter') return
      rundeEntfernen(r.kennung)
      if (antwort.art === 'gespeichert') gespeichert(r, antwort.zeile, offeneRundenVon(kind))
    }
  })()
  try {
    await laeuft
  } finally {
    laeuft = null
  }
}
