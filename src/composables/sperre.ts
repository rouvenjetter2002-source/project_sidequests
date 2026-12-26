/* Sperren von «Sidequests» und «Lernen» aus Sicht des Kindes. Nur echt angemeldete Kinder werden gesperrt (nicht Lehrpersonen beim Testen). */
import { computed, ref } from 'vue'
import { ALLES_OFFEN, aktuellesKind, ansichtWettbewerb, ansichtLernenAn, kindSperreLaden, sperreGilt, type SperrBereich, type SperrStand, type Wettbewerb, WETTBEWERB_AN } from '../api'
import { soundsErlaubt } from './sound'

export const sperreStand = ref<SperrStand>(ALLES_OFFEN)
/** Rangliste und Duelle: aus heisst, das Kind sieht sie gar nicht */
export const wettbewerb = ref<Wettbewerb>(WETTBEWERB_AN)
/** Schalter «Lernen» der Klasse: aus heisst, das Kind sieht den Bereich gar nicht */
export const lernenAn = ref(true)
/** Wird regelmässig neu gesetzt, damit eine Sperre «bis 14:00» von selbst endet */
export const jetzt = ref(Date.now())
let zuletzt = 0

export const gesperrt = (bereich: SperrBereich) => computed(() => sperreGilt(sperreStand.value[bereich], jetzt.value))

interface Ort { path: string; query: Record<string, unknown> }

/** Welchen Bereich betrifft dieser Pfad? Startbildschirm, Live-Quiz und Prüfung sind immer offen. */
export function bereichVonPfad(pfad: string, query: Ort['query'] = {}): SperrBereich | null {
  if (pfad === '/schueler' || pfad === '/schueler/' || pfad.startsWith('/schueler/quiz') || pfad.startsWith('/schueler/pruefung')) return null
  if (pfad.startsWith('/schueler/lernen') || pfad.startsWith('/schueler/lektion')) return 'lernen'
  /* «Vertiefen» nutzt dieselbe Aufgabenseite, gehört aber zu Lernen */
  if (pfad.startsWith('/schueler/aufgabe') && query.vertiefen === '1') return 'lernen'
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
      wettbewerb.value = ansichtWettbewerb()
      lernenAn.value = ansichtLernenAn()
      return
    }
    const stand = await kindSperreLaden()
    sperreStand.value = stand.sperren
    soundsErlaubt.value = stand.soundsErlaubt
    wettbewerb.value = stand.wettbewerb
    lernenAn.value = stand.lernenAn
  } catch {
    /* alter Stand bleibt */
  }
  jetzt.value = Date.now()
}

/** Seiten, die es gerade nicht gibt, weil Rangliste, Duelle oder «Lernen» aus sind (ein laufendes Duell ist auf der Aufgabenseite und geht weiter) */
export const ortAus = (ort: Pick<Ort, 'path'> & Partial<Ort>): boolean =>
  (!lernenAn.value && bereichVonPfad(ort.path, ort.query) === 'lernen') ||
  (!wettbewerb.value.rangliste && ort.path.startsWith('/schueler/rangliste')) || (!wettbewerb.value.duelle && ort.path.startsWith('/schueler/duell/'))

export const ortGesperrt = (ort: Ort): boolean => {
  const b = bereichVonPfad(ort.path, ort.query)
  return b !== null && sperreGilt(sperreStand.value[b], Date.now())
}

/** Ist nur die Übungszeit vorbei, bleibt ein Kind in der angefangenen Runde oder Lektion, bis es sie verlässt. Eine Sperre von Hand gilt sofort. */
export const darfFertigMachen = (ort: Ort): boolean => {
  const b = bereichVonPfad(ort.path, ort.query)
  return b !== null && sperreStand.value[b].zeit === true && /^\/schueler\/(aufgabe|lektion|lernen)\/./.test(ort.path)
}
