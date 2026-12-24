<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { quizVerschieben, quizZuletzt, type QuizZuletzt, hubKlassenLaden, hubKursErstellen, hubKurseLaden, hubThemaErstellen, hubThemenLaden, themennameFehler, type HubKurs, type HubThema } from '../api'
import QuizMotiv from '../components/hub/QuizMotiv.vue'
import AppIcon from '../icons/AppIcon.vue'
import AppButton from '../components/ui/AppButton.vue'
import { quizAusBrowser } from '../composables/quizVerlauf'

const router = useRouter()
const karten = [
  { art: 'neu', titel: 'Quiz erstellen', text: 'Eigene Fragen schreiben' },
  { art: 'kurs', titel: 'Aus Kursen spielen', text: 'Vorhandene Aufgaben nutzen' },
  { art: 'meine', titel: 'Quizsammlung', text: 'Quiz öffnen und bearbeiten' },
] as const
const sammlung = 'Meine Quiz'
const kurs = ref<HubKurs>()
const liste = ref<HubThema[]>([])
const letzte = ref<QuizZuletzt[]>([])
const titel = ref('')
const name = computed(() => titel.value.trim().replace(/\s+/g, ' '))
const fehler = ref('')
const laden = ref(true)
const speichern = ref(false)
const ansicht = ref<'neu' | undefined>(router.currentRoute.value.query.neu ? 'neu' : undefined)
onMounted(async () => {
  try {
    const [kurse, klassen, gespielt] = await Promise.all([hubKurseLaden(), hubKlassenLaden(), quizZuletzt().catch(() => [])])
    /* Was früher nur in diesem Browser stand, bleibt sichtbar, bis es von neueren Quiz verdrängt wird */
    const alte = quizAusBrowser(klassen).filter(a => !gespielt.some(g => g.titel === a.titel && g.auswahl.klasse === a.auswahl.klasse))
    letzte.value = [...gespielt, ...alte].sort((a, b) => Date.parse(b.zeit) - Date.parse(a.zeit)).slice(0, 5)
    kurs.value = kurse.find(k => k.name === sammlung)
    if (kurs.value) liste.value = await hubThemenLaden(kurs.value.id)
  } catch { fehler.value = 'Quiz konnten nicht geladen werden. Lade die Seite erneut.'; return }
  laden.value = false
})
function waehlen(art: typeof karten[number]['art']) {
  if (art === 'meine') return router.push({ query: { sammlung:'1' } })
  if (art === 'kurs') return router.push({ query: { ...router.currentRoute.value.query, auswahl: 'kurs' } })
  ansicht.value = ansicht.value === art ? undefined : art
  fehler.value = ''
}
function bearbeiten(t: HubThema) {
  return router.push({ query: { editor: t.id, von:router.currentRoute.value.query.von } })
}
async function erstellen() {
  if (speichern.value || laden.value) return
  fehler.value = themennameFehler(name.value) ?? ''
  if (liste.value.some(t => t.name === name.value)) fehler.value = 'Diesen Titel gibt es schon.'
  if (fehler.value) return
  speichern.value = true
  try {
    kurs.value ??= await hubKursErstellen(sammlung, 'indigo')
    await hubThemaErstellen(kurs.value.id, name.value, liste.value.length)
    liste.value = await hubThemenLaden(kurs.value.id)
    const neu = liste.value.find(t => t.name === name.value)
    if (neu) {
      const ordner = router.currentRoute.value.query.ausOrdner
      if (typeof ordner === 'string') {
        try { await quizVerschieben(neu.id,ordner) }
        catch { fehler.value = 'Das Quiz wurde ohne Ordner erstellt. Du findest es in der Quizsammlung.'; return }
      }
      await bearbeiten(neu)
    }
    else fehler.value = 'Öffne das Quiz über die Quizsammlung.'
  } catch (e) { fehler.value = e instanceof Error ? e.message : 'Das Quiz konnte nicht erstellt werden.' }
  finally { speichern.value = false }
}
</script>

<template>
  <section class="start">
    <h1>Live-Quiz</h1>
    <div class="karten">
      <button v-for="k in karten" :key="k.art" type="button" class="karte" :disabled="speichern || (laden && k.art !== 'kurs')" :aria-expanded="k.art === 'kurs' ? undefined : ansicht === k.art" @click="waehlen(k.art)">
        <QuizMotiv :art="k.art" class="motiv"/>
        <strong>{{ k.titel }}</strong>
        <span>{{ k.text }} <AppIcon name="pfeil-rechts"/></span>
      </button>
    </div>
    <p v-if="fehler" role="alert">{{ fehler }}</p>
    <form v-if="ansicht === 'neu'" class="zeile" @submit.prevent="erstellen">
      <label>Titel des Quiz<input v-model="titel" required :disabled="speichern" placeholder="z. B. Rund um die Schweiz" /></label>
      <AppButton text="Fragen erstellen" typ="submit" :gesperrt="speichern || !name"/>
      <small>Das Quiz wird in der Quizsammlung gespeichert.</small>
    </form>
    <template v-else>
      <h2>Zuletzt gespielt</h2>
      <p v-if="!letzte.length && !laden">Hier findest du deine letzten Quiz.</p>
      <div v-for="q in letzte" :key="q.zeit + q.titel" class="zeile">
        <QuizMotiv :art="q.auswahl.thema ? 'neu' : 'kurs'" class="mini"/>
        <div><strong>{{ q.titel }}</strong><small>{{ q.klasse }} · {{ q.anzahl }} {{ q.anzahl === 1 ? 'Frage' : 'Fragen' }} · {{ new Date(q.zeit).toLocaleDateString('de-CH') }}</small></div>
        <AppButton text="Spielen" @click="router.push({ query: q.auswahl })"/>
      </div>
    </template>
  </section>
</template>

<style scoped>
.start { display:grid; gap:var(--abstand-4); max-width:var(--quiz-breite); }
h1,h2,p { margin:0; }
h2 { margin-top:var(--abstand-3); }
.karten { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:var(--abstand-4); }
.karte,.zeile { padding:var(--abstand-5); border:var(--linie-duenn) solid var(--flaeche-rand); background:var(--flaeche-verlauf); border-radius:var(--radius-flaeche); box-shadow:var(--schatten-flaeche); }
.karte { display:grid; gap:var(--abstand-2); text-align:left; color:inherit; font:inherit; cursor:pointer; }
.karte:is(:hover,:focus-visible,[aria-expanded=true]) { border-color:var(--farbe-akzent); box-shadow:inset 0 0 0 1px var(--farbe-akzent); }
.motiv { width:100%; height:clamp(7rem,12vw,11rem); filter:drop-shadow(0 6px 5px var(--farbe-abdunkeln)); }
.karte strong { font-size:clamp(1.15rem,2vw,1.7rem); }
.karte span,.zeile { display:flex; align-items:center; gap:var(--abstand-3); }
.karte span { justify-content:space-between; }
span,p,small { color:var(--farbe-text-leise); }
.zeile { flex-wrap:wrap; padding:var(--abstand-4); overflow-wrap:anywhere; }
.zeile > :is(label,div,strong) { flex:1; min-width:10rem; }
.mini { width:5rem; }
input,small { display:block; margin-top:var(--abstand-2); width:100%; }
input { background:var(--hub-knopf-ruhig); border:0; border-radius:var(--hub-knopf-radius); padding:var(--abstand-3); color:inherit; font:inherit; }
@media(max-width:52rem) {
  .karten { grid-template-columns:1fr; }
  .mini { display:none; }
  .zeile > div { min-width:0; }
  .karte { grid-template-columns:22% 1fr; padding:var(--abstand-3); }
  .motiv { grid-row:span 2; height:100%; max-height:5rem; }
}
</style>
