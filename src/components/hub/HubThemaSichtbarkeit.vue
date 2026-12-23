<script setup lang="ts">
/* Ein Thema und alle meine Klassen: Wer sieht es bei «Lernen», wer bei «Sidequests»? */
import { computed, onMounted, ref } from 'vue'
import HubZweiSchalter, { type SchalterZeile } from './HubZweiSchalter.vue'
import { hubAusblendenSchalten, hubAusgeblendetIn, hubKlassenLaden, type HubKlasse, type ThemaBereich, type ThemaWahl } from '../../api'

const props = defineProps<{ themaId: string; inhalt: ThemaWahl['inhalt']; nurLernen?: boolean }>()

const klassen = ref<HubKlasse[] | null>(null)
const aus = ref<Record<ThemaBereich, Set<string>>>({ lernen: new Set(), sidequests: new Set() })
const fehler = ref('')
const speichert = ref(false)

onMounted(async () => {
  try {
    const [liste, lernen, sidequests] = await Promise.all([hubKlassenLaden(), hubAusgeblendetIn('lernen', props.themaId), hubAusgeblendetIn('sidequests', props.themaId)])
    aus.value = { lernen, sidequests }
    klassen.value = liste
  } catch (e) {
    fehler.value = (e as Error).message
  }
})
const zeilen = computed<SchalterZeile[]>(() => (klassen.value ?? []).map((k) => ({
  id: k.id, name: k.name,
  lernen: props.inhalt.lernen ? !aus.value.lernen.has(k.id) : null,
  sidequests: props.inhalt.sidequests ? !aus.value.sidequests.has(k.id) : null,
})))

async function schalten(klasseId: string, bereich: ThemaBereich, an: boolean) {
  if (speichert.value) return
  speichert.value = true
  fehler.value = ''
  try {
    await hubAusblendenSchalten(klasseId, bereich, props.themaId, !an)
    const neu = new Set(aus.value[bereich])
    if (an) neu.delete(klasseId)
    else neu.add(klasseId)
    aus.value = { ...aus.value, [bereich]: neu }
  } catch (e) {
    fehler.value = (e as Error).message
  } finally {
    speichert.value = false
  }
}
</script>

<template>
  <div>
    <p v-if="!klassen && !fehler" class="leise">Wird geladen …</p>
    <p v-else-if="klassen && !klassen.length" class="leise">Du hast noch keine Klasse.</p>
    <HubZweiSchalter v-else-if="klassen" titel="Klasse" :zeilen="zeilen" :nur-lernen="nurLernen" @schalten="schalten" />
    <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
  </div>
</template>

<style scoped>
p { margin: 0; }
.leise { color: var(--farbe-text-leise); }
.fehler { margin-top: var(--abstand-3); color: var(--farbe-fehler); }
</style>
