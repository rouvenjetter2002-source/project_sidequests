/* Die Hauptseite «Hallo …» lässt zwischen «Sidequests» und «Lernen» wählen. Ohne «Lernen» gibt es nichts zu wählen: Dann ist «Sidequests» die erste Seite. */
import { computed, ref } from 'vue'
import { api, lernMaterialienLaden, sperreGilt } from '../api'
import { jetzt, sperreStand } from './sperre'

/** Sieht das Kind bei «Lernen» mindestens eine Lektion oder ein Material? */
export const hatLernen = ref(true)

export async function lernenPruefen(kindId: string, fachIds: string[]): Promise<void> {
  try {
    for (const fachId of fachIds) {
      const fach = await api.getSchuelerFach(kindId, fachId, 'lernen')
      const lektionen = await Promise.all((fach?.themen ?? []).map((t) => api.getLektionen(fachId, t.themaId)))
      if (lektionen.flat().some((l) => !l.ersetzt && !l.inArbeit)) {
        hatLernen.value = true
        return
      }
    }
    hatLernen.value = (await lernMaterialienLaden()).length > 0
  } catch {
    /* Im Zweifel bleibt die Hauptseite */
    hatLernen.value = true
  }
}

/** Die erste Seite des Kindes. Ist «Sidequests» gesperrt, steht der Grund auf der Hauptseite. */
export const ersteSeite = computed(() => (hatLernen.value || sperreGilt(sperreStand.value.sidequests, jetzt.value) ? '/schueler' : '/schueler/sidequests'))
