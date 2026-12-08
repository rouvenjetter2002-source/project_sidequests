<script setup lang="ts">
/* Die laufende Woche: eine Flamme für jeden Tag, an dem geübt wurde. */
import { computed } from 'vue'
import type { WochenTag } from '../../api'
import { symbolBilder } from '../../assets/design'

const props = defineProps<{ woche: WochenTag[]; serie: number }>()

const heuteGeuebt = computed(() => props.woche.some((t) => t.heute && t.geuebt))
const titel = computed(() => (props.serie === 0 ? 'Zünde deine erste Flamme an!' : `${props.serie} ${props.serie === 1 ? 'Tag' : 'Tage'} in Folge`))
const hinweis = computed(() => {
  if (heuteGeuebt.value) return 'Super! Deine Flamme von heute brennt. Bis morgen!'
  if (props.serie > 0) return 'Übe heute, damit deine Flammen weiterbrennen.'
  return 'Übe heute eine Runde, dann brennt deine erste Flamme.'
})
</script>

<template>
  <section class="woche" aria-labelledby="woche-titel">
    <div class="woche__text">
      <h2 id="woche-titel">{{ titel }}</h2>
      <p>{{ hinweis }}</p>
    </div>
    <ol class="tage">
      <li v-for="t in woche" :key="t.kuerzel" class="tag" :class="{ 'tag--an': t.geuebt, 'tag--heute': t.heute, 'tag--kommt': t.kommt }">
        <span class="tag__flamme"><img :src="symbolBilder['streak']" alt="" /></span>
        <span class="tag__name">{{ t.kuerzel }}</span>
        <span class="sr">{{ t.geuebt ? 'geübt' : t.kommt ? 'kommt noch' : 'nicht geübt' }}</span>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.woche { display: flex; align-items: center; justify-content: space-between; gap: 28px; padding: 18px 28px; border-radius: var(--radius-gross); background: var(--woche-flaeche); box-shadow: inset 0 0 0 1px var(--woche-rand), var(--woche-schatten); }
.woche__text { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
h2 { margin: 0; font-size: var(--text-titel); font-weight: 800; letter-spacing: 0; }
p { margin: 0; color: var(--farbe-text-leise); font-size: var(--text-normal); }
.tage { display: flex; gap: 14px; margin: 0; padding: 0; list-style: none; }
.tag { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.tag__flamme { display: grid; place-items: center; width: 58px; height: 58px; border-radius: 50%; background: var(--woche-aus); box-shadow: inset 0 3px 8px rgba(0, 0, 0, 0.45); }
.tag__flamme img { width: 34px; height: 34px; object-fit: contain; filter: grayscale(1) brightness(0.55); opacity: 0.55; }
.tag--an .tag__flamme { background: var(--woche-an); box-shadow: inset 0 2px 0 rgba(255, 255, 255, 0.35), 0 0 22px var(--woche-leuchten); }
.tag--an .tag__flamme img { filter: drop-shadow(0 0 8px var(--woche-leuchten)); opacity: 1; width: 40px; height: 40px; }
.tag--heute .tag__flamme { outline: 3px solid var(--woche-heute); outline-offset: 3px; }
.tag--kommt .tag__flamme img { opacity: 0.3; }
.tag__name { font-size: var(--text-klein); font-weight: 700; color: var(--farbe-text-leise); }
.tag--heute .tag__name { color: var(--farbe-text); }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: no-preference) {
  .tag--an.tag--heute .tag__flamme img { animation: flackern 1.6s ease-in-out infinite; }
}
@keyframes flackern { 0%, 100% { transform: scale(1) rotate(-2deg); } 50% { transform: scale(1.1) rotate(2deg); } }
@media (max-width: 820px) {
  .woche { flex-direction: column; align-items: flex-start; gap: 14px; padding: 14px 16px 12px; }
  h2 { font-size: 18px; }
  p { font-size: 14px; }
  .tage { gap: 8px; width: 100%; justify-content: space-between; }
  .tag__flamme { width: 40px; height: 40px; }
  .tag--an .tag__flamme img { width: 28px; height: 28px; }
  .tag__flamme img { width: 24px; height: 24px; }
}
</style>
