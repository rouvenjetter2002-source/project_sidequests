<script setup lang="ts">
/* Vorhängeschloss mit einer Gleichung und vier Schlüsseln. Ist die Aufgabe gelöst («offen»), steht die Zahl für x in der Gleichung, und der Bügel springt auf. */
import { computed } from 'vue'
import { mitZahl } from '../../api/gleichungSpiel'

const props = defineProps<{ links: string; rechts: string; schluessel: number[]; wahl: string; marke?: string; gesperrt?: boolean; offen?: boolean }>()
const emit = defineEmits<{ waehle: [zahl: string] }>()
const text = computed(() => [props.links, props.rechts].map((t) => (props.offen ? mitZahl(t, Number(props.wahl)) : t)).join(' = '))
const FARBEN = ['', 'wahlknopf--b', 'wahlknopf--c', 'wahlknopf--d']
</script>

<template>
  <div class="gs">
    <svg viewBox="0 -34 400 244" class="gs-svg" role="img" :aria-label="`${offen ? 'Offenes' : 'Geschlossenes'} Schloss mit der Gleichung ${text}`">
      <path d="M140 100V70A60 60 0 0 1 260 70V100" class="gs-buegel" :class="{ 'gs-buegel--offen': offen }" />
      <rect x="20" y="92" width="360" height="112" rx="16" class="gs-koerper" :class="{ 'gs-koerper--offen': offen }" />
      <text :key="text" x="200" y="140" class="gs-text" :class="{ 'gs-lang': text.length > 17 }">{{ text }}</text>
      <g class="gs-loch"><circle cx="200" cy="170" r="9" /><path d="M196 172H204L208 192H192Z" /></g>
    </svg>
    <div class="gs-schluessel wahlgruppe" role="group" aria-label="Schlüssel">
      <button v-for="(n, i) in schluessel" :key="n" type="button" class="wahlknopf gs-knopf" :class="[FARBEN[i], { 'wahlknopf--an': wahl === String(n) }, wahl === String(n) && marke ? `gs-${marke}` : '']" :aria-label="`Schlüssel ${n}`" :aria-pressed="wahl === String(n)" :disabled="gesperrt" @click="emit('waehle', String(n))">
        <svg viewBox="0 0 64 26" aria-hidden="true"><circle cx="13" cy="13" r="9" class="gs-ring" /><path d="M22 13H60M48 13V22M57 13V20" class="gs-bart" /></svg>
        <span>{{ n }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.gs { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; }
.gs-svg { display: block; width: min(100%, 420px); }
.gs-buegel { fill: none; stroke: var(--aufg-bild-gelb); stroke-width: 20; transform-origin: 140px 100px; transition: transform 0.7s cubic-bezier(0.34, 1.45, 0.5, 1) 0.3s; }
.gs-buegel--offen { transform: translateY(-4px) rotate(-24deg); }
.gs-koerper { fill: var(--aufg-bild-schoko-kante); stroke: var(--aufg-bild-gelb); stroke-width: 5; transition: stroke 0.4s 0.3s; }
.gs-koerper--offen { stroke: var(--aufg-richtig-ring); }
.gs-text { fill: var(--aufg-frage-text); font-size: 34px; font-weight: 700; text-anchor: middle; animation: gs-da 0.4s ease-out; }
.gs-lang { font-size: 27px; }
.gs-loch { fill: var(--aufg-bild-gelb); }
.gs-schluessel { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--abstand-3); width: min(100%, 480px); }
.gs-knopf { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-1); padding: var(--abstand-3) var(--abstand-1); font-size: var(--spiel-geschichte); }
.gs-knopf svg { width: min(56px, 90%); }
.gs-ring, .gs-bart { fill: none; stroke: currentColor; stroke-width: 5; stroke-linecap: round; }
@keyframes gs-da { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .gs-buegel, .gs-koerper { transition: none; } .gs-text { animation: none; } }
</style>
