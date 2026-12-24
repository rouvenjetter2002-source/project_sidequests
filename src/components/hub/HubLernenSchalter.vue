<script setup lang="ts">
/* Einstellung «Bereich «Lernen»»: Ohne ihn starten die Kinder direkt bei «Sidequests» */
import { ref, watch } from 'vue'
import HubEinstellZeile from './HubEinstellZeile.vue'
import AppToggle from '../ui/AppToggle.vue'
import { hubLernenLaden, hubLernenSpeichern, type HubKlasse } from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()
/** Meldet den Stand, damit die übrigen Zeilen zu «Lernen» verschwinden, wenn es aus ist */
const an = defineModel<boolean>({ required: true })

const geladen = ref(false)
const gespeichert = ref(false)
const fehler = ref('')

watch(() => props.klasse.id, async (id) => {
  geladen.value = false
  gespeichert.value = false
  fehler.value = ''
  an.value = true
  try {
    const neu = await hubLernenLaden(id)
    if (id !== props.klasse.id) return
    an.value = neu
    geladen.value = true
  } catch (e) {
    if (id === props.klasse.id) fehler.value = (e as Error).message
  }
}, { immediate: true })

async function waehlen(neu: boolean) {
  if (an.value === neu) return
  an.value = neu
  gespeichert.value = false
  fehler.value = ''
  try {
    await hubLernenSpeichern(props.klasse.id, neu)
    gespeichert.value = true
  } catch (e) {
    an.value = !neu
    fehler.value = (e as Error).message
  }
}
</script>

<template>
  <HubEinstellZeile v-if="geladen || fehler" titel="Lernen" :text="fehler || (an ? 'Die Kinder sehen auch die Lektionen.' : 'Die Kinder starten direkt bei «Sidequests».')">
    <span v-if="gespeichert" class="leise" role="status">Gespeichert</span>
    <AppToggle v-if="geladen" :model-value="an" label="Lernen" ohne-text @update:model-value="waehlen" />
  </HubEinstellZeile>
</template>

<style scoped>
.leise { color: var(--farbe-text-leise); font-size: var(--text-klein); }
</style>
