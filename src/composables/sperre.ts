/* Sperren von «Sidequests» und «Lernen» aus Sicht des Kindes. Nur echt angemeldete Kinder werden gesperrt (nicht Lehrpersonen beim Testen). */
import { computed, ref } from 'vue'
import { ALLES_OFFEN, aktuellesKind, kindSperreLaden, sperreGilt, type SperrBereich, type SperrStand } from '../api'
import { soundsErlaubt } from './sound'

export const sperreStand = ref<SperrStand>(ALLES_OFFEN)
/** Wird regelmässig neu gesetzt, damit eine Sperre «bis 14:00» von selbst endet */
export const jetzt = ref(Date.now())
let zuletzt = 0

export const gesperrt = (bereich: SperrBereich) => computed(() => sperreGilt(sperreStand.value[bereich], jetzt.value))

/** Welchen Bereich betrifft dieser Pfad? Startbildschirm und Live-Quiz sind immer offen. */
export function bereichVonPfad(pfad: string): SperrBereich | null {
  if (pfad === '/schueler' || pfad === '/schueler/' || pfad.startsWith('/schueler/quiz')) return null
  if (pfad.startsWith('/schueler/lernen') || pfad.startsWith('/schueler/lektion')) return 'lernen'
  return 'sidequests'
}

/** Stand neu laden (höchstens alle 5 Sekunden, ausser mit «erzwingen»). Fehler lassen den alten Stand stehen. */
export async function sperreFrischen(erzwingen = false): Promise<void> {
  if (!erzwingen && Date.now() - zuletzt < 5_000) return
  zuletzt = Date.now()
  try {
    if ((await aktuellesKind()) === null) {
      sperreStand.value = ALLES_OFFEN
      soundsErlaubt.value = true
      return
    }
    const stand = await kindSperreLaden()
    sperreStand.value = stand.sperren
    soundsErlaubt.value = stand.soundsErlaubt
  } catch {
    /* alter Stand bleibt */
  }
  jetzt.value = Date.now()
}

export const pfadGesperrt = (pfad: string): boolean => {
  const b = bereichVonPfad(pfad)
  return b !== null && sperreGilt(sperreStand.value[b], Date.now())
}
