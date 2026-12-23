<script setup lang="ts">
/* Inhalt des Fensters «Als Auftrag geben»: zuerst die Klasse (wenn mehrere das Material sehen), dann der Auftrag */
import { computed, onMounted, ref } from 'vue'
import AppSelect from '../ui/AppSelect.vue'
import HubBeitragFenster from './HubBeitragFenster.vue'
import { hubKlassenLaden, hubMaterialFuerKlasse, hubMaterialWer, type AktuellesEingabe, type HubKlasse } from '../../api'

const props = defineProps<{ materialId: string }>()
const emit = defineEmits<{ fertig: []; abbrechen: [] }>()

const klassen = ref<HubKlasse[] | null>(null)
const klasseId = ref('')
const entwurf = ref<AktuellesEingabe | null>(null)
const fehler = ref('')
const klasse = computed(() => klassen.value?.find((k) => k.id === klasseId.value) ?? null)

onMounted(async () => {
  try {
    const [alle, sehen] = await Promise.all([hubKlassenLaden(), hubMaterialWer(props.materialId)])
    const liste = alle.filter((k) => sehen.some((s) => s.id === k.id))
    const m = liste.length ? (await hubMaterialFuerKlasse(liste[0]!.id)).find((x) => x.id === props.materialId) : null
    if (m) entwurf.value = { art: 'auftrag', text: '', auftrag: { bereich: 'lernen', material: m.id, fach: m.fach, thema: m.thema, name: m.name } }
    klassen.value = m ? liste : []
    klasseId.value = liste[0]?.id ?? ''
  } catch (e) {
    fehler.value = (e as Error).message
  }
})
</script>

<template>
  <div class="auftrag">
    <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
    <p v-else-if="!klassen" class="leise">Wird geladen …</p>
    <p v-else-if="!klassen.length" class="leise">Noch keine Klasse sieht dieses Material. Schalte das Thema zuerst in einer Klasse bei «Lernen» ein.</p>
    <template v-else>
      <AppSelect v-if="klassen.length > 1" v-model="klasseId" label="Für welche Klasse?" :optionen="klassen.map((k) => ({ wert: k.id, label: k.name }))" />
      <HubBeitragFenster v-if="klasse && entwurf" :key="klasse.id" :klasse="klasse" :eintrag="null" :entwurf="entwurf" kompakt @fertig="emit('fertig')" @abbrechen="emit('abbrechen')" />
    </template>
  </div>
</template>

<style scoped>
p { margin: 0; }
.auftrag { display: flex; flex-direction: column; gap: var(--abstand-4); }
.leise { color: var(--farbe-text-leise); }
.fehler { color: var(--farbe-fehler); font-weight: var(--gewicht-halbfett); }
</style>
