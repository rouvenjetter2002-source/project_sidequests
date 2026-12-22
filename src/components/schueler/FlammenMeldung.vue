<script setup lang="ts">
/* Kurze Meldung oben, wenn ein Kind sein Tagesziel (10 Aufgaben) oder das Wochenziel erreicht. Stört das Weiterüben nicht. */
import { computed } from 'vue'
import { FLAMMEN_GROESSEN, ZIEL_TAGE, flammenStufe, geschaffteTage, wochenText, type FlammenStand } from '../../api'
import FlammenBild from './FlammenBild.vue'
import ZielMeldung from './ZielMeldung.vue'

const props = defineProps<{ flamme: FlammenStand }>()
const emit = defineEmits<{ fertig: [] }>()
const stufe = computed(() => flammenStufe(props.flamme.wochen))
const tage = computed(() => geschaffteTage(props.flamme))
/** Genau jetzt die Woche geschafft: Die Flamme ist gewachsen */
const woche = computed(() => tage.value === ZIEL_TAGE)
const neu = computed(() => woche.value && stufe.value > flammenStufe(props.flamme.wochen - 1))
const titel = computed(() => (neu.value ? `Neu: ${FLAMMEN_GROESSEN[stufe.value]!.name}!` : woche.value ? 'Wochenziel geschafft!' : 'Tagesziel geschafft!'))
const zeile = computed(() => (woche.value ? `Deine Flamme brennt seit ${wochenText(props.flamme.wochen)}.` : tage.value > ZIEL_TAGE ? `Schon ${tage.value} Tage in dieser Woche!` : `${tage.value} von ${ZIEL_TAGE} Tagen in dieser Woche`))
</script>

<template>
  <ZielMeldung :titel="titel" :zeile="zeile" :dauer="woche ? 5000 : 3600" @fertig="emit('fertig')"><FlammenBild :stufe="Math.max(1, stufe)" /></ZielMeldung>
</template>
