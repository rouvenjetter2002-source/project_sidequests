/*
  NUR ZUM AUSPROBIEREN: merkt sich, welches Beispiel-Kind gerade «angemeldet» ist.
  Das ist kein Login. Mit dem echten Login (später) fällt diese Datei weg.
*/
import { ref, watch, type InjectionKey, type Ref } from 'vue'
import type { SchuelerStart } from '../api'

const SCHLUESSEL = 'sidequests-test-schueler'
/** Standard: «Glitch» (Hugo B.), wie im Vorbild-Bild */
const STANDARD = '8'

function lese(): string {
  try {
    return localStorage.getItem(SCHLUESSEL) ?? STANDARD
  } catch {
    return STANDARD
  }
}

export const testSchuelerId = ref(lese())

watch(testSchuelerId, (id) => {
  try {
    localStorage.setItem(SCHLUESSEL, id)
  } catch {
    /* ohne Speicher geht es trotzdem, nur ohne Merken */
  }
})

/** Das Schüler-Layout lädt die Startdaten einmal und gibt sie an alle Seiten weiter. */
export const startKey: InjectionKey<Ref<SchuelerStart | null>> = Symbol('schuelerStart')
