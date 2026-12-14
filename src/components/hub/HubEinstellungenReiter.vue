<script setup lang="ts">
/* Reiter «Einstellungen»: Handy-Nutzung der Klasse */
import { ref, watch } from 'vue'
import AppPillGroup, { type Pill } from '../ui/AppPillGroup.vue'
import { hubHandyLaden, hubHandySpeichern, type HandyModus, type HubKlasse } from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()

const OPTIONEN: Pill[] = [
  { id: 'hinweis', label: 'Hinweis zeigen' },
  { id: 'sperren', label: 'Handy sperren' },
  { id: 'aus', label: 'Aus' },
]
const ERKLAERUNG: Record<HandyModus, string> = {
  hinweis: 'Kinder sehen beim Öffnen von «Lernen» auf dem Handy einen Hinweis. Mit «Trotzdem weitermachen» können sie weiterlernen.',
  sperren: 'Kinder sehen auf dem Handy nur den Hinweis. «Lernen» lässt sich dort nicht öffnen.',
  aus: 'Es kommt kein Hinweis. «Lernen» geht auf dem Handy wie am Computer.',
}

const modus = ref<HandyModus>('hinweis')
const laedt = ref(true)
const fehler = ref('')
const gespeichert = ref(false)

watch(
  () => props.klasse.id,
  async (id) => {
    laedt.value = true
    fehler.value = ''
    try {
      modus.value = await hubHandyLaden(id)
    } catch {
      fehler.value = 'Die Einstellung konnte nicht geladen werden.'
    } finally {
      laedt.value = false
    }
  },
  { immediate: true },
)

async function waehlen(neu: string) {
  const vorher = modus.value
  modus.value = neu as HandyModus
  fehler.value = ''
  gespeichert.value = false
  try {
    await hubHandySpeichern(props.klasse.id, modus.value)
    gespeichert.value = true
  } catch (e) {
    modus.value = vorher
    fehler.value = e instanceof Error ? e.message : 'Die Einstellung konnte nicht gespeichert werden.'
  }
}
</script>

<template>
  <section class="einst">
    <h2>Handy</h2>
    <p class="leise">Was sehen Kinder, wenn sie «Lernen» auf einem Handy öffnen? Tablets und Computer sind nicht betroffen.</p>
    <p v-if="laedt" class="leise">Wird geladen …</p>
    <template v-else>
      <AppPillGroup :model-value="modus" :optionen="OPTIONEN" label="Handy-Einstellung der Klasse" @update:model-value="waehlen" />
      <p class="erklaerung">{{ ERKLAERUNG[modus] }}</p>
      <p v-if="gespeichert" class="ok" role="status">Gespeichert.</p>
    </template>
    <p v-if="fehler" class="meldung" role="alert">{{ fehler }}</p>
  </section>
</template>

<style scoped>
.einst { display: flex; flex-direction: column; gap: var(--abstand-3); margin-top: var(--abstand-4); }
.einst p, .einst h2 { margin: 0; }
.leise { color: var(--farbe-text-leise); }
.erklaerung { font-weight: var(--gewicht-mittel); }
.ok { color: var(--farbe-text-leise); }
.meldung { color: var(--farbe-text); font-weight: var(--gewicht-halbfett); }
</style>
