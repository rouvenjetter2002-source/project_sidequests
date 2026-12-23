/* Nachrichten der Lehrperson (Prüfungen, Termine, Mitteilungen, Umfragen) und offene Aufträge für das angemeldete Kind */
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { ECHTES_KIND_ID, kindAktuelles, kindAktuellesGesehen, kindAntworten, kindAuftraege, type AktuellesFuerKind, type AuftragFuerKind } from '../api'
import { useAuffrischen } from './auffrischen'
import { testSchuelerId } from './testSchueler'

export type Nachrichten = ReturnType<typeof useNachrichten>

export function useNachrichten() {
  /* Nachrichten: nur für angemeldete Kinder. Beispiel-Kinder haben keine. */
  const aktuelles = ref<AktuellesFuerKind[]>([])
  const fehlt = ref(false)
  /* Offene Aufträge */
  const auftraege = ref<AuftragFuerKind[]>([])
  const antwortFehler = ref<{ id: string; text: string }>()
  const antwortLaeuft = ref('')
  const alleZeigen = ref(false)
  const ANZAHL_OBEN = 2
  const sichtbar = computed(() => (alleZeigen.value ? aktuelles.value : aktuelles.value.slice(0, ANZAHL_OBEN)))
  /* Prüfungen bekommen einen eigenen Streifen, ausser wenn das Kind sie noch bestätigen soll */
  const alsStreifen = (e: AktuellesFuerKind) => e.art === 'pruefung' && !e.bestaetigen
  const pruefungen = computed(() => sichtbar.value.filter(alsStreifen))
  const andere = computed(() => sichtbar.value.filter((e) => !alsStreifen(e)))

  async function antworten(id: string, wahl: number | null) {
    if (antwortLaeuft.value) return
    antwortLaeuft.value = id
    antwortFehler.value = undefined
    try {
      await kindAntworten(id, wahl)
      aktuelles.value = aktuelles.value.map((e) => (e.id === id ? { ...e, bestaetigt: true, wahl } : e))
    } catch (e) {
      antwortFehler.value = { id, text: e instanceof Error ? e.message : 'Das hat nicht geklappt.' }
    } finally {
      antwortLaeuft.value = ''
    }
  }

  let gesehenTimer = 0
  function laden() {
    fehlt.value = false
    kindAuftraege()
      .then((liste) => { auftraege.value = liste })
      .catch(() => {
        auftraege.value = []
        if (testSchuelerId.value === ECHTES_KIND_ID) fehlt.value = true
      })
    kindAktuelles()
      .then((liste) => {
        aktuelles.value = liste
        gesehenPlanen()
      })
      .catch(() => {
        aktuelles.value = []
        if (testSchuelerId.value === ECHTES_KIND_ID) fehlt.value = true
      })
  }
  /* «Gesehen» erst, wenn die Nachrichten wirklich 4 Sekunden auf dem Bildschirm waren */
  function gesehenPlanen() {
    window.clearTimeout(gesehenTimer)
    const neu = sichtbar.value.filter((e) => !e.gesehen).map((e) => e.id)
    if (document.hidden || neu.length === 0) return
    gesehenTimer = window.setTimeout(() => void kindAktuellesGesehen(neu).catch(() => undefined), 4000)
  }
  watch(alleZeigen, gesehenPlanen)
  document.addEventListener('visibilitychange', gesehenPlanen)
  laden()
  /* Neue Nachrichten und Aufträge erscheinen von selbst */
  useAuffrischen(laden, 30_000)
  onBeforeUnmount(() => {
    window.clearTimeout(gesehenTimer)
    document.removeEventListener('visibilitychange', gesehenPlanen)
  })

  const zuViele = computed(() => aktuelles.value.length > ANZAHL_OBEN)
  return reactive({ aktuelles, pruefungen, andere, auftraege, fehlt, alleZeigen, zuViele, antwortFehler, antwortLaeuft, antworten, laden })
}
