<script setup lang="ts">
/* Einstellung «Bereich «Lernen»»: Ohne ihn starten die Kinder direkt bei «Sidequests» */
import { ref, watch } from 'vue'
import HubEinstellZeile from './HubEinstellZeile.vue'
import HubWahl, { type Wahl } from './HubWahl.vue'
import { hubLernenLaden, hubLernenSpeichern, type HubKlasse } from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()
/** Meldet den Stand, damit die übrigen Zeilen zu «Lernen» verschwinden, wenn es aus ist */
const an = defineModel<boolean>({ required: true })

const OPTIONEN: Wahl[] = [{ id: 'an', label: 'An' }, { id: 'aus', label: 'Aus' }]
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
  <HubEinstellZeile v-if="geladen || fehler" titel="Bereich «Lernen»" :text="fehler || (an ? 'Die Kinder wählen auf der Startseite zwischen «Sidequests» und «Lernen».' : 'Die Kinder sehen «Lernen» nicht und starten direkt bei «Sidequests». Ist ein Kind noch in einer Klasse mit «Lernen», sieht es den Bereich weiterhin.')">
    <span v-if="gespeichert" class="leise" role="status">Gespeichert</span>
    <HubWahl v-if="geladen" :model-value="an ? 'an' : 'aus'" :optionen="OPTIONEN" label="Bereich Lernen" @update:model-value="waehlen($event === 'an')" />
  </HubEinstellZeile>
</template>

<style scoped>
.leise { color: var(--farbe-text-leise); font-size: var(--text-klein); }
</style>
