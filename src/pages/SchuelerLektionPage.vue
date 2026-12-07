<script setup lang="ts">
/* Eine Lektion (Modus «Lernen»). Zuerst wählt das Kind sein Niveau (leicht, mittel, schwer), dann folgt der geführte Weg aus Seiten.
   Oben der Fortschrittsbalken, unten Zurück und Weiter.
   Der Rahmen steht; Erklärung, Übung, Test und Kontrolle zeigen noch nur, was kommt. */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, LERNZIELE, NIVEAUS, type Lektion, type LektionSeite, type Niveau, type SchuelerFach } from '../api'
import { testSchuelerId } from '../composables/testSchueler'

const route = useRoute()
const router = useRouter()
const lektion = ref<Lektion | null>(null)
const fach = ref<SchuelerFach | null>(null)
const geladen = ref(false)
const nr = ref(0)
const lektionId = computed(() => String(route.params.lektionId))
const niveau = computed<Niveau | null>(() => {
  const n = String(route.params.niveau ?? '')
  return NIVEAUS.some((x) => x.id === n) ? (n as Niveau) : null
})

watch(
  lektionId,
  async (id) => {
    geladen.value = false
    lektion.value = await api.getLektion(id)
    fach.value = lektion.value ? await api.getSchuelerFach(testSchuelerId.value, lektion.value.fachId) : null
    geladen.value = true
  },
  { immediate: true },
)
watch(niveau, () => {
  nr.value = 0
})

const lernzielName = (id: string) => LERNZIELE.find((z) => z.id === id)?.name ?? id
const niveauName = computed(() => NIVEAUS.find((x) => x.id === niveau.value)?.name ?? '')
const seiten = computed(() => (lektion.value && niveau.value ? lektion.value.niveaus[niveau.value].seiten : []))
const seite = computed(() => seiten.value[nr.value] ?? null)
const letzte = computed(() => nr.value === seiten.value.length - 1)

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
      return { art: 'Lernkontrolle', titel: 'Kannst du alles?', text: 'Eine Runde über alle Lernziele dieses Niveaus. Ein Stern heisst: alles erreicht.' }
  }
}
const aktuell = computed(() => (seite.value ? beschreibe(seite.value) : null))

const zurThema = () => (lektion.value ? router.push(`/schueler/lektionen/${lektion.value.fachId}/${lektion.value.themaId}`) : router.push('/schueler/kurse'))
const waehle = (n: Niveau) => router.push(`/schueler/lektion/${lektionId.value}/${n}`)
const andersWaehlen = () => router.push(`/schueler/lektion/${lektionId.value}`)
function weiter() {
  if (letzte.value) zurThema()
  else nr.value++
}
function zurueck() {
  if (nr.value > 0) nr.value--
}
</script>

<template>
  <!-- Niveau wählen -->
  <div v-if="lektion && !niveau" class="lek" :class="fach ? `farbe-${fach.farbe}` : ''">
    <header class="lek__kopf">
      <div>
        <div class="lek__klein">{{ lektion.klasse }} · Lektion</div>
        <h1>{{ lektion.name }}</h1>
        <p class="lek__frage">Welches Niveau möchtest du machen?</p>
      </div>
      <button type="button" class="lek__ende" @click="zurThema">Zurück</button>
    </header>
    <div class="lek__wahl">
      <button v-for="n in NIVEAUS" :key="n.id" type="button" class="lek__niveau" @click="waehle(n.id)">
        <span class="lek__niveau-name">{{ n.name }}</span>
        <span class="lek__niveau-text">{{ n.text }}</span>
        <ul class="lek__ziele">
          <li v-for="id in lektion.niveaus[n.id].lernziele" :key="id">{{ lernzielName(id) }}</li>
        </ul>
      </button>
    </div>
  </div>

  <!-- Die Lektion -->
  <div v-else-if="lektion && niveau && seite && aktuell" class="lek" :class="fach ? `farbe-${fach.farbe}` : ''">
    <header class="lek__kopf">
      <div>
        <div class="lek__klein">{{ lektion.klasse }} · Lektion · {{ niveauName }}</div>
        <h1>{{ lektion.name }}</h1>
      </div>
      <div class="lek__knoepfe">
        <button type="button" class="lek__ende" @click="andersWaehlen">Niveau wechseln</button>
        <button type="button" class="lek__ende" @click="zurThema">Beenden</button>
      </div>
    </header>

    <div class="lek__balken" role="progressbar" :aria-valuenow="nr + 1" :aria-valuemin="1" :aria-valuemax="seiten.length" :aria-label="`Seite ${nr + 1} von ${seiten.length}`">
      <span v-for="(_, i) in seiten" :key="i" class="lek__teil" :class="{ 'lek__teil--da': i < nr, 'lek__teil--jetzt': i === nr }" />
    </div>

    <section :key="nr" class="lek__seite">
      <div class="lek__art">{{ aktuell.art }}</div>
      <h2>{{ aktuell.titel }}</h2>
      <p>{{ aktuell.text }}</p>
      <p class="lek__bald">Dieser Teil wird später gebaut.</p>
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
.lek__knoepfe { display: flex; gap: var(--abstand-2); }
.lek__klein { font-size: var(--text-klein); color: var(--k1); font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; }
.lek__kopf h1 { margin: 0; font-size: var(--text-titel); }
.lek__frage { margin: var(--abstand-1) 0 0; color: var(--thema-stufe); font-size: var(--text-gross); }
.lek__ende { padding: var(--abstand-2) var(--abstand-3); border-radius: var(--radius); border: 1px solid var(--thema-rand); background: transparent; color: var(--farbe-text-hell); font-weight: 600; }
.lek__wahl { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: var(--abstand-5); }
.lek__niveau { display: flex; flex-direction: column; align-items: flex-start; gap: var(--abstand-2); padding: var(--abstand-5); text-align: left; border-radius: var(--radius-gross); border: 2px solid var(--thema-rand); background: var(--thema-flaeche); box-shadow: var(--thema-schatten); color: var(--farbe-text-hell); transition: transform 0.2s ease, filter 0.2s ease; }
.lek__niveau:hover, .lek__niveau:focus-visible { transform: translateY(-3px); filter: brightness(1.08); border-color: var(--k1); }
.lek__niveau-name { font-size: var(--text-seite); font-weight: 800; }
.lek__niveau-text { font-size: var(--text-normal); color: var(--farbe-text-leise); }
.lek__ziele { margin: var(--abstand-1) 0 0; padding-left: 1.2em; font-size: var(--text-klein); color: var(--thema-stufe); font-weight: 600; }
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
@media (prefers-reduced-motion: reduce) { .lek__niveau { transition: none; } }
</style>
