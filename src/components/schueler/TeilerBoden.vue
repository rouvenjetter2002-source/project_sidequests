<script setup lang="ts">
/* Ein Boden, b breit und l lang, mit quadratischen Platten. Was nicht belegt ist, bleibt dunkel. «frei»: Das Kind stellt die Seite der Platte selbst ein. */
import { computed, ref } from 'vue'

const props = defineProps<{ b: number; l: number; /** Seite der Platte, 0 heisst noch keine Platten */ seite: number; einheit: string; kaestchen?: boolean; frei?: boolean; fest?: boolean }>()
const selbst = ref(1)
const s = computed(() => (props.frei && !props.fest ? selbst.value : props.seite))
const m = computed(() => Math.min(330 / props.l, 200 / props.b))
const w = computed(() => props.l * m.value), h = computed(() => props.b * m.value)
const platten = computed(() => {
  const d = s.value
  if (!d) return []
  const quer = Math.floor(props.l / d), hoch = Math.floor(props.b / d)
  return Array.from({ length: quer * hoch }, (_, i) => ({ x: (i % quer) * d, y: Math.floor(i / quer) * d, nr: (i % quer) + Math.floor(i / quer), wie: ((i % quer) + Math.floor(i / quer)) % 2 }))
})
const passt = computed(() => props.l % s.value === 0 && props.b % s.value === 0)
</script>

<template>
  <div class="to">
    <svg :viewBox="`0 0 400 ${h + 40}`" class="to-bild" role="img" :aria-label="`Boden, ${b} breit und ${l} lang${s ? `, Platten mit der Seite ${s}` : ''}`">
      <g :transform="`translate(${(400 - w) / 2 + 20} 4)`">
        <rect :width="w" :height="h" class="to-boden" />
        <template v-if="kaestchen"><path v-for="i in l - 1" :key="`x${i}`" :d="`M${i * m} 0V${h}`" class="to-netz" /><path v-for="i in b - 1" :key="`y${i}`" :d="`M0 ${i * m}H${w}`" class="to-netz" /></template>
        <rect v-for="p in platten" :key="`${s}-${p.x}-${p.y}`" :x="p.x * m + 1" :y="p.y * m + 1" :width="s * m - 2" :height="s * m - 2" rx="3" class="to-platte" :class="{ 'to-platte--b': p.wie }" :style="{ animationDelay: `${Math.min(p.nr, 14) * 35}ms` }" />
        <rect :width="w" :height="h" class="to-rand" />
        <text :x="w / 2" :y="h + 27" class="to-text">{{ l }} {{ einheit }}</text><text x="-10" :y="h / 2 + 7" class="to-text to-text--links">{{ b }}</text>
      </g>
    </svg>
    <template v-if="frei">
      <p class="to-klein" aria-live="polite">{{ passt ? 'Diese Platten passen genau.' : 'Diese Platten passen nicht genau. Ein Streifen bleibt frei.' }}</p>
      <div class="to-stellen" :class="{ 'to-weg': fest }">
        <button type="button" :disabled="fest || selbst === 1" aria-label="Kleinere Platten" @click="selbst--">−</button><span>Seite {{ s }}</span><button type="button" :disabled="fest || selbst === b" aria-label="Grössere Platten" @click="selbst++">+</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.to { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.to-bild { display: block; width: min(100%, 460px); }
.to-boden { fill: var(--aufg-zweit-flaeche); }
.to-netz { stroke: var(--aufg-chip-rand); stroke-width: 1; opacity: 0.6; }
.to-rand { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; }
.to-platte { fill: var(--aufg-bild-blau); fill-opacity: 0.85; transform-box: fill-box; transform-origin: center; animation: to-legen 0.35s ease-out backwards; }
.to-platte--b { fill: var(--aufg-bild-gruen); }
.to-text { fill: var(--aufg-frage-text); font-size: 20px; font-weight: 700; text-anchor: middle; }
.to-text--links { text-anchor: end; }
.to-klein { margin: 0; min-height: 2.6em; display: flex; align-items: center; font-size: var(--text-normal); text-align: center; }
.to-stellen { display: flex; align-items: center; gap: var(--abstand-3); font-weight: var(--gewicht-fett); }
.to-stellen span { min-width: 5em; text-align: center; }
.to-stellen button { width: 52px; height: 52px; font: inherit; color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.to-stellen button:disabled { opacity: 0.45; }
.to-weg { visibility: hidden; }
@keyframes to-legen { from { transform: scale(0.2); } }
@media (prefers-reduced-motion: reduce) { .to-platte { animation: none; } }
</style>
