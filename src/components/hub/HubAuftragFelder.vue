<script setup lang="ts">
/* Was ist der Auftrag? Zuerst «Sidequests» oder «Lernen», dann das Level, die Lektion oder das Material. */
import { computed, ref, watch } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import AppSelect from '../ui/AppSelect.vue'
import { hubAusblendenSchalten, hubAusgeblendetKlasse, type Mengen, hubMaterialFuerKlasse, hubMaxStufeLaden, MATERIAL_ARTNAMEN, type MaterialWahl, LEKTIONEN, sterneVonThema, type Auftrag, type KlassenSterne, type PruefungsThema } from '../../api'

const props = defineProps<{
  klasseId: string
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
const lektion = ref(start && 'lektion' in start ? start.lektion ?? '' : '')
const BEREICHE = [
  { id: 'sidequests', name: 'Sidequests', text: 'Ein Level schaffen' },
  { id: 'lernen', name: 'Lernen', text: 'Eine Lektion machen oder ein Material anschauen' },
] as const

const themenOptionen = computed(() => (props.themen ?? []).map((t) => ({ wert: t.thema, label: `${t.name} (${t.kurs})` })))
const lektionen = computed(() => LEKTIONEN.filter((l) => !l.inArbeit && (l.id === lektion.value || props.themen?.some((t) => t.fach === l.fachId))))
const materialStart = start?.bereich === 'lernen' && start.material ? start : null
const was = ref(materialStart ? 'material' : 'lektion')
const WAS = [{ id: 'lektion', label: 'Lektion' }, { id: 'material', label: 'Material' }]
const material = ref(materialStart?.material ?? '')
const materialien = ref<MaterialWahl[] | null>(null)
hubMaterialFuerKlasse(props.klasseId).catch(() => []).then((m) => (materialien.value = m))
const themaName = (m: MaterialWahl) => m.themaName ?? props.themen?.find((t) => t.thema === m.thema)?.name
const materialOptionen = computed(() => {
  const liste = (materialien.value ?? []).map((m) => ({ wert: m.id, label: `${themaName(m) ? `${themaName(m)}: ` : ''}${m.name} (${MATERIAL_ARTNAMEN[m.art]})` }))
  /* Ein schon gegebener Auftrag behält sein Material, auch wenn die Klasse es gerade nicht sieht */
  return materialStart && !liste.some((o) => o.wert === materialStart.material) ? [{ wert: materialStart.material, label: materialStart.name }, ...liste] : liste
})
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

watch([bereich, thema, stufe, lektion, was, material, materialien, () => props.themen], () => {
  if (bereich.value === 'lernen') {
    if (was.value === 'material') {
      const m = materialien.value?.find((x) => x.id === material.value)
      auftrag.value = m ? { bereich: 'lernen', material: m.id, fach: m.fach, thema: m.thema, name: m.name } : material.value ? materialStart : null
      return
    }
    const l = LEKTIONEN.find((x) => x.id === lektion.value)
    auftrag.value = l ? { bereich: 'lernen', lektion: l.id, thema: l.themaId, name: l.name } : null
    return
  }
  const t = props.themen?.find((x) => x.thema === thema.value) ?? (start?.bereich === 'sidequests' && start.thema === thema.value ? start : null)
  auftrag.value = t ? { bereich: 'sidequests', fach: t.fach, thema: t.thema, name: t.name, stufe: Number(stufe.value) } : null
})

/* Ist das Thema in dieser Klasse ausgeschaltet, sehen die Schüler den Auftrag nicht: gleich hier einschalten */
const weg = ref<Mengen | null>(null)
hubAusgeblendetKlasse(props.klasseId).then((m) => (weg.value = m)).catch(() => undefined)
const ausgeschaltet = computed(() => {
  const a = auftrag.value
  const id = a?.thema
  if (!a || !id || !weg.value?.[a.bereich].has(id)) return null
  return { bereich: a.bereich, id, wo: a.bereich === 'lernen' ? 'Lernen' : 'Sidequests', name: props.themen?.find((t) => t.thema === id)?.name ?? a.name }
})
const schaltet = ref(false)
const schaltFehler = ref('')
async function einschalten() {
  const x = ausgeschaltet.value
  if (!x || schaltet.value) return
  schaltet.value = true
  schaltFehler.value = ''
  try {
    await hubAusblendenSchalten(props.klasseId, x.bereich, x.id, false)
    weg.value = await hubAusgeblendetKlasse(props.klasseId)
  } catch (e) {
    schaltFehler.value = (e as Error).message
  } finally {
    schaltet.value = false
  }
}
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
      <div>
        <p class="frage">Was sollen die Kinder machen?</p>
        <AppPillGroup v-model="was" :optionen="WAS" label="Lektion oder Material" />
      </div>
      <template v-if="was === 'material'">
        <p v-if="materialien === null" class="leise">Material wird geladen …</p>
        <p v-else-if="!materialOptionen.length" class="leise">Diese Klasse sieht noch kein Material von dir. Du fügst es unter «Kurse» bei einem Thema hinzu. Eigene Themen schaltest du in der Klasse unter «Kurse» bei «Lernen» ein.</p>
        <AppSelect v-else v-model="material" label="Material" platzhalter="Bitte wählen" :optionen="materialOptionen" hinweis="Fertig ist, wer das Material geöffnet hat, auch schon früher." />
      </template>
      <p v-else-if="!lektionen.length" class="leise">Für die Kurse dieser Klasse gibt es noch keine Lektionen.</p>
      <AppSelect v-else v-model="lektion" label="Lektion" platzhalter="Bitte wählen" :optionen="lektionOptionen" hinweis="Fertig ist, wer die Lernkontrolle der Lektion gemacht hat." />
    </template>
    <div v-if="ausgeschaltet" class="aus" role="status">
      <p>«{{ ausgeschaltet.name }}» ist in dieser Klasse bei «{{ ausgeschaltet.wo }}» ausgeschaltet. So sehen die Schüler den Auftrag nicht.</p>
      <AppButton text="Thema einschalten" groesse="klein" :gesperrt="schaltet" @click="einschalten" />
      <p v-if="schaltFehler" role="alert">{{ schaltFehler }}</p>
    </div>
  </div>
</template>

<style scoped>
.felder { display: grid; gap: var(--abstand-4); }
p { margin: 0; }
.frage { margin-bottom: var(--abstand-2); font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); }
.aus { display: grid; justify-items: start; gap: var(--abstand-3); padding: var(--abstand-3) var(--abstand-4); border-radius: var(--radius); background: var(--farbe-warn-sanft); }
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
