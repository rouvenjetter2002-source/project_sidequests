/* Zwischenstand einer Lern-Station: Die Station meldet bei jeder Änderung ihren Stand (nur einfache Daten),
   die Seite speichert ihn in der Datenbank. Beim erneuten Öffnen gibt die Seite den Stand zurück («start»). */
import { watch, type WatchSource } from 'vue'

export type StandDaten = Record<string, unknown>

/** Liest einen Wert aus dem gespeicherten Stand, sonst den Startwert */
export function standLesen<T>(start: StandDaten | undefined, name: string, vorgabe: T): T {
  return start && name in start && start[name] !== undefined ? (start[name] as T) : vorgabe
}

/** Meldet den Stand bei jeder Änderung (als saubere Kopie ohne Vue-Hüllen) */
export function standMelden(quelle: WatchSource<StandDaten>, melden: (s: StandDaten) => void) {
  watch(quelle, (s) => melden(JSON.parse(JSON.stringify(s)) as StandDaten), { deep: true })
}
