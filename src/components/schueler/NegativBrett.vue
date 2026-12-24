<script setup lang="ts">
/* Plättchen zu «Negative Zahlen»: oben die Plus-Plättchen, darunter die Minus-Plättchen, immer 10 in einer Reihe mit einer Lücke nach 5.
   So steht unter jedem Plus ein Minus, und die Paare sind zu sehen. Mehr als 10 stehen in einem zweiten Block. */
import { computed, type CSSProperties } from 'vue'

export interface Plaettchen { da: boolean; stil?: CSSProperties }
const props = defineProps<{ plus: Plaettchen[]; minus: Plaettchen[]; /** Leere Plätze zeigen */ plaetze?: boolean; /** Beide Reihen haben immer Platz, auch leer */ zwei?: boolean; lebt?: boolean; alt: string }>()
const reihen = computed(() => {
  const n = Math.max(1, Math.ceil(Math.max(props.plus.length, props.minus.length) / 10))
  return Array.from({ length: n }, (_, b) => ([['plus', props.plus], ['minus', props.minus]] as const).flatMap(([sorte, l]) => (l.length || props.zwei ? [{ sorte, von: b * 10, l: l.length ? l.slice(b * 10, b * 10 + 10) : [{ da: false }] as Plaettchen[] }] : []))).flat()
})
</script>

<template>
  <div class="nb4" :class="{ 'nb4--lebt': lebt }" role="img" :aria-label="alt">
    <div v-for="r in reihen" :key="r.sorte + r.von" class="nb4-reihe" :class="{ 'nb4-reihe--block': r.von && r.sorte === reihen[0].sorte }">
      <span v-for="(t, i) in r.l" :key="i" class="nb4-platz" :class="{ 'nb4-platz--leer': plaetze && !t.da }" :data-sorte="r.sorte" :data-nr="r.von + i">
        <span class="nb4-stein" :class="[`nb4-stein--${r.sorte}`, { 'nb4-stein--weg': !t.da }]" :style="t.stil">{{ r.sorte === 'plus' ? '+' : '−' }}</span>
      </span>
    </div>
  </div>
</template>

<style scoped>
.nb4 { display: flex; flex-direction: column; gap: 6px; box-sizing: border-box; width: min(100%, 460px); }
.nb4--lebt { touch-action: none; user-select: none; -webkit-user-select: none; cursor: pointer; }
.nb4-reihe { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)) 10px repeat(5, minmax(0, 1fr)); gap: 4px; }
.nb4-reihe--block { margin-top: 10px; }
.nb4-platz { aspect-ratio: 1; border-radius: 50%; }
.nb4-platz:nth-child(6) { grid-column: 7; } .nb4-platz:nth-child(7) { grid-column: 8; } .nb4-platz:nth-child(8) { grid-column: 9; } .nb4-platz:nth-child(9) { grid-column: 10; } .nb4-platz:nth-child(10) { grid-column: 11; }
.nb4-platz--leer { box-shadow: inset 0 0 0 2px var(--aufg-chip-rand); }
.nb4-stein { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; border-radius: 50%; font-size: 26px; font-weight: 700; line-height: 1; color: var(--aufg-karte); transition: transform 0.25s, opacity 0.25s; pointer-events: none; }
.nb4-stein--plus { background: var(--aufg-bild-orange); }
.nb4-stein--minus { background: var(--aufg-bild-blau); }
.nb4-stein--weg { opacity: 0; transform: scale(0.4); }
@media (prefers-reduced-motion: reduce) { .nb4-stein { transition: none; } }
</style>
