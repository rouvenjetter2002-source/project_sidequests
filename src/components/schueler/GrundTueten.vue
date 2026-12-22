<script setup lang="ts">
/* Eine Rechnung mit Tüten statt Klammern. Der Baustein zeichnet sich für jede Tüte selbst noch einmal. */
import type { Teil } from '../../api/erklaerungGrund4'

defineProps<{ teile: Teil[]; tippbar?: boolean; gesperrt?: boolean; getippt?: number[]; innen?: boolean }>()
const emit = defineEmits<{ tippen: [i: number] }>()
const NAME: Record<string, string> = { '+': 'Plus', '−': 'Minus', '·': 'Mal', ':': 'Geteilt' }
const schluessel = (x: Teil, k: number) => ('tuete' in x ? `t${k}` : `${x.i}-${x.t}`)
</script>

<template>
  <span class="gt" :class="{ 'gt--tuete': innen }">
    <span v-if="innen" class="gt__klammer">(</span>
    <template v-for="(x, k) in teile" :key="schluessel(x, k)">
      <GrundTueten v-if="'tuete' in x" :teile="x.tuete" innen :tippbar="tippbar" :gesperrt="gesperrt" :getippt="getippt" @tippen="(i: number) => emit('tippen', i)" />
      <button v-else-if="tippbar && NAME[x.t]" type="button" class="gt__zeichen" :aria-label="NAME[x.t]" :aria-pressed="getippt?.includes(x.i)" :disabled="gesperrt" :data-op="x.i" @click="emit('tippen', x.i)"><b>{{ x.t }}</b></button>
      <span v-else class="gt__teil" :class="{ 'gt__teil--neu': x.neu, 'gt__teil--an': x.an }">{{ x.t }}</span>
    </template>
    <span v-if="innen" class="gt__klammer">)</span>
  </span>
</template>

<style scoped>
.gt { display: inline-flex; align-items: center; justify-content: center; gap: 0.24em; white-space: nowrap; }
.gt--tuete { position: relative; padding: 0.3em 0.22em; background: var(--aufg-gold-hinter); border: var(--linie-aktiv) solid var(--aufg-gold-1); border-radius: 0.18em 0.18em 0.4em 0.4em; animation: gt-tuete 0.6s ease-out both; }
.gt--tuete::before { content: ''; position: absolute; left: 50%; bottom: 100%; width: 0.8em; height: 0.45em; margin-left: -0.4em; border: var(--linie-aktiv) solid var(--aufg-gold-1); border-bottom: 0; border-radius: 0.5em 0.5em 0 0; }
.gt__klammer { color: var(--aufg-gold-text); font-weight: 400; }
.gt__teil--an { color: var(--aufg-gold-1); }
.gt__teil--neu { padding: 0 0.2em; color: var(--aufg-richtig); animation: gt-neu 0.7s ease-out both; }
.gt__zeichen { display: grid; place-items: center; width: 1.45em; height: var(--spiel-zeile); padding: 0; font: inherit; color: inherit; background: none; border: 0; cursor: pointer; }
.gt__zeichen b { display: grid; place-items: center; width: 1.4em; height: 1.4em; color: var(--aufg-knopf-text); background: var(--aufg-antwort-a-1); border-radius: 50%; }
.gt__zeichen[aria-pressed='true'] b { background: var(--aufg-gold-1); }
.gt--tuete .gt__zeichen { margin: -0.3em 0; }
@keyframes gt-tuete { from { opacity: 0; transform: scaleX(1.35); } }
@keyframes gt-neu { 0% { opacity: 0; transform: scaleX(2.4); } 60% { opacity: 1; transform: scale(1.2); } }
@media (prefers-reduced-motion: reduce) { .gt, .gt * { animation: none !important; } }
</style>
