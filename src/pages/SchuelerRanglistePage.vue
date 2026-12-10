<script setup lang="ts">
import { ref, watch } from 'vue'
import { api, type Id, type Rangliste, type RanglistenZeitraum } from '../api'
import { lehrpersonModus, testSchuelerId } from '../composables/testSchueler'
import RanglisteAnsicht from '../components/schueler/RanglisteAnsicht.vue'

const zeitraum = ref<RanglistenZeitraum>('gesamt')
const liste = ref<Rangliste | null>(null)
/* Nur die Lehrperson kann die Klasse wechseln */
const klasseId = ref<Id | undefined>(undefined)
watch([testSchuelerId, zeitraum, klasseId, lehrpersonModus], async () => {
  liste.value = await api.getRangliste(testSchuelerId.value, zeitraum.value, { lehrperson: lehrpersonModus.value, klasseId: klasseId.value })
}, { immediate: true })
watch(lehrpersonModus, () => { klasseId.value = undefined })
</script>

<template>
  <RanglisteAnsicht v-if="liste" v-model:zeitraum="zeitraum" :liste="liste" @klasse="klasseId = $event" />
</template>
