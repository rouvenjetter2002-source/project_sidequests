<script setup lang="ts">
/* Eine Aufgabe, wie der Schüler sie gesehen hat: leer, mit seiner Antwort oder mit der Lösung. Von hier geht sie aufs Whiteboard. */
import { computed, inject, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '../ui/AppButton.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import HubEchteAufgabe from './HubEchteAufgabe.vue'
import { BLATT_OEFFNEN } from '../../composables/blattOeffnen'
import { aufgabeAufsWhiteboard, lernzielTitel, loesungAnsicht, type ProtokollEintrag } from '../../api'

const props = defineProps<{
  klasseId: string
  eintrag: ProtokollEintrag
  /** Ganze Klasse: nur der erste Versuch, die übrigen Antworten stehen darunter */
  nurErster?: boolean
  schmal?: boolean
}>()
const zeigen = defineModel<string>('zeigen', { default: 'antwort' })

const klartext = (t: string) => t.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2')
const titel = computed(() => lernzielTitel(props.eintrag) ?? klartext(props.eintrag.aufgabe.frage))
const versuche = computed(() => (props.nurErster ? props.eintrag.versuche.slice(0, 1) : props.eintrag.versuche))
const ansichten = computed(() => [
  { id: 'aufgabe', label: 'Aufgabe' },
  ...(versuche.value.length > 1 ? versuche.value.map((_, i) => ({ id: i ? `antwort${i}` : 'antwort', label: `${i + 1}. Antwort` })) : [{ id: 'antwort', label: 'Antwort' }]),
  { id: 'loesung', label: 'Lösung' },
])
const stand = computed(() => {
  if (zeigen.value === 'aufgabe') return undefined
  if (zeigen.value === 'loesung') return loesungAnsicht(props.eintrag.aufgabe)
  return props.eintrag.versuche[Number(zeigen.value.slice('antwort'.length))]?.stand ?? {}
})

/* In der Klasse liegt das Whiteboard schon auf derselben Seite, sonst geht es dorthin */
const router = useRouter()
const blattOeffnen = inject(BLATT_OEFFNEN, (id: string) => void router.push({ path: `/lehrperson/klasse/${props.klasseId}/whiteboard`, query: { blatt: id } }))
const legtAn = ref(false)
const meldung = ref('')
async function aufsWhiteboard() {
  if (legtAn.value) return
  legtAn.value = true
  meldung.value = ''
  try {
    blattOeffnen(await aufgabeAufsWhiteboard(props.klasseId, titel.value, props.eintrag.aufgabe))
  } catch (e) {
    meldung.value = e instanceof Error ? e.message : 'Die Aufgabe konnte nicht aufs Whiteboard gelegt werden.'
  } finally {
    legtAn.value = false
  }
}
</script>

<template>
  <div class="ansehen">
    <div class="leiste">
      <AppPillGroup v-model="zeigen" :optionen="ansichten" label="Was gezeigt wird" />
      <AppButton text="Aufs Whiteboard" icon="tafel" groesse="klein" :gesperrt="legtAn" @click="aufsWhiteboard" />
    </div>
    <p v-if="meldung" class="schlecht" role="alert">{{ meldung }}</p>
    <HubEchteAufgabe :key="`${eintrag.id}-${zeigen}`" :aufgabe="eintrag.aufgabe" :stand="stand" :schmal="schmal" />
  </div>
</template>

<style scoped>
.ansehen {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  min-width: 0;
}

.leiste {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-2);
}

.schlecht {
  margin: 0;
  color: var(--farbe-fehler);
}
</style>
