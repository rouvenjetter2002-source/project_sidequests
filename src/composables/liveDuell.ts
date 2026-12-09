/* Das Live-Duell des angemeldeten Kindes: gemeinsamer Zustand für das Fenster und die Duell-Seite. */
import { ref } from 'vue'
import { kameradenName, liveDuellBeobachten, type LiveDuell } from '../api'

/** Einladung oder laufendes Duell (null = keines) */
export const liveDuell = ref<LiveDuell | null>(null)
/** Meldung nach einer Einladung, die nicht zum Duell geführt hat («Mia hat abgelehnt.») */
export const liveHinweis = ref('')
/** Bis wann eine Einladung gilt, nach der Uhr dieses Geräts (Millisekunden) */
export const liveFrist = ref(0)
/** Das Duell, das gerade zu Ende gegangen ist (mit Punkten und Ausgang), solange die Duell-Seite es braucht */
export const liveEnde = ref<LiveDuell | null>(null)
export const EINLADUNG_SEKUNDEN = 60

let meinId = ''
let beenden: (() => void) | null = null

/** Eine Einladung ist gerade angekommen oder verschickt worden: die Frist läuft ab jetzt (etwas knapper als in der Datenbank) */
function fristSetzen(d: LiveDuell) {
  if (d.status === 'offen' && liveDuell.value?.id !== d.id) liveFrist.value = Date.now() + (EINLADUNG_SEKUNDEN - 2) * 1000
}

export function liveDuellUebernehmen(d: LiveDuell) {
  const aktuell = liveDuell.value
  const aktiv = d.status === 'offen' || d.status === 'laeuft'
  if (aktiv) {
    fristSetzen(d)
    liveHinweis.value = ''
    if (liveEnde.value && liveEnde.value.id !== d.id) liveEnde.value = null
    liveDuell.value = d
    return
  }
  /* Ein Duell, das zu Ende ist: nur beachten, wenn es das aktuelle war */
  if (!aktuell || aktuell.id !== d.id) return
  liveEnde.value = d
  const name = kameradenName(d.herausfordererId === meinId ? d.gegnerId : d.herausfordererId) || 'Dein Mitschüler'
  if (d.herausfordererId === meinId) {
    if (d.status === 'abgelehnt') liveHinweis.value = `${name} hat abgelehnt.`
    else if (d.status === 'abgelaufen') liveHinweis.value = `${name} hat nicht geantwortet.`
    else if (d.status === 'abgebrochen' && aktuell.status === 'offen') liveHinweis.value = ''
  }
  liveDuell.value = null
}

export function liveDuellStarten(kindId: string) {
  if (beenden && meinId === kindId) return
  liveDuellBeenden()
  meinId = kindId
  beenden = liveDuellBeobachten(kindId, liveDuellUebernehmen, () => liveDuell.value)
}

export function liveDuellBeenden() {
  beenden?.()
  beenden = null
  meinId = ''
  liveDuell.value = null
  liveEnde.value = null
  liveHinweis.value = ''
}

export const liveMeinId = () => meinId
