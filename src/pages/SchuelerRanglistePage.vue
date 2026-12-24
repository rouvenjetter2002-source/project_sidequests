<script setup lang="ts">
import { inject, onBeforeUnmount, ref, watch } from 'vue'
import { api, sterneLiveBeobachten, type Id, type Rangliste, type RanglistenZeitraum } from '../api'
import { lehrpersonModus, testSchuelerId } from '../composables/testSchueler'
import { kindKey } from '../composables/angemeldetesKind'
import RanglisteAnsicht from '../components/schueler/RanglisteAnsicht.vue'

const zeitraum = ref<RanglistenZeitraum>('gesamt')
const liste = ref<Rangliste | null>(null)
/* Wechseln können die Lehrperson und Kinder, die in mehreren Klassen sind */
const klasseId = ref<Id | undefined>(undefined)
const laden = async () => {
  liste.value = await api.getRangliste(testSchuelerId.value, zeitraum.value, { lehrperson: lehrpersonModus.value, klasseId: klasseId.value })
}
watch([testSchuelerId, zeitraum, klasseId, lehrpersonModus], laden, { immediate: true })
watch(lehrpersonModus, () => { klasseId.value = undefined })

/* Sterne live (nur echt angemeldete Kinder): Bekommt jemand aus der Klasse einen Stern, lädt die Rangliste sofort neu */
const kind = inject(kindKey, ref(null))
let leiseLaeuft = false
async function leiseNeuLaden() {
  if (leiseLaeuft) return
  leiseLaeuft = true
  try {
    const neu = await api.getRangliste(testSchuelerId.value, zeitraum.value, { lehrperson: lehrpersonModus.value, klasseId: klasseId.value })
    if (neu) liste.value = neu
  } catch {
    /* Beim nächsten Mal klappt es wieder */
  } finally {
    leiseLaeuft = false
  }
}
let liveStopp: (() => void) | null = null
watch(
  [() => kind.value?.id, lehrpersonModus],
  ([id, lehr]) => {
    liveStopp?.()
    liveStopp = id && !lehr ? sterneLiveBeobachten(() => void leiseNeuLaden()) : null
  },
  { immediate: true },
)
onBeforeUnmount(() => liveStopp?.())
</script>

<template>
  <RanglisteAnsicht v-if="liste" v-model:zeitraum="zeitraum" :liste="liste" @klasse="klasseId = $event" />
</template>
