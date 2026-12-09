/* Merkt sich pro Kind, welche Gegenstände es schon gesehen hat. Alles andere bekommt ein «Neu»-Pünktchen.
   Gemerkt wird im Browser. Die Basis-Gegenstände zählen von Anfang an als gesehen. */
import { ref, type Ref } from 'vue'

const SCHLUESSEL = 'sidequests-gesehen'

function lesen(): Record<string, string[]> {
  try {
    return JSON.parse(localStorage.getItem(SCHLUESSEL) ?? '{}') as Record<string, string[]>
  } catch {
    return {}
  }
}
function schreiben(alle: Record<string, string[]>) {
  try {
    localStorage.setItem(SCHLUESSEL, JSON.stringify(alle))
  } catch {
    /* ohne Speicher gibt es die Pünktchen bei jedem Besuch neu, das ist in Ordnung */
  }
}

export const gesehen: Ref<Set<string>> = ref(new Set())
let aktuellesKind = ''

/** Für dieses Kind laden. «basis» sind die Gegenstände, die es von Anfang an hat. */
export function gesehenLaden(kindId: string, basis: string[]) {
  aktuellesKind = kindId
  const alle = lesen()
  gesehen.value = new Set(alle[kindId] ?? basis)
}

export function alsGesehenMarkieren(id: string) {
  if (!aktuellesKind || gesehen.value.has(id)) return
  gesehen.value = new Set([...gesehen.value, id])
  const alle = lesen()
  alle[aktuellesKind] = [...gesehen.value]
  schreiben(alle)
}
