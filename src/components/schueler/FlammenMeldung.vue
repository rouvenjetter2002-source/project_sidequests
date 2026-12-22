<script setup lang="ts">
/* Kurze Meldung oben, wenn ein Kind sein Tagesziel (10 Aufgaben) oder das Wochenziel erreicht. Stört das Weiterüben nicht. */
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { FLAMMEN_GROESSEN, ZIEL_TAGE, flammenStufe, geschaffteTage, wochenText, type FlammenStand } from '../../api'
import FlammenBild from './FlammenBild.vue'

const props = defineProps<{ flamme: FlammenStand }>()
const emit = defineEmits<{ fertig: [] }>()
const stufe = computed(() => flammenStufe(props.flamme.wochen))
const tage = computed(() => geschaffteTage(props.flamme))
/** Genau jetzt die Woche geschafft: Die Flamme ist gewachsen */
const woche = computed(() => tage.value === ZIEL_TAGE)
const neu = computed(() => woche.value && stufe.value > flammenStufe(props.flamme.wochen - 1))
const titel = computed(() => (neu.value ? `Neu: ${FLAMMEN_GROESSEN[stufe.value]!.name}!` : woche.value ? 'Wochenziel geschafft!' : 'Tagesziel geschafft!'))
const zeile = computed(() => (woche.value ? `Deine Flamme brennt seit ${wochenText(props.flamme.wochen)}.` : tage.value > ZIEL_TAGE ? `Schon ${tage.value} Tage in dieser Woche!` : `${tage.value} von ${ZIEL_TAGE} Tagen in dieser Woche`))
let uhr = 0
onMounted(() => { uhr = window.setTimeout(() => emit('fertig'), woche.value ? 5000 : 3600) })
onBeforeUnmount(() => window.clearTimeout(uhr))
</script>

<template>
  <Teleport to="body">
    <div class="meldung" data-thema="schueler" role="status">
      <span class="meldung__bild"><FlammenBild :stufe="Math.max(1, stufe)" /></span>
      <span class="meldung__text"><b>{{ titel }}</b><span>{{ zeile }}</span></span>
    </div>
  </Teleport>
</template>

<style scoped>
.meldung { position: fixed; z-index: 60; top: 18px; left: 50%; display: flex; align-items: center; gap: 16px; padding: 12px 24px 12px 18px; border-radius: var(--radius-gross); background: var(--woche-flaeche); color: var(--farbe-text); box-shadow: inset 0 0 0 1px var(--woche-rand), var(--woche-schatten); pointer-events: none; animation: herein 0.5s cubic-bezier(0.2, 1.3, 0.4, 1) both; }
.meldung__bild { width: 40px; flex: none; }
.meldung__text { display: flex; flex-direction: column; white-space: nowrap; font-size: 16px; }
.meldung__text b { font-size: 20px; }
@keyframes herein { from { opacity: 0; transform: translate(-50%, -120%); } to { opacity: 1; transform: translate(-50%, 0); } }
@media (max-width: 820px) { .meldung { top: 10px; gap: 12px; } .meldung__text { font-size: 14px; } .meldung__text b { font-size: 17px; } }
</style>
