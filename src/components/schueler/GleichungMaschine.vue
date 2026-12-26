<script setup lang="ts">
/* Maschine mit einem Rechenschritt. «los»: x fährt hindurch, und das Ergebnis kommt heraus. «zurueck»: Das Ergebnis fährt zurück, und x kommt heraus. */
import { computed } from 'vue'
import { gegen, zeigZahl } from '../../api/gleichungSpiel'

const props = defineProps<{ op: string; ziel: number; zurueck?: boolean; los?: boolean }>()
const anzeige = computed(() => (props.zurueck ? (props.los ? gegen(props.op) : props.op) : props.los ? props.op : '?'))
const karten = computed(() => { const x = { text: 'x', x: true }, z = { text: zeigZahl(props.ziel), x: false }; return props.zurueck ? [z, x] : [x, z] })
</script>

<template>
  <svg viewBox="0 0 480 168" class="gq" :class="{ 'gq-los': los, 'gq-zurueck': zurueck }" role="img" :aria-label="`Maschine mit ${anzeige}. ${los ? `Aus ${karten[0].text} wird ${karten[1].text}.` : `${karten[0].text} wartet.`}`">
    <path d="M12 128H468" class="gq-band" />
    <rect v-for="x in [66, 414]" :key="x" :x="x - 42" y="74" width="84" height="50" rx="8" class="gq-platz" />
    <g v-for="(k, i) in karten" :key="i" class="gq-karte" :class="i ? 'gq-raus' : 'gq-rein'"><rect x="-42" y="74" width="84" height="50" rx="8" :class="k.x ? 'gq-x' : 'gq-zahl'" /><text y="108">{{ k.text }}</text></g>
    <rect x="160" y="34" width="160" height="104" rx="14" class="gq-koerper" />
    <path :d="zurueck && los ? 'M264 122H216M226 114L215 122L226 130' : 'M216 122H264M254 114L265 122L254 130'" class="gq-pfeil" />
    <text :key="anzeige" x="240" y="92" class="gq-op">{{ anzeige }}</text>
  </svg>
</template>

<style scoped>
.gq { --gq-start: 66px; --gq-ende: 414px; display: block; width: min(100%, 520px); }
.gq-zurueck { --gq-start: 414px; --gq-ende: 66px; }
text { fill: var(--aufg-frage-text); font-size: 28px; font-weight: 700; text-anchor: middle; }
.gq-band { stroke: var(--aufg-chip-rand); stroke-width: 6; stroke-linecap: round; }
.gq-platz { fill: none; stroke: var(--aufg-chip-rand); stroke-width: 2; stroke-dasharray: 6 6; }
.gq-x { fill: var(--aufg-bild-orange); }
.gq-zahl { fill: var(--aufg-bild-blau); }
.gq-karte text { fill: var(--farbe-auf-signal); }
.gq-koerper { fill: var(--aufg-bild-schoko-kante); stroke: var(--aufg-bild-gelb); stroke-width: 5; }
.gq-pfeil { fill: none; stroke: var(--aufg-bild-gelb); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
.gq-op { font-size: 38px; animation: gq-da 0.4s; }
.gq-rein { transform: translateX(var(--gq-start)); }
.gq-raus { transform: translateX(240px); }
.gq-los .gq-rein { transform: translateX(240px); transition: transform 0.7s ease-in; }
.gq-los .gq-raus { transform: translateX(var(--gq-ende)); transition: transform 0.7s ease-out 0.8s; }
@keyframes gq-da { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .gq-los .gq-rein, .gq-los .gq-raus { transition: none; } .gq-op { animation: none; } }
</style>
