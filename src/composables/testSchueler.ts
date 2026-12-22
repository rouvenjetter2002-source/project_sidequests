/*
  NUR ZUM AUSPROBIEREN: merkt sich, welches Beispiel-Kind gerade «angemeldet» ist.
  Das ist kein Login. Mit dem echten Login (später) fällt diese Datei weg.
*/
import { ref, watch, type InjectionKey, type Ref } from 'vue'
import type { SchuelerStart } from '../api'

const SCHLUESSEL = 'sidequests-test-schueler'
/** Standard: «Neu angemeldet» (Glitch) */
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

/* Ansicht «Lehrperson»: alles ansehen, ohne die richtigen Antworten eingeben zu müssen (Lösung eintragen, überspringen, Lernkontrolle offen) */
const LEHR_SCHLUESSEL = 'sidequests-test-lehrperson'
function leseLehr(): boolean {
  try {
    return localStorage.getItem(LEHR_SCHLUESSEL) === '1'
  } catch {
    return false
  }
}
export const lehrpersonModus = ref(leseLehr())
watch(lehrpersonModus, (an) => {
  try {
    localStorage.setItem(LEHR_SCHLUESSEL, an ? '1' : '0')
  } catch {
    /* ohne Speicher geht es trotzdem, nur ohne Merken */
  }
})

/** Lehrer-Hub: eine Kinderseite als Lehrperson in einem neuen Tab ansehen */
export function alsSchuelerAnsehen(pfad: string) {
  lehrpersonModus.value = true
  testSchuelerId.value = STANDARD
  /* Die Beobachter oben speichern erst nach diesem Schritt, der neue Tab liest aber sofort */
  try {
    localStorage.setItem(SCHLUESSEL, STANDARD)
    localStorage.setItem(LEHR_SCHLUESSEL, '1')
  } catch {
    /* ohne Speicher geht es trotzdem */
  }
  window.open(pfad, '_blank', 'noopener')
}
