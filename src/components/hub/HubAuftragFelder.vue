<script setup lang="ts">
/* Was ist der Auftrag? Zuerst «Sidequests» oder «Lernen», dann das Level oder die Lektion. */
import { computed, ref, watch } from 'vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import AppSelect from '../ui/AppSelect.vue'
import { hubMaxStufeLaden, LEKTIONEN, sterneVonThema, type Auftrag, type KlassenSterne, type PruefungsThema } from '../../api'

const props = defineProps<{
  /** Themen der eingeschalteten Kurse; null, solange sie laden */
  themen: (PruefungsThema & { kurs: string })[] | null
  /** So viele Sterne sieht die Klasse; null, solange sie laden */
  sterne: KlassenSterne | null
}>()
const auftrag = defineModel<Auftrag | null>({ required: true })

const start = auftrag.value
const bereich = ref<Auftrag['bereich']>(start?.bereich ?? 'sidequests')
const thema = ref(start?.bereich === 'sidequests' ? start.thema : '')
const stufe = ref(start?.bereich === 'sidequests' ? String(start.stufe) : '1')
const lektion = ref(start?.bereich === 'lernen' ? start.lektion : '')
const BEREICHE = [
  { id: 'sidequests', name: 'Sidequests', text: 'Ein Level schaffen' },
  { id: 'lernen', name: 'Lernen', text: 'Eine Lektion machen' },
] as const

const themenOptionen = computed(() => (props.themen ?? []).map((t) => ({ wert: t.thema, label: `${t.name} (${t.kurs})` })))
const lektionen = computed(() => LEKTIONEN.filter((l) => !l.inArbeit && (l.id === lektion.value || props.themen?.some((t) => t.fach === l.fachId))))
const lektionOptionen = computed(() => lektionen.value.map((l) => ({ wert: l.id, label: l.name })))

const hoechste = ref(7)
watch(
  [thema, () => props.sterne],
  async ([id]) => {
    if (!id) return
    const alle = await hubMaxStufeLaden(id).catch(() => 7)
    if (id !== thema.value) return
    /* Ein schon gegebener Auftrag behält sein Level, auch wenn die Klasse jetzt weniger sieht */
    const bisher = start?.bereich === 'sidequests' && start.thema === id ? start.stufe : 1
    const max = Math.max(bisher, props.sterne ? Math.min(alle, sterneVonThema(props.sterne, id)) : alle)
    hoechste.value = max
    if (Number(stufe.value) > max) stufe.value = String(max)
  },
  { immediate: true },
)
const stufen = computed(() => Array.from({ length: hoechste.value }, (_, i) => ({ id: String(i + 1), label: String(i + 1) })))

watch([bereich, thema, stufe, lektion, () => props.themen], () => {
  if (bereich.value === 'lernen') {
    const l = LEKTIONEN.find((x) => x.id === lektion.value)
    auftrag.value = l ? { bereich: 'lernen', lektion: l.id, name: l.name } : null
    return
  }
  const t = props.themen?.find((x) => x.thema === thema.value) ?? (start?.bereich === 'sidequests' && start.thema === thema.value ? start : null)
  auftrag.value = t ? { bereich: 'sidequests', fach: t.fach, thema: t.thema, name: t.name, stufe: Number(stufe.value) } : null
})
</script>

<template>
  <div class="felder">
    <div role="group" aria-label="Wo sollen die Kinder arbeiten?">
      <p class="frage">Wo sollen die Kinder arbeiten?</p>
      <div class="bereiche">
        <button v-for="b in BEREICHE" :key="b.id" type="button" class="bereich" :class="[`bereich--${b.id}`, { 'bereich--an': bereich === b.id }]" :aria-pressed="bereich === b.id" @click="bereich = b.id">
          <strong>{{ b.name }}</strong>
          <span>{{ b.text }}</span>
        </button>
      </div>
    </div>
    <p v-if="themen === null" class="leise">Themen werden geladen …</p>
    <template v-else-if="bereich === 'sidequests'">
      <p v-if="!themen.length" class="leise">Für diese Klasse ist noch kein Kurs mit Themen eingeschaltet.</p>
      <template v-else>
        <AppSelect v-model="thema" label="Thema" platzhalter="Bitte wählen" :optionen="themenOptionen" />
        <div v-if="thema">
          <p class="frage">Welches Level sollen sie schaffen?</p>
          <AppPillGroup v-model="stufe" :optionen="stufen" label="Level" />
        </div>
      </template>
    </template>
    <template v-else>
      <p v-if="!lektionen.length" class="leise">Für die Kurse dieser Klasse gibt es noch keine Lektionen.</p>
      <AppSelect v-else v-model="lektion" label="Lektion" platzhalter="Bitte wählen" :optionen="lektionOptionen" hinweis="Fertig ist, wer die Lernkontrolle der Lektion gemacht hat." />
    </template>
  </div>
</template>

<style scoped>
.felder { display: grid; gap: var(--abstand-4); }
p { margin: 0; }
.frage { margin-bottom: var(--abstand-2); font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); }
.leise { color: var(--farbe-text-leise); }
.bereiche { display: grid; grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr)); gap: var(--abstand-3); }
.bereich {
  display: grid;
  gap: var(--abstand-1);
  padding: var(--abstand-3) var(--abstand-4);
  border: 0;
  border-radius: var(--hub-knopf-radius);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
  color: var(--farbe-text-hell);
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.bereich strong { font-size: var(--text-gross); }
.bereich--an { outline: var(--linie-aktiv) solid var(--farbe-akzent); outline-offset: var(--linie-aktiv); }
.bereich--sidequests.bereich--an { background: var(--kurs-englisch-2); }
.bereich--lernen.bereich--an { background: var(--kurs-tuerkis-3); }
</style>
