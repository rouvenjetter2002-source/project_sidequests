<script setup lang="ts">
/* Einstellungen «Wettbewerb»: Rangliste und Duelle für die Kinder ein- oder ausschalten */
import { ref, watch } from 'vue'
import HubEinstellZeile from './HubEinstellZeile.vue'
import HubWahl, { type Wahl } from './HubWahl.vue'
import { hubWettbewerbLaden, hubWettbewerbSpeichern, type HubKlasse, type StandardFeld, type Wettbewerb } from '../../api'

const props = defineProps<{ klasse: HubKlasse; hinweise?: Partial<Record<StandardFeld, string>> ; runde?: number }>()
const emit = defineEmits<{ geaendert: [] }>()

const OPTIONEN: Wahl[] = [{ id: 'an', label: 'An' }, { id: 'aus', label: 'Aus' }]
const ZEILEN: { id: keyof Wettbewerb; titel: string; an: string; aus: string }[] = [
  { id: 'rangliste', titel: 'Rangliste', an: 'Die Kinder sehen die ersten fünf der Klasse und ihren eigenen Platz.', aus: 'Die Kinder sehen keine Rangliste. Du siehst sie hier im Hub weiterhin.' },
  { id: 'duelle', titel: 'Duelle', an: 'Die Kinder können Mitschüler herausfordern und um Coins spielen.', aus: 'Die Kinder können niemanden herausfordern.' },
]
const stand = ref<Wettbewerb | null>(null)
const gespeichert = ref('')
const fehler = ref('')

watch([() => props.klasse.id, () => props.runde], async ([id], [vorher]) => {
  if (id !== vorher) stand.value = null
  gespeichert.value = ''
  fehler.value = ''
  try {
    const neu = await hubWettbewerbLaden(id)
    if (id === props.klasse.id) stand.value = neu
  } catch (e) {
    fehler.value = (e as Error).message
  }
}, { immediate: true })

async function waehlen(was: keyof Wettbewerb, an: boolean) {
  const vorher = stand.value
  if (!vorher || vorher[was] === an) return
  stand.value = { ...vorher, [was]: an }
  gespeichert.value = ''
  fehler.value = ''
  try {
    await hubWettbewerbSpeichern(props.klasse.id, was, an)
    gespeichert.value = was
    emit('geaendert')
  } catch (e) {
    if (stand.value) stand.value = { ...stand.value, [was]: !an }
    fehler.value = (e as Error).message
  }
}
</script>

<template>
  <p v-if="!stand && !fehler" class="lade">Wird geladen …</p>
  <template v-if="stand">
    <HubEinstellZeile v-for="z in ZEILEN" :key="z.id" :titel="z.titel" :text="stand[z.id] ? z.an : z.aus">
      <span v-if="gespeichert === z.id" class="leise" role="status">Gespeichert</span>
      <span v-if="hinweise?.[z.id]" class="leise">{{ hinweise[z.id] }}</span>
      <HubWahl :model-value="stand[z.id] ? 'an' : 'aus'" :optionen="OPTIONEN" :label="z.titel" @update:model-value="waehlen(z.id, $event === 'an')" />
    </HubEinstellZeile>
  </template>
  <p v-if="fehler" class="lade" role="alert"><b>{{ fehler }}</b></p>
</template>

<style scoped>
.lade { margin: 0; padding: var(--abstand-3) var(--abstand-5); }
.leise { color: var(--farbe-text-leise); font-size: var(--text-klein); }
</style>
