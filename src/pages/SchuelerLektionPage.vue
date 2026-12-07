<script setup lang="ts">
/* Eine Lektion (Modus «Lernen»): ein geführter Weg aus Seiten. Oben der Fortschrittsbalken, unten Zurück und Weiter.
   Schritt 1: der Rahmen. Die Seiten zeigen noch nur, was kommt; Erklärung, Übung und Kontrolle folgen Schritt für Schritt. */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, LERNZIELE, type Lektion, type LektionSeite, type SchuelerFach } from '../api'
import { testSchuelerId } from '../composables/testSchueler'

const route = useRoute()
const router = useRouter()
const lektion = ref<Lektion | null>(null)
const fach = ref<SchuelerFach | null>(null)
const geladen = ref(false)
const nr = ref(0)
const lektionId = computed(() => String(route.params.lektionId))

watch(
  lektionId,
  async (id) => {
    geladen.value = false
    nr.value = 0
    lektion.value = await api.getLektion(id)
    fach.value = lektion.value ? await api.getSchuelerFach(testSchuelerId.value, lektion.value.fachId) : null
    geladen.value = true
  },
  { immediate: true },
)

const seite = computed(() => lektion.value?.seiten[nr.value] ?? null)
const letzte = computed(() => !!lektion.value && nr.value === lektion.value.seiten.length - 1)
const lernzielName = (id: string) => LERNZIELE.find((z) => z.id === id)?.name ?? id

/** Titel und kurzer Text einer Seite */
function beschreibe(s: LektionSeite): { art: string; titel: string; text: string } {
  switch (s.art) {
    case 'test':
      return { art: 'Einstufungstest', titel: 'Was kannst du schon?', text: `${s.anzahl} Aufgaben zeigen, was schon sitzt. Das darfst du überspringen.` }
    case 'erklaerung':
      return { art: 'Erklärung', titel: lernzielName(s.lernzielId), text: 'Hier lernst du es Schritt für Schritt.' }
    case 'uebung':
      return { art: 'Üben', titel: lernzielName(s.lernzielId), text: `${s.anzahl} Aufgaben zum Üben.` }
    case 'spiel':
      return { art: 'Mini-Spiel', titel: lernzielName(s.lernzielId), text: 'Ein kleines Spiel zum Festigen.' }
    default:
      return { art: 'Lernkontrolle', titel: 'Kannst du alles?', text: 'Eine Runde über alle Lernziele dieser Lektion. Ein Stern heisst: alles erreicht.' }
  }
}
const aktuell = computed(() => (seite.value ? beschreibe(seite.value) : null))

function weiter() {
  if (!lektion.value) return
  if (letzte.value) router.push(`/schueler/thema/${lektion.value.fachId}/${lektion.value.themaId}`)
  else nr.value++
}
function zurueck() {
  if (nr.value > 0) nr.value--
}
function beenden() {
  if (lektion.value) router.push(`/schueler/thema/${lektion.value.fachId}/${lektion.value.themaId}`)
  else router.push('/schueler/kurse')
}
</script>

<template>
  <div v-if="lektion && seite && aktuell" class="lek" :class="fach ? `farbe-${fach.farbe}` : ''">
    <header class="lek__kopf">
      <div>
        <div class="lek__klein">{{ lektion.klasse }} · Lektion</div>
        <h1>{{ lektion.name }}</h1>
      </div>
      <button type="button" class="lek__ende" @click="beenden">Beenden</button>
    </header>

    <div class="lek__balken" role="progressbar" :aria-valuenow="nr + 1" :aria-valuemin="1" :aria-valuemax="lektion.seiten.length" :aria-label="`Seite ${nr + 1} von ${lektion.seiten.length}`">
      <span v-for="(_, i) in lektion.seiten" :key="i" class="lek__teil" :class="{ 'lek__teil--da': i < nr, 'lek__teil--jetzt': i === nr }" />
    </div>

    <section class="lek__seite" :key="nr">
      <div class="lek__art">{{ aktuell.art }}</div>
      <h2>{{ aktuell.titel }}</h2>
      <p>{{ aktuell.text }}</p>
      <p class="lek__bald">Dieser Teil wird im nächsten Schritt gebaut.</p>
    </section>

    <footer class="lek__fuss">
      <button v-if="nr > 0" type="button" class="lek__zurueck" @click="zurueck">Zurück</button>
      <button type="button" class="lek__weiter" @click="weiter">{{ letzte ? 'Fertig' : seite.art === 'test' ? 'Überspringen oder starten' : 'Weiter' }}</button>
    </footer>
  </div>
  <div v-else-if="geladen" class="lek">
    <h1>Lektion nicht gefunden</h1>
    <button type="button" class="lek__zurueck" @click="router.push('/schueler/kurse')">Alle Kurse</button>
  </div>
</template>

<style scoped>
.lek { display: flex; flex-direction: column; gap: var(--abstand-5); color: var(--farbe-text-hell); }
button { font-family: inherit; cursor: pointer; }
.lek__kopf { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--abstand-3); }
.lek__klein { font-size: var(--text-klein); color: var(--k1); font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; }
.lek__kopf h1 { margin: 0; font-size: var(--text-titel); }
.lek__ende { padding: var(--abstand-2) var(--abstand-3); border-radius: var(--radius); border: 1px solid var(--thema-rand); background: transparent; color: var(--farbe-text-hell); font-weight: 600; }
.lek__balken { display: flex; gap: var(--abstand-1); }
.lek__teil { flex: 1; height: 10px; border-radius: 999px; background: var(--thema-flaeche); border: 1px solid var(--thema-rand); }
.lek__teil--da { background: var(--k1); border-color: var(--k1); }
.lek__teil--jetzt { background: var(--thema-stufe); border-color: var(--thema-stufe); }
.lek__seite { display: flex; flex-direction: column; gap: var(--abstand-3); padding: var(--abstand-5); min-height: 280px; justify-content: center; border-radius: var(--radius-gross); border: 2px solid var(--thema-rand); background: var(--thema-flaeche); box-shadow: var(--thema-schatten); }
.lek__art { font-size: var(--text-klein); color: var(--thema-stufe); font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; }
.lek__seite h2 { margin: 0; font-size: var(--text-seite); }
.lek__seite p { margin: 0; font-size: var(--text-gross); color: var(--farbe-text-leise); max-width: 60ch; }
.lek__seite p.lek__bald { font-size: var(--text-normal); opacity: 0.8; }
.lek__fuss { display: flex; justify-content: space-between; gap: var(--abstand-3); }
.lek__zurueck { padding: var(--abstand-3) var(--abstand-4); border-radius: var(--radius); border: 0; background: transparent; color: var(--farbe-text-leise); font-weight: 600; font-size: var(--text-gross); }
.lek__weiter { margin-left: auto; padding: var(--abstand-3) var(--abstand-5); border-radius: var(--radius); border: 0; background: var(--k1); color: var(--aufg-knopf-text); font-weight: 800; font-size: var(--text-gross); }
</style>
